// Rules and messages for QR code uploads (design-handoff.md section 6).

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
