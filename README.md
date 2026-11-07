# Anchorfish Frontend

**COS30049 Computing Technology Innovation Project Assignment 3**

Group `session-17-group-5`

Members: Joey Manani, Sienna Virtuoso, Luke Kelly

## 1. What it does

The Anchorfish web app. You paste a link (or upload a `.txt` list of up to 100 links or scan (upload) a QR code image) and it shows whether the link looks like phishing, the score out of 1000, a low / medium / high risk band, and which parts of the link raised the score. Signing in keeps a private history of your checks.

All scoring happens in the backend (`model-backend`). This app only calls its API over HTTP and draws the results.

**Who it is for:** someone who has been sent a suspicious link and wants a second opinion before clicking it.

## 2. Setup

### Prerequisites

* **Node 22.22+**

* **The backend running** on `http://127.0.0.1:8000` (see its README on how to start it). Without it the app still loads, but every check shows the "can't reach the server" error page (also for demonstration.)

### Steps

#### 1. Install the exact dependency versions from the lock file (clean install)

`npm ci`

#### 2. Create an `.env` file from the template

`cp .env.example .env`

The default already points at `http://127.0.0.1:8000` so only change if necessary

#### 3. Run the dev server

`npm run dev`

#### 4. Profit

Open <http://localhost:5173>

> Open it as `localhost`, not `127.0.0.1`. The backend's default `CORS_ORIGINS` only allows `http://localhost:5173`, so any other origin is refused

### Other scripts (standard Vite stuff)

| Command | What it does |
| ------- | ------------ |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serves the `dist/` build locally |
| `npm run lint` | Runs ESLint over the whole project |

### Ports

| Service | Address | Notes |
| ------- | ------- | ----- |
| Dev server | `localhost:5173` | Vite default; must match `CORS_ORIGINS` in the backend's `.env` |
| Backend API | `127.0.0.1:8000` | Set by `VITE_API_URL` |

Cross-origin resource sharing (CORS) is enabled in the backend for `http://localhost:5173` only, so the frontend must be served from that origin to call the API or the API will reject requests. The frontend can be built and served from any origin, but the backend must be configured to allow it.

## 3. Environment variables (`.env`)

| Variable | Purpose |
| -------- | ------- |
| `VITE_API_URL` | Where the backend API lives. Default `http://127.0.0.1:8000` |

## 4. Structure

| Path    | What is in it |
| ------- | ------------- |
| `src/main.jsx`, `src/App.jsx` | Entry point, routes, theme, and the state shared between pages (last result, last batch, signed-in user) |
| `src/api.js` | Every call to the backend. Timeouts, the login token, and turning failures into one `ApiError` with a `kind` (`timeout`, `network`, `aborted`, `http`) the pages can show |
| `src/pages/` | One file per route |
| `src/components/` | Shared components such as text field, dialogs, the risk gauge, snackbar, navbar, error boundary |
| `src/components/charts/` | The D3 charts |
| `src/reasons.js`, `src/highlights.js` | Human-readable reasons for each of the 54 features, and which part of the link each one points at |
| `src/data/` | Chart data exported from the training set by `model-backend/scripts/export_chart_data.py` used for the frontend charts |

### Routes

| Path | Page |
| ---- | ---- |
| `/` | Check a link plus see the training-data charts |
| `/results`, `/results/:id` | The latest result, or a saved check from history |
| `/batch` | Results for a list of links (not saved) |
| `/account` | History of saved checks (auth users only) |
| `/login`, `/signup` | Sign in and create an account |
| `/about`, `/help` | About the project, how to use it |
| `/cant-load` | Shown when the backend can't be reached |
| anything else | 404 page |

For optimisation, every other page other than home is lazy-loaded so the initial load is smaller. D3 and qrjs are only loaded when needed and backgrounded

## 5. Charts

| Chart | Page | Question it answers |
| ----- | ---- | ------------------- |
| Contribution chart | Results | Which parts of this link raised or lowered its score? |
| Class balance | Home | What was the model trained on? |
| Threshold chart | Home | What does moving the 0.35 threshold trade off (phishing caught vs safe links blocked)? |
| Feature importance | Home | Which features matter most to the model? |
| Cluster chart | Home | What kinds of links group together, and how phishy is each group? |
| Batch score and warning signs | Batch | How risky is this list, and which warning signs keep coming up? |

They are all drawn with D3, and the data comes from the training set exported by `model-backend/scripts/export_chart_data.py`. They also do stuff! Play around, interact, have fun.

## 6. Security notes

* A submitted link is only ever shown as text. Nothing renders HTML from the backend, and there is no `dangerouslySetInnerHTML` anywhere
* List (batch) files are read in the browser. Only the links inside are sent, as JSON, so the backend never receives a file
* Login token is kept in `localStorage` and sent as `Authorization: Bearer <token>`. Response 401 clears it and signs user out

## 7. Dependencies and versions

* Node 22.22+ or 24

* Every version is pinned by `package-lock.json`, so always install with `npm ci`, not `npm install`

* Main libraries: React 19.3.0, React Router 8.5.1, D3 7.9.2, Vite 8.3.5, ESLint 10.14.0

## 8. Statement of Generative AI use

Generative AI (Claude, via Claude Code) was used as a tutor and reviewer while building the React frontend, in place of a generic search engine and documentation lookups. It was used to explain React and JavaScript concepts, plan components before they were written, and review code for bugs, accessibility and consistency with the Figma designs. With the Figma plugin, it read layouts, spacing and colour values from the Figma file. By extension, it drafted some component markup and CSS from those designs, helper modules such as `highlights.js` and the QR reading in `qrFile.js`, mock data matching the backend API, and bug fixes. The design handoff document (`design-handoff.md`), which records the colour tokens, type scale, component specifications, screen behaviour, copy and accessibility checklist, was drafted with Claude from the Figma designs, and was used as reference material during development. All outputs were validated, cross-checked, proofed, edited and vetted.

## References

* [D3.js](https://d3js.org/)
* [React](https://reactjs.org/)
* [React Router](https://reactrouter.com/)
* [qrjs](https://github.com/cozmo/jsQR)

See all in root README.md.
