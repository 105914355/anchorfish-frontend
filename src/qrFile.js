// Rules and messages for QR code uploads (design-handoff.md section 6).

import jsQR from "jsqr";

export const MAX_QR_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
export const QR_FILE_TYPES = ["image/png", "image/jpeg"];

export const qrErrors = {
  wrongType: "That file type isn't supported. Use PNG or JPG.",
  tooBig: "That file is too big. The limit is 5 MB.",
  // Used in the next step, when the image is read:
  noQrCode: "We couldn't find a QR code in this image. Try a sharper photo.",
  noLink: "This QR code doesn't contain a link.",
  multipleQrCodes: "This image has more than one QR code. Crop it to just one.",
};

// Checks a chosen, dropped or pasted file before we try to read it.
// Returns the error message to show, or "" when the file is fine.
export function checkQrFile(file) {
  if (!QR_FILE_TYPES.includes(file.type)) {
    return qrErrors.wrongType;
  }

  if (file.size > MAX_QR_FILE_BYTES) {
    return qrErrors.tooBig;
  }

  return "";
}

// Big photos are shrunk to this many pixels on the longest side before
// reading. It's plenty for a QR code and keeps reading fast.
const MAX_READ_SIDE = 1600;

// Does the QR's text look like a web link? Same idea as the Home field:
// no spaces and a dot. Other kinds of QR content (wifi, email, phone) have
// a scheme like "WIFI:" or "mailto:", so only http(s) schemes are allowed.
function looksLikeLink(text) {
  if (text === "" || /\s/.test(text) || !text.includes(".")) return false;
  const scheme = text.match(/^([a-z][a-z0-9+.-]*):(?!\d)/i);
  return !scheme || ["http", "https"].includes(scheme[1].toLowerCase());
}

// Draws the image onto a hidden canvas so its pixels can be read.
async function drawImage(file) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_READ_SIDE / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  return { context, width, height };
}

// Covers a found QR code (with some margin) so a second search can tell
// whether there is another one in the image.
function coverCode(context, location) {
  const corners = [
    location.topLeftCorner,
    location.topRightCorner,
    location.bottomRightCorner,
    location.bottomLeftCorner,
  ];
  const centreX = corners.reduce((sum, p) => sum + p.x, 0) / 4;
  const centreY = corners.reduce((sum, p) => sum + p.y, 0) / 4;
  context.fillStyle = "white";
  context.beginPath();
  corners.forEach((p, index) => {
    const x = centreX + (p.x - centreX) * 1.25;
    const y = centreY + (p.y - centreY) * 1.25;
    if (index === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  });
  context.closePath();
  context.fill();
}

// Reads the link inside a QR code image.
// Returns { link: "https://..." } or { error: "message to show" }.
export async function readQrLink(file) {
  let image;
  try {
    image = await drawImage(file);
  } catch {
    return { error: qrErrors.noQrCode }; // the image couldn't be opened
  }
  const { context, width, height } = image;

  const first = jsQR(context.getImageData(0, 0, width, height).data, width, height);
  if (!first) return { error: qrErrors.noQrCode };

  coverCode(context, first.location);
  const second = jsQR(context.getImageData(0, 0, width, height).data, width, height);
  if (second) return { error: qrErrors.multipleQrCodes };

  const text = first.data.trim();
  if (!looksLikeLink(text)) return { error: qrErrors.noLink };
  return { link: text };
}
