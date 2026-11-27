
import { useState } from "react";

export default function ComposeMessage({
  onSend,
  sending = false,
}) {
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");

  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");

    if (!subject.trim() || !body.trim()) {
      setError("Please complete both the subject and message.");
      return;
    }

    try {
      await onSend({
        subject: subject.trim(),
        body: body.trim(),
      });

      setSubject("");
      setBody("");
    } catch (err) {
      setError(err.message || "Unable to send your message.");
    }
  }

  return (
    <div className="card border-0 shadow-sm">
      <div className="card-body p-4">

        {/* Header */}
        <div className="mb-4">
          <h5 className="fw-bold mb-1">
            <i className="bi bi-pencil-square me-2"></i>
            Compose Message
          </h5>

          <p className="text-muted mb-0">
            Send an enquiry directly to the PSP administrator.
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="alert alert-danger">
            {error}
          </div>
        )}

        {/* Compose Form */}
        <form onSubmit={handleSubmit}>

          <div className="mb-3">
            <label className="form-label fw-semibold">
              To
            </label>

            <input
              type="text"
              className="form-control"
              value="PSP Administrator"
              disabled
            />
          </div>

          <div className="mb-3">
            <label className="form-label fw-semibold">
              Subject
            </label>

            <input
              type="text"
              className="form-control"
              placeholder="Enter your subject..."
              value={subject}
              onChange={(event) =>
                setSubject(event.target.value)
              }
              maxLength={150}
              required
            />

            <small className="text-muted">
              {subject.length}/150 characters
            </small>
          </div>

          <div className="mb-3">
            <label className="form-label fw-semibold">
              Message
            </label>

            <textarea
              className="form-control"
              rows="6"
              placeholder="Write your enquiry here..."
              value={body}
              onChange={(event) =>
                setBody(event.target.value)
              }
              maxLength={5000}
              required
            />

            <small className="text-muted">
              {body.length}/5000 characters
            </small>
          </div>

          <div className="d-flex justify-content-end">
            <button
              type="submit"
              className="btn btn-primary px-4"
              disabled={sending}
            >
              {sending ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2"></span>
                  Sending...
                </>
              ) : (
                <>
                  <i className="bi bi-send me-2"></i>
                  Send Message
                </>
              )}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
