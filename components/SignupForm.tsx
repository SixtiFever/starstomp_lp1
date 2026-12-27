"use client";

import { useState, type FormEvent } from "react";

type Status = "idle" | "sending" | "done" | "test";

type Reply = { ok: boolean; saved?: boolean; error?: string };

/** Collects one email and posts it to /api/subscribe, which talks to SendPulse. */
export default function SignupForm({ onSuccess }: { onSuccess: () => void }) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const form = new FormData(event.currentTarget);
    setStatus("sending");
    setError("");

    let reply: Reply;
    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.get("email"), website: form.get("website") }),
      });
      reply = (await response.json()) as Reply;
    } catch {
      reply = { ok: false, error: "We lost the signal. Check your connection and try again." };
    }

    if (!reply.ok) {
      setStatus("idle");
      setError(reply.error ?? "That didn’t work. Please try again.");
      return;
    }
    setStatus(reply.saved ? "done" : "test");
    onSuccess();
  }

  if (status === "done" || status === "test") {
    return (
      <div className="thanks" role="status">
        <strong>Signal sent. Zippy says thanks!</strong>
        {status === "test" && (
          <span>Test mode: this email was not saved. Add your SendPulse key to .env.local.</span>
        )}
      </div>
    );
  }

  return (
    <form className="form" onSubmit={submit}>
      <label className="hidden" htmlFor="email">
        Your email
      </label>
      <input
        id="email"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="Your email"
        required
        maxLength={254}
        aria-describedby="form-error"
      />
      {/* People never see this box. Bots fill it in, and the server ignores them. */}
      <input className="hidden" name="website" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <button type="submit" disabled={status === "sending"}>
        {status === "sending" ? "Sending…" : "Send help"}
      </button>
      <p id="form-error" className="error" role="alert">
        {error}
      </p>
    </form>
  );
}
