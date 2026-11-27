import usePresence from "../../hooks/usePresence";

function formatMessageDate(date) {
  if (!date) return "";

  return new Date(date).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function ConversationView({
  messages = [],
  selectedMessage,
  user,
  onMarkAsRead,
  token,
}) {
  if (!selectedMessage) {
    return (
      <div className="card border-0 shadow-sm h-100">
        <div className="card-body d-flex flex-column justify-content-center align-items-center text-center py-5">
          <div className="display-4 mb-3">💬</div>
          <h5>Select a conversation</h5>
          <p className="text-muted mb-0">
            Choose a message from your inbox to view the conversation.
          </p>
        </div>
      </div>
    );
  }

  const currentUserId = String(user?._id || user?.id || "");

  const senderId = String(
    selectedMessage.sender?._id ||
    selectedMessage.sender ||
    ""
  );

  const recipientId = String(
    selectedMessage.recipient?._id ||
    selectedMessage.recipient ||
    ""
  );

  // Identify the other person in the conversation.
  const otherUserId =
    senderId === currentUserId ? recipientId : senderId;

  const otherUser =
    senderId === currentUserId
      ? selectedMessage.recipient
      : selectedMessage.sender;
   
    const { isOnline, lastSeen } = usePresence(
   token,
   otherUserId
);

  const conversationMessages = messages
    .filter((message) => {
      const messageSender = String(
        message.sender?._id || message.sender || ""
      );

      const messageRecipient = String(
        message.recipient?._id || message.recipient || ""
      );

      return (
        (messageSender === currentUserId &&
          messageRecipient === otherUserId) ||
        (messageSender === otherUserId &&
          messageRecipient === currentUserId)
      );
    })
    .sort(
      (a, b) =>
        new Date(a.createdAt) - new Date(b.createdAt)
    );

  return (
    <div className="card border-0 shadow-sm h-100">

      {/* Conversation Header */}
      <div className="card-body border-bottom">
        <div className="d-flex align-items-center gap-3">
          <div
            className="rounded-circle bg-primary-subtle text-primary d-flex align-items-center justify-content-center"
            style={{
              width: "45px",
              height: "45px",
              fontWeight: "bold",
            }}
          >
            {(otherUser?.name || "Admin")
              .split(" ")
              .map((part) => part[0])
              .join("")
              .slice(0, 2)
              .toUpperCase()}
          </div>

          <div>
            <h5 className="fw-bold mb-0">
              {otherUser?.name || "PSP Administrator"}
            </h5>

           <small className="text-muted d-block">
  {otherUser?.email || "Customer Support"}
</small>

<div className="d-flex align-items-center gap-1 mt-1">
  {isOnline ? (
    <>
      <span
        className="rounded-circle bg-success"
        style={{ width: "8px", height: "8px" }}
      />
      <small className="text-success fw-semibold">
        Online
      </small>
    </>
  ) : (
    <>
      <span
        className="rounded-circle bg-secondary"
        style={{ width: "8px", height: "8px" }}
      />
      <small className="text-muted">
        {lastSeen
          ? `Last seen ${formatMessageDate(lastSeen)}`
          : "Offline"}
      </small>
    </>
  )}
</div>
          </div>
        </div>

        <div className="mt-3">
          <small className="text-muted">
            Subject:
          </small>

          <div className="fw-semibold">
            {selectedMessage.subject}
          </div>
        </div>
      </div>

      {/* Conversation Messages */}
      <div
        className="card-body flex-grow-1"
        style={{
          minHeight: "350px",
          maxHeight: "550px",
          overflowY: "auto",
          backgroundColor: "#f8f9fa",
        }}
      >
        {conversationMessages.map((message) => {
          const messageSender = String(
            message.sender?._id || message.sender || ""
          );

          const isMine = messageSender === currentUserId;

          const isUnread =
            !isMine && !message.isRead;

          return (
            <div
              key={message._id}
              className={`d-flex mb-3 ${
                isMine
                  ? "justify-content-end"
                  : "justify-content-start"
              }`}
            >
              <div
                style={{
                  maxWidth: "75%",
                  minWidth: "150px",
                }}
              >
                <div
                  className={`p-3 rounded-3 shadow-sm ${
                    isMine
                      ? "bg-primary text-white"
                      : "bg-white text-dark"
                  }`}
                >
                  <div className="small fw-bold mb-1">
                    {isMine
                      ? "You"
                      : message.sender?.name || "Administrator"}
                  </div>

                  <div style={{ whiteSpace: "pre-wrap" }}>
                    {message.body}
                  </div>
                </div>

                <div
                  className={`d-flex align-items-center gap-2 mt-1 ${
                    isMine
                      ? "justify-content-end"
                      : "justify-content-start"
                  }`}
                >
                  <small className="text-muted">
                    {formatMessageDate(message.createdAt)}
                  </small>

                  {isMine && (
                    <small className="text-muted">
                      {message.isRead ? "Read" : "Sent"}
                    </small>
                  )}
                </div>

                {isUnread && (
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-success mt-2"
                    onClick={() => onMarkAsRead?.(message)}
                  >
                    Mark as read
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Conversation Footer */}
      <div className="card-body border-top">
        <div className="text-center">
          <small className="text-muted">
            This is your conversation history with the PSP administrator.
          </small>
        </div>
      </div>

    </div>
  );
}
