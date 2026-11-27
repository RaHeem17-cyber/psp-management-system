
import { useCallback, useEffect, useState } from "react";

import ClientInbox from "../components/messaging/ClientInbox";
import ConversationView from "../components/messaging/ConversationView";
import ComposeMessage from "../components/messaging/ComposeMessage";
import AdminMessages from "../components/messaging/AdminMessages";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Reusable API request function
async function request(endpoint, token, options = {}) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(options.body
        ? { "Content-Type": "application/json" }
        : {}),
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Request failed.");
  }

  return data;
}

// Safely convert MongoDB IDs into strings
function getId(value) {
  return String(value?._id || value?.id || value || "");
}

export default function MessagingPage({ token, user }) {
  const [messages, setMessages] = useState([]);

  const [selectedMessageId, setSelectedMessageId] = useState(null);

  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [replying, setReplying] = useState(false);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const isAdmin = user?.role === "admin";

  // Load messages from the backend
 const loadMessages = useCallback(async () => {
  if (!token || !user) return;

  setLoading(true);
  setError("");

  try {
    const endpoint =
      user.role === "admin"
        ? "/messages/admin/all"
        : "/messages/my-messages";

    const data = await request(endpoint, token);

    const fetchedMessages = Array.isArray(data)
      ? data
      : data.messages || [];

    setMessages(fetchedMessages);
  } catch (err) {
    setError(err.message);
  } finally {
    setLoading(false);
  }
}, [token, user?._id, user?.id, user?.role]);

  // Load messages when the logged-in user changes
  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  // Mark a received message as read
  async function markAsRead(message) {
    const currentUserId = getId(user);
    const recipientId = getId(message.recipient);

    if (
      message.isRead ||
      recipientId !== currentUserId
    ) {
      return;
    }

    try {
      await request(
        `/messages/${message._id}/read`,
        token,
        { method: "PATCH" }
      );

      // Update the message locally without another full reload
      setMessages((current) =>
        current.map((item) =>
          item._id === message._id
            ? { ...item, isRead: true }
            : item
        )
      );
    } catch (err) {
      setError(err.message);
    }
  }

  // Select a message and mark it as read if necessary
  function handleSelectMessage(message) {
  setSelectedMessageId(message._id);

  // Clients automatically mark received messages as read.
  // Admins can choose when to mark customer enquiries as read.
  if (!isAdmin) {
    markAsRead(message);
  }
 }

  // Client sends a new enquiry
  async function sendMessage(messageData) {
    setSending(true);
    setError("");
    setNotice("");

    try {
      await request("/messages", token, {
        method: "POST",
        body: JSON.stringify(messageData),
      });

      setNotice("Your message has been sent successfully.");

      await loadMessages();
    } finally {
      setSending(false);
    }
  }

  // Admin replies to a customer's enquiry
  async function sendReply({ messageId, body }) {
    setReplying(true);
    setError("");
    setNotice("");

    try {
      await request(
        `/messages/admin/reply/${messageId}`,
        token,
        {
          method: "POST",
          body: JSON.stringify({ body }),
        }
      );

      setNotice("Your reply has been sent successfully.");

      await loadMessages();
    } finally {
      setReplying(false);
    }
  }

  // Calculate unread messages received by the logged-in user

const currentUserId = getId(user);

const unreadCount = messages.filter((message) => {
  const senderId = getId(message.sender);
  const recipientId = getId(message.recipient);

  return (
    recipientId === currentUserId &&
    senderId !== currentUserId &&
    !message.isRead
  );
}).length;


  return (
    <section className="container py-4">

      {/* Page Heading */}
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div>
          <h3 className="fw-bold mb-1">
            {isAdmin ? "Message Centre" : "Messages"}
          </h3>

          <p className="text-muted mb-0">
            {isAdmin
              ? "Manage client enquiries and replies."
              : "Communicate with the PSP administrator."}
          </p>
        </div>

        <div className="d-flex align-items-center gap-2">
          <span className="badge bg-primary rounded-pill">
            {unreadCount} Unread
          </span>

          <button
            type="button"
            className="btn btn-outline-primary btn-sm"
            onClick={loadMessages}
            disabled={loading}
          >
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </div>

      {/* Error Notification */}
      {error && (
        <div className="alert alert-danger alert-dismissible">
          {error}

          <button
            type="button"
            className="btn-close"
            onClick={() => setError("")}
            aria-label="Close"
          />
        </div>
      )}

      {/* Success Notification */}
      {notice && (
        <div className="alert alert-success alert-dismissible">
          {notice}

          <button
            type="button"
            className="btn-close"
            onClick={() => setNotice("")}
            aria-label="Close"
          />
        </div>
      )}

      {/* ADMIN INTERFACE */}
      {isAdmin ? (
        <AdminMessages
          messages={messages}
          user={user}
          selectedMessageId={selectedMessageId}
          onSelect={handleSelectMessage}
          onReply={sendReply}
          loading={loading}
          replying={replying}
        />
      ) : (
        /* CLIENT INTERFACE */
        <>
          <div className="row g-4">

            {/* Client Inbox */}
            <div className="col-lg-4">
              <ClientInbox
                messages={messages}
                user={user}
                selectedMessageId={selectedMessageId}
                onSelect={handleSelectMessage}
                loading={loading}
              />
            </div>

            {/* Conversation */}
            <div className="col-lg-8">
              <ConversationView
                messages={messages}
                selectedMessage={
                  messages.find(
                    (message) =>
                      message._id === selectedMessageId
                  ) || null
                }
                user={user}
                onMarkAsRead={markAsRead}
                token={token}
              />
            </div>

          </div>

          {/* Compose New Message */}
          <div className="mt-4">
            <ComposeMessage
              onSend={sendMessage}
              sending={sending}
            />
          </div>
        </>
      )}

    </section>
  );
}
