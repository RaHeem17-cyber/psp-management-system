
function getInitials(name = "Customer") {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function formatDate(date) {
  if (!date) return "";

  return new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
  });
}

export default function ClientInbox({
  messages = [],
  user,
  selectedMessageId,
  onSelect,
  loading = false,
}) {
  const currentUserId = String(user?._id || user?.id || "");

  // Identify unread messages received by this customer.
  const unreadCount = messages.filter((message) => {
    const recipientId = String(
      message.recipient?._id || message.recipient || ""
    );

    return (
      recipientId === currentUserId &&
      !message.isRead
    );
  }).length;

  return (
    <div className="card border-0 shadow-sm h-100">
      {/* Inbox Header */}
      <div className="card-body border-bottom">
        <div className="d-flex justify-content-between align-items-center">
          <div>
            <h5 className="fw-bold mb-1">Inbox</h5>
            <small className="text-muted">
              Your conversations with the PSP administrator
            </small>
          </div>

          <span className="badge bg-primary rounded-pill">
            {unreadCount} Unread
          </span>
        </div>
      </div>

      {/* Message List */}
      <div className="list-group list-group-flush">

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" />
            <p className="text-muted mt-2 mb-0">
              Loading messages...
            </p>
          </div>
        ) : messages.length === 0 ? (
          <div className="text-center py-5 px-3">
            <h6>No conversations yet</h6>
            <p className="text-muted mb-0">
              Your messages will appear here.
            </p>
          </div>
        ) : (
          messages.map((message) => {
            const senderId = String(
              message.sender?._id || message.sender || ""
            );

            const recipientId = String(
              message.recipient?._id || message.recipient || ""
            );

            const isReceived = recipientId === currentUserId;
            const isUnread = isReceived && !message.isRead;

            const senderName =
              message.sender?.name || "Unknown user";

            const preview = message.body || "";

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
                <div className="d-flex gap-3 align-items-start">

                  {/* Avatar */}
                  <div
                    className={`rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 ${
                      isSelected
                        ? "bg-white text-primary"
                        : "bg-primary-subtle text-primary"
                    }`}
                    style={{
                      width: "42px",
                      height: "42px",
                      fontWeight: "bold",
                    }}
                  >
                    {getInitials(
                      isReceived
                        ? senderName
                        : message.recipient?.name || "Admin"
                    )}
                  </div>

                  {/* Message Information */}
                  <div className="flex-grow-1 overflow-hidden">

                    <div className="d-flex justify-content-between gap-2">
                      <strong className="text-truncate">
                        {isReceived
                          ? senderName
                          : `You → ${
                              message.recipient?.name || "Admin"
                            }`}
                      </strong>

                      <small className="text-nowrap">
                        {formatDate(message.createdAt)}
                      </small>
                    </div>

                    <div className="d-flex justify-content-between align-items-center mt-1 gap-2">
                      <span className="fw-semibold text-truncate">
                        {message.subject}
                      </span>

                      {isUnread && (
                        <span
                          className="badge bg-warning text-dark"
                        >
                          New
                        </span>
                      )}
                    </div>

                    <p
                      className={`small mb-0 mt-1 text-truncate ${
                        isSelected
                          ? ""
                          : "text-muted"
                      }`}
                    >
                      {preview}
                    </p>

                    <small className="opacity-75">
                      {isReceived ? "Received" : "Sent"}
                    </small>

                  </div>
                </div>
              </button>
            );
          })
        )}

      </div>
    </div>
  );
}
