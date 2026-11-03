import { useState } from "react";
import Button from "./Button.jsx";
import Dialog from "./Dialog.jsx";
import DropZone from "./DropZone.jsx";
import { CheckCircleIcon, InfoIcon, UploadFileIcon } from "./Icons.jsx";
import { checkBatchFile, checkParsedList, parseLinkList } from "../batchFile.js";
import "./BatchDialog.css";

// "2 lines" / "1 line"
function plural(count, one, many) {
  return `${count} ${count === 1 ? one : many}`;
}

// Figma "List upload" (86:894 choose, 86:952 error, 86:1007 review).
// onStart(links, fileName) is called when the user presses "Check N links".
function BatchDialog({ open, onClose, onStart }) {
  const [status, setStatus] = useState("idle"); // drop zone: "idle" | "reading" | "error"
  const [errorMessage, setErrorMessage] = useState("");
  const [review, setReview] = useState(null); // { fileName, lineCount, links, skipped, duplicates }

  function showError(message) {
    setErrorMessage(message);
    setStatus("error");
  }

  async function handleFile(file) {
    const typeError = checkBatchFile(file);
    if (typeError !== "") {
      showError(typeError);
      return;
    }
    setErrorMessage("");
    setStatus("reading");

    const result = parseLinkList(await file.text());
    const listError = checkParsedList(result);
    if (listError !== "") {
      showError(listError);
      return;
    }
    setStatus("idle");
    setReview({ fileName: file.name, ...result });
  }

  function reset() {
    setStatus("idle");
    setErrorMessage("");
    setReview(null);
  }

  function handleClose() {
    reset();
    onClose();
  }

  const actions = review ? (
    <>
      <Button variant="text" onClick={handleClose}>
        Cancel
      </Button>
      <Button onClick={() => onStart(review.links, review.fileName)}>
        Check {plural(review.links.length, "link", "links")}
      </Button>
    </>
  ) : (
    <Button variant="text" onClick={handleClose}>
      Cancel
    </Button>
  );

  return (
    <Dialog
      open={open}
      title="Upload a list of links"
      description={
        review
          ? undefined
          : "Check up to 100 links at once. We’ll tell you about any lines we skip."
      }
      onClose={handleClose}
      actions={actions}
    >
      {!review && (
        <DropZone
          status={status}
          errorMessage={errorMessage}
          icon={<UploadFileIcon />}
          title="Drag a .txt file here"
          readingText="Reading your file…"
          rules=".txt only · One link per line · Up to 100 links"
          accept=".txt,text/plain"
          onFile={handleFile}
        />
      )}

      {review && (
        <>
          <div className="batch-file">
            <UploadFileIcon />
            <div className="batch-file__name">
              <span className="batch-file__title">{review.fileName}</span>
              <span className="batch-file__lines">
                {plural(review.lineCount, "line", "lines")}
              </span>
            </div>
            <Button variant="text" onClick={reset}>
              Change file
            </Button>
          </div>

          <ul className="batch-summary" aria-label="Summary">
            <li className="batch-summary__ready">
              <CheckCircleIcon />
              {plural(review.links.length, "link", "links")} ready to check
            </li>
            {review.skipped.length > 0 && (
              <li>
                <InfoIcon />
                {review.skipped.length === 1
                  ? "1 line skipped because it isn’t a link"
                  : `${review.skipped.length} lines skipped because they aren’t links`}
              </li>
            )}
            {review.duplicates > 0 && (
              <li>
                <InfoIcon />
                {review.duplicates === 1
                  ? "1 duplicate link removed"
                  : `${review.duplicates} duplicate links removed`}
              </li>
            )}
          </ul>

          {review.skipped.length > 0 && (
            <section className="batch-skipped" aria-labelledby="skipped-title">
              <h3 className="batch-skipped__title" id="skipped-title">
                Skipped lines
              </h3>
              <ul className="batch-skipped__list">
                {review.skipped.map((line) => (
                  <li key={line.lineNumber}>
                    <span className="batch-skipped__number">
                      Line {line.lineNumber}
                    </span>
                    <span className="batch-skipped__text">
                      Not a link: “{line.text}”
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <p className="batch-note">
            Blank lines and extra spaces are removed automatically.
          </p>
        </>
      )}
    </Dialog>
  );
}

export default BatchDialog;
