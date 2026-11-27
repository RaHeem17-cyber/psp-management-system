
import { useState } from "react";

function formatDate(date) {
  if (!date) return "";

  return new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getUserId(value) {
  return String(value?._id || value?.id || value || "");
}

export default function AdminMessages({
  messages = [],
  user,
  selectedMessageId,
  onSelect,
  onReply,
  onMarkAsRead,
  loading = false,
  replying = false,
}) {
  const [replyBody, setReplyBody] = useState("");
  const [error, setError] = useState("");

  const adminId = getUserId(user);
  

 // Only show enquiries sent by customers to this admin.
const enquiries = messages
  .filter((message) => {
    const senderId = getUserId(message.sender);
    const recipientId = getUserId(message.recipient);

    return (
      recipientId === adminId &&
      senderId !== adminId
    );
  })
  .sort(
    (a, b) =>
      new Date(b.createdAt) - new Date(a.createdAt)
  );

  const selectedMessage = enquiries.find(
    (message) => message._id === selectedMessageId
  );

  // Find every message exchanged between this admin
  // and the selected customer.
  const conversation = selectedMessage
    ? messages
        .filter((message) => {
          const senderId = getUserId(message.sender);
          const recipientId = getUserId(message.recipient);

          const clientId = getUserId(
            selectedMessage.sender
          );

          return (
            (senderId === adminId &&
              recipientId === clientId) ||
            (senderId === clientId &&
              recipientId === adminId)
          );
        })
        .sort(
          (a, b) =>
            new Date(a.createdAt) - new Date(b.createdAt)
        )
    : [];

  async function handleReply(event) {
    event.preventDefault();

    setError("");

    if (!replyBody.trim()) {
      setError("Please enter a reply.");
      return;
    }

    if (!selectedMessage) {
      setError("Please select a customer enquiry first.");
      return;
    }

    try {
      await onReply?.({
        messageId: selectedMessage._id,
        body: replyBody.trim(),
      });

      setReplyBody("");
    } catch (err) {
      setError(err.message || "Unable to send reply.");
    }
  }

  return (
    <div className="row g-4">

      {/* LEFT SIDE: CUSTOMER ENQUIRIES */}
      <div className="col-lg-4">
        <div className="card border-0 shadow-sm h-100">

          <div className="card-body border-bottom">
            <h5 className="fw-bold mb-1">
              Customer Enquiries
            </h5>

            <small className="text-muted">
              Messages received from customers
            </small>
          </div>

          <div className="list-group list-group-flush">

            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary" />
                <p className="text-muted mt-2">
                  Loading enquiries...
                </p>
              </div>
            ) : enquiries.length === 0 ? (
              <div className="text-center py-5 px-3">
                <h6>No enquiries yet</h6>
                <p className="text-muted mb-0">
                  Customer messages will appear here.
                </p>
              </div>
            ) : (
              enquiries.map((message) => {
                const isSelected =
                  selectedMessageId === message._id;

                return (
                  <button
                    type="button"
                    key={message._id}
                    onClick={() => onSelect?.(message)}
                    className={`list-group-item list-group-item-action p-3 text-start ${
                      isSelected ? "active" : ""
                    }`}
                  >
                    <div className="d-flex justify-content-between gap-2">
                      <strong className="text-truncate">
                        {message.sender?.name || "Customer"}
                      </strong>

                      <small className="text-nowrap">
                        {formatDate(message.createdAt)}
                      </small>
                    </div>

                    <div className="fw-semibold mt-2">
                      {message.subject}
                    </div>

                    <p className="small text-muted mb-1 text-truncate">
                      {message.body}
                    </p>

                    <small>
                      {message.sender?.email || ""}
                    </small>

                    {!message.isRead && (
                      <div className="mt-2">
                        <span className="badge bg-warning text-dark">
                          Unread
                        </span>
                      </div>
                    )}
                  </button>
                );
              })
            )}

          </div>
        </div>
      </div>

      {/* RIGHT SIDE: CONVERSATION */}
      <div className="col-lg-8">
        <div className="card border-0 shadow-sm h-100">

          {!selectedMessage ? (
            <div className="card-body d-flex flex-column justify-content-center align-items-center text-center py-5">
              <div className="display-4 mb-3">
                💬
              </div>

              <h5>Select a customer enquiry</h5>

              <p className="text-muted mb-0">
                Choose an enquiry from the left to view the conversation.
              </p>
            </div>
          ) : (
            <>
             {/* Conversation Header */}
<div className="card-body border-bottom">
  <div className="d-flex justify-content-between align-items-start flex-wrap gap-3">
    <div>
      <h5 className="fw-bold mb-1">
        {selectedMessage.sender?.name || "Customer"}
      </h5>

      <small className="text-muted">
        {selectedMessage.sender?.email}
      </small>
    </div>

    <div>
      {selectedMessage.isRead ? (
        <span className="badge bg-success">
          <i className="bi bi-check2-all me-1"></i>
          Read
        </span>
      ) : (
        <button
          type="button"
          className="btn btn-sm btn-outline-success"
          onClick={() => onMarkAsRead?.(selectedMessage)}
        >
          <i className="bi bi-check2 me-1"></i>
          Mark as Read
        </button>
      )}
    </div>
  </div>

  <div className="mt-3">
    <small className="text-muted">Subject</small>

    <div className="fw-semibold">
      {selectedMessage.subject}
    </div>
  </div>
</div>

              {/* Conversation History */}
              <div
                className="card-body"
                style={{
                  minHeight: "300px",
                  maxHeight: "450px",
                  overflowY: "auto",
                  backgroundColor: "#f8f9fa",
                }}
              >
                {conversation.map((message) => {
                  const isAdmin = 
                    getUserId(message.sender) === adminId;

                  return (
                    <div
                      key={message._id}
                      className={`d-flex mb-3 ${
                        isAdmin
                          ? "justify-content-end"
                          : "justify-content-start"
                      }`}
                    >
                      <div style={{ maxWidth: "80%" }}>
                        <div
                          className={`p-3 rounded-3 shadow-sm ${
                            isAdmin
                              ? "bg-primary text-white"
                              : "bg-white text-dark"
                          }`}
                        >
                          <div className="small fw-bold mb-1">
                            {isAdmin
                              ? "You (Admin)"
                              : message.sender?.name || "Customer"}
                          </div>

                          <div style={{ whiteSpace: "pre-wrap" }}>
                            {message.body}
                          </div>
                        </div>

                        <small className="text-muted">
                          {formatDate(message.createdAt)}
                        </small>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Reply Form */}
              <div className="card-body border-top">

                {error && (
                  <div className="alert alert-danger">
                    {error}
                  </div>
                )}

                <form onSubmit={handleReply}>
                  <label className="form-label fw-semibold">
                    Reply to customer
                  </label>

                  <textarea
                    className="form-control mb-3"
                    rows="4"
                    placeholder="Write your reply..."
                    value={replyBody}
                    onChange={(event) =>
                      setReplyBody(event.target.value)
                    }
                    maxLength={5000}
                    required
                  />

                  <div className="d-flex justify-content-end">
                    <button
                      type="submit"
                      className="btn btn-primary px-4"
                      disabled={replying}
                    >
                      {replying ? "Sending..." : "Send Reply"}
                    </button>
                  </div>
                </form>

              </div>
            </>
          )}

        </div>
      </div>

    </div>
  );
}
