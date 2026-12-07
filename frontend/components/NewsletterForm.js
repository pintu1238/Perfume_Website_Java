"use client";

import { useState } from "react";
import { api } from "../lib/api";

export default function NewsletterForm({
  id,
  placeholder = "you@email.com",
  button = "Subscribe",
  compact = false,
  buttonClassName = "",
}) {
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const onSubmit = async (event) => {
    event.preventDefault();
    setPending(true);
    setMessage("");
    setError("");
    try {
      await api("/api/newsletter", { method: "POST", body: { email } });
      setMessage("You are on the list.");
      setEmail("");
    } catch (err) {
      setError(err.message || "We couldn't subscribe you. Try again.");
    } finally {
      setPending(false);
    }
  };

  return (
    <form className={compact ? "news-form compact" : "news-form"} onSubmit={onSubmit}>
      <label className="sr-only" htmlFor={id}>Email address</label>
      <input
        id={id}
        type="email"
        required
        placeholder={placeholder}
        value={email}
        autoComplete="email"
        onChange={(event) => setEmail(event.target.value)}
      />
      <button type="submit" className={buttonClassName || "btn btn-light"} disabled={pending}>
        {pending ? "Sending…" : button}
      </button>
      {message ? <p className="form-ok">{message}</p> : null}
      {error ? <p className="form-error">{error}</p> : null}
    </form>
  );
}
