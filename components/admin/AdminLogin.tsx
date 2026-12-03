"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function AdminLogin() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !data.ok) {
        setError(data.error ?? "Could not log in.");
        return;
      }
      setPassword("");
      router.refresh();
    } catch {
      setError("Network error. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="admin-login-shell">
      <div className="admin-login-card">
        <div className="admin-login-brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="Lazy Boys logo" />
          <div>
            <span>LAZY BOYS</span>
            <small>admin HQ</small>
          </div>
        </div>
        <span className="admin-kicker">RESTRICTED AREA</span>
        <h1>Welcome back, boss.</h1>
        <p>Log in to run the menu, taxes and the numbers.</p>
        <form onSubmit={(event) => void submit(event)}>
          <label>
            <span>Admin password</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter password"
              autoComplete="current-password"
              required
            />
          </label>
          {error && <p className="admin-login-error">{error}</p>}
          <button className="admin-btn admin-btn-primary" type="submit" disabled={submitting}>
            {submitting ? "UNLOCKING…" : "OPEN CONTROL ROOM →"}
          </button>
        </form>
        <p className="admin-login-hint">
          Use the configured admin password. Set <code>ADMIN_PASSWORD</code> before going live.
        </p>
        <a className="admin-btn admin-btn-link admin-login-back" href="/">Back to the website</a>
      </div>
    </div>
  );
}
