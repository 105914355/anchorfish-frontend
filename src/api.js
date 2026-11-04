// Joey Manani 2026
// Integration frontend talks to backend harness

const API_URL = (import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000").replace(/\/+$/, "");
const TIMEOUT_MS = 15000; // a single check normally takes well under a second
const BATCH_TIMEOUT_MS = 60000;
const TOKEN_KEY = "af-login-token-v1"; // internal jwt name for the localstorage key

// kind tells the UI what went wrong without reading status codes:
//   "timeout"  the backend took longer than the timeout
//   "network"  the backend couldn't be reached
//   "aborted"  user cancelled the request ourselves (eg the Cancel button)
//   "http"     the backend answered with an error - status code
export class ApiError extends Error {
  constructor({ kind, status = 0, message, details = [] }) {
    super(message);
    this.name = "ApiError";
    this.kind = kind;
    this.status = status;
    this.details = details; // [{ field, message }] on a 422
  }
}

// ---- Token storage ---------------------------------------------------------

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

function saveToken(token) {
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch {
    // Not fatal: the user stays signed in until the page reloads
  }
}

export function clearToken() {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Nothing to clear
  }
}

// App registers this so an expired token signs the user out automatically
let onUnauthorized = () => {};
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler ?? (() => {});
}

// ---- Core request ----------------------------------------------------------

// Combines the caller's signal (Cancel button) with our timeout.
function withTimeout(signal, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort("timeout"), timeoutMs);
  const forwardAbort = () => controller.abort("aborted");
  if (signal?.aborted) forwardAbort();
  signal?.addEventListener("abort", forwardAbort, { once: true });
  const cleanup = () => {
    clearTimeout(timer);
    signal?.removeEventListener("abort", forwardAbort);
  };
  return { signal: controller.signal, cleanup };
}

async function readError(response) {
  const body = await response.json().catch(() => null);
  const error = body?.error ?? {};
  return new ApiError({
    kind: "http",
    status: response.status,
    message: error.message || `Request failed (${response.status})`,
    details: Array.isArray(error.details) ? error.details : [],
  });
}

async function request(path, { method = "GET", body, signal, timeoutMs = TIMEOUT_MS } = {}) {
  const headers = { Accept: "application/json" };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";

  const timed = withTimeout(signal, timeoutMs);
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: timed.signal,
    });
  } catch (error) {
    if (timed.signal.aborted) {
      const kind = timed.signal.reason === "timeout" ? "timeout" : "aborted";
      throw new ApiError({ kind, message: kind === "timeout" ? "The check took too long" : "Request cancelled" });
    }
    console.error(`API ${method} ${path} could not reach the backend`, error);
    throw new ApiError({ kind: "network", message: "Can't reach the server" });
  } finally {
    timed.cleanup();
  }

  if (!response.ok) {
    const error = await readError(response);
    if (error.status === 401 && token) {
      clearToken();
      onUnauthorized();
    }
    throw error;
  }
  return response.status === 204 ? null : response.json();
}

// ---- Endpoints -------------------------------------------------------------

export const api = {
  health: () => request("/api/health"),
  model: () => request("/api/model"),
  models: () => request("/api/models"), // Admin only: [{ name, threshold, active }]
  switchModel: (name) => request("/api/model", { method: "PUT", body: { name } }), // Admin only -> ModelInfo
  check: (url, { signal } = {}) => request("/api/check", { method: "POST", body: { url }, signal }), // One URL -> CheckResult
  checkBatch: (urls, { signal } = {}) => request("/api/check/batch", { method: "POST", body: { urls }, signal, timeoutMs: BATCH_TIMEOUT_MS }), // Up to 100 URLs -> CheckResult[] in the same order.
  register: (username, password) => request("/api/register", { method: "POST", body: { username, password } }),

  // Saves the token, then returns the signed-in UserInfo.
  async logIn(username, password) {
    const { access_token: token } = await request("/api/login", { method: "POST", body: { username, password } });
    saveToken(token);
    try {
      return await request("/api/me");
    } catch (error) {
      clearToken();
      throw error;
    }
  },

  logOut: () => clearToken(),
  me: () => request("/api/me"),
  history: ({ limit = 100, signal } = {}) => request(`/api/history?limit=${limit}`, { signal }),  // Newest first. limit is 1-100 (backend default 20).
  historyItem: (id) => request(`/api/history/${encodeURIComponent(id)}`),
  deleteHistoryItem: (id) => request(`/api/history/${encodeURIComponent(id)}`, { method: "DELETE" }),
};

export function friendlyMessage(error) {
  if (!(error instanceof ApiError)) return "Something went wrong. Please try again.";
  if (error.kind === "network") return "We can't reach the server right now. Check your connection and try again.";
  if (error.kind === "timeout") return "The server took too long to answer. Please try again.";
  if (error.status === 429) return "Too many requests. Wait a moment and try again.";
  if (error.status === 413) return "That's too much to check at once. Try a shorter link or a smaller file.";
  if (error.status >= 500) return "Something went wrong on our side. Please try again.";
  return error.details[0]?.message ?? error.message;
}
