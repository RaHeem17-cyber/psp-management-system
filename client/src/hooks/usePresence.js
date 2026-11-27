
import { useEffect, useState } from "react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function usePresence(token, otherUserId) {
  const [presence, setPresence] = useState({
    isOnline: false,
    lastSeen: null,
  });

  useEffect(() => {
    if (!token) return;

    let active = true;

    // Update our own last active time
    async function sendHeartbeat() {
      try {
        await fetch(`${API_URL}/auth/presence/heartbeat`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
      } catch (error) {
        console.error("Heartbeat failed:", error);
      }
    }

    sendHeartbeat();

    const heartbeatInterval = setInterval(
      sendHeartbeat,
      20000
    );

    return () => {
      active = false;
      clearInterval(heartbeatInterval);
    };
  }, [token]);

  useEffect(() => {
    if (!token || !otherUserId) {
      setPresence({ isOnline: false, lastSeen: null });
      return;
    }

    let active = true;

    async function checkPresence() {
      try {
        const response = await fetch(
          `${API_URL}/auth/presence/${otherUserId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Unable to check presence.");
        }

        const data = await response.json();

        if (active) {
          setPresence({
            isOnline: data.isOnline,
            lastSeen: data.lastSeen,
          });
        }
      } catch (error) {
        if (active) {
          setPresence({
            isOnline: false,
            lastSeen: null,
          });
        }
      }
    }

    checkPresence();

    const presenceInterval = setInterval(
      checkPresence,
      20000
    );

    return () => {
      active = false;
      clearInterval(presenceInterval);
    };
  }, [token, otherUserId]);

  return presence;
}
