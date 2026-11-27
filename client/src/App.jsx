
import { useState } from "react";
import AccountPage from "./pages/AccountPage";
import PaymentsPage from "./pages/PaymentsPage";
import MessagingPage from "./pages/MessagingPage";
import "./App.css";
const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function App() {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [token, setToken] = useState("");
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const endpoint =
        mode === "register" ? "/auth/register" : "/auth/login";

      const body =
        mode === "register"
          ? { name, email, password }
          : { email, password };

      const response = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Request failed.");
      }

      if (mode === "register") {
        setMode("login");
        setName("");
        setPassword("");
        setMessage(data.message);
        return;
      }

      setToken(data.token);
      setUser(data.user);
      setProfile(null);
      setPassword("");
      setMessage(data.message);
    } catch (err) {
      setError(err.message || "Could not contact the server.");
    } finally {
      setLoading(false);
    }
  }

  async function loadProfile() {
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not load profile.");
      }

      setProfile(data.user);
      setMessage("Profile loaded successfully.");
    } catch (err) {
      setError(err.message || "Could not contact the server.");
    } finally {
      setLoading(false);
    }
  }

  async function testAdminAccess() {
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL.replace(/\/api$/, "")}/api/admin/test`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Admin access denied.");
      }

      setMessage(data.message);
    } catch (err) {
      setError(err.message || "Could not contact the server.");
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    setToken("");
    setUser(null);
    setProfile(null);
    setPassword("");
    setMessage("You have signed out.");
    setError("");
    setMode("login");
  }

  return (
    <main className="app-shell">
      <header className="site-header">
        <a className="brand" href="/" aria-label="PSP home">
          <span className="brand-mark" aria-hidden="true">
            P
          </span>
          <span className="brand-copy">
            <strong>PSP</strong>
            <span>Management</span>
          </span>
        </a>
        <span className="header-caption">
          {user ? "CLIENT PORTAL" : "YOUR FINANCES, IN GOOD HANDS"}
        </span>
      </header>

      {message && (
        <div className="app-notice app-notice-success" role="status">
          <span className="notice-dot" aria-hidden="true" />
          {message}
        </div>
      )}

      {error && (
        <div className="app-notice app-notice-error" role="alert">
          {error}
        </div>
      )}

      {!user ? (
        <section className="auth-layout">
          <div className="auth-story">
            <span className="eyebrow">
              <span className="eyebrow-dot" />
              A clearer way to manage
            </span>
            <h1>Everything in its right place.</h1>
            <p className="story-description">
              Your personal space to keep your account details and important
              information organized, all in one place.
            </p>

            <div className="story-card" aria-hidden="true">
              <div className="story-card-top">
                <span className="story-card-icon">P</span>
                <span className="story-card-label">YOUR ACCOUNT</span>
                <span className="story-card-status">● Active</span>
              </div>
              <div className="story-card-rule" />
              <div className="story-card-bottom">
                <span>
                  <small>Everything you need</small>
                  <strong>One secure place</strong>
                </span>
                <span className="story-arrow" aria-hidden="true">
                  ↗
                </span>
              </div>
              <div className="story-orbit story-orbit-one" />
              <div className="story-orbit story-orbit-two" />
            </div>

            <div className="story-footnote">
              <span className="shield-icon" aria-hidden="true">✓</span>
              Private, secure, and made for you
            </div>
          </div>

          <div className="auth-panel">
            <div className="auth-panel-heading">
              <span className="panel-kicker">
                {mode === "register" ? "GET STARTED" : "WELCOME BACK"}
              </span>
              <h2>
                {mode === "register" ? "Create your account" : "Sign in to your account"}
              </h2>
              <p>
                {mode === "register"
                  ? "A few details and you're ready to go."
                  : "Enter your details to access your portal."}
              </p>
            </div>

            <div className="auth-tabs" role="tablist" aria-label="Account options">
              <button
                type="button"
                role="tab"
                aria-selected={mode === "login"}
                className={`auth-tab ${mode === "login" ? "is-active" : ""}`}
                onClick={() => {
                  setMode("login");
                  setError("");
                  setMessage("");
                }}
              >
                Sign in
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "register"}
                className={`auth-tab ${mode === "register" ? "is-active" : ""}`}
                onClick={() => {
                  setMode("register");
                  setError("");
                  setMessage("");
                }}
              >
                Create account
              </button>
            </div>

            <form className="auth-form" onSubmit={handleSubmit}>
              {mode === "register" && (
                <div className="auth-field">
                  <label htmlFor="name">Full name</label>
                  <input
                    id="name"
                    className="form-control"
                    placeholder="Your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    minLength={2}
                    maxLength={100}
                    autoComplete="name"
                    required
                  />
                </div>
              )}

              <div className="auth-field">
                <label htmlFor="email">Email address</label>
                <input
                  id="email"
                  type="email"
                  className="form-control"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="auth-field">
                <label htmlFor="password">Password</label>
                <input
                  id="password"
                  type="password"
                  className="form-control"
                  placeholder={mode === "register" ? "At least 8 characters" : "Enter your password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={mode === "register" ? 8 : undefined}
                  autoComplete={
                    mode === "register" ? "new-password" : "current-password"
                  }
                  required
                />
              </div>

              <button
                type="submit"
                className="auth-submit"
                disabled={loading}
              >
                <span>
                  {loading
                    ? "Please wait..."
                    : mode === "register"
                    ? "Create your account"
                    : "Sign in"}
                </span>
                {!loading && <span aria-hidden="true">→</span>}
              </button>
            </form>

            <p className="auth-assurance">
              <span aria-hidden="true">⌑</span>
              Your information is protected and kept private.
            </p>
          </div>
        </section>
      ) : (
        <section className="dashboard-area">
          <div className="welcome-panel">
            <div className="welcome-copy">
              <span className="panel-kicker">YOUR PERSONAL SPACE</span>
              <h1>Good to have you here, {user.name}.</h1>
              <p>Your account overview and details are all in one place.</p>
            </div>
            <div className="welcome-actions">
              <span className="role-pill">{user.role}</span>
              <button
                className="quiet-button"
                onClick={logout}
                disabled={loading}
              >
                Sign out <span aria-hidden="true">↗</span>
              </button>
            </div>
          </div>

          {profile && (
            <div className="profile-summary">
              <div>
                <span className="panel-kicker">SIGNED-IN PROFILE</span>
                <strong>{profile.name}</strong>
                <span>{profile.email}</span>
              </div>
              <span className="role-pill">{profile.role}</span>
            </div>
          )}

          <div className="dashboard-tools">
            <button
              className="tool-button"
              onClick={loadProfile}
              disabled={loading}
            >
              {loading ? "Loading..." : "Refresh protected profile"}
            </button>
            {user.role === "admin" && (
              <button
                className="tool-button"
                onClick={testAdminAccess}
                disabled={loading}
              >
                Test admin access
              </button>
            )}
          </div>
          <AccountPage token={token} />
          <PaymentsPage token={token} />
          <MessagingPage token={token} user={user} />
        </section>
      )}

      <footer className="site-footer">
        <span>PSP Management System</span>
        <span>Thoughtful tools for your account.</span>
      </footer>
    </main>
  );
}
