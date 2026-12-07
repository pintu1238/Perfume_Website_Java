"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { api } from "../../../lib/api";
import { getToken, persistAuth } from "../../../lib/auth";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const created = params.get("created");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const onSubmit = async (event) => {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      const data = await api("/api/auth/login", {
        method: "POST",
        body: { email, password },
      });
      const session = persistAuth(data);
      if (!session.token && !getToken()) throw new Error("Sign in did not return a session.");
      router.push("/account");
    } catch (err) {
      setError(err.message || "Could not sign in.");
      setPending(false);
    }
  };

  return (
    <div className="wrap page-pad auth-page">
      <p className="eyebrow">Account</p>
      <h1 className="display">Sign in</h1>
      {created ? <p className="form-ok">Account created. Sign in to continue.</p> : null}
      <form className="form-stack auth-form" onSubmit={onSubmit}>
        <label className="field">
          <span>Email</span>
          <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        </label>
        <label className="field">
          <span>Password</span>
          <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
        </label>
        {error ? <p className="form-error">{error}</p> : null}
        <button type="submit" className="btn btn-light" disabled={pending}>
          {pending ? "Signing in…" : "Sign in"}
        </button>
      </form>
      <p className="auth-switch">
        New to ORVIANE? <Link href="/account/register">Create an account</Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="wrap page-pad"><p className="muted">Opening sign in…</p></div>}>
      <LoginForm />
    </Suspense>
  );
}
