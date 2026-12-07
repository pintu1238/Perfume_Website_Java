"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "../../../lib/api";
import { persistAuth } from "../../../lib/auth";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const set = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const onSubmit = async (event) => {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      const data = await api("/api/auth/register", {
        method: "POST",
        body: form,
      });
      const session = persistAuth({ ...data, name: data?.user?.name || data?.name || form.name, email: data?.user?.email || data?.email || form.email });
      if (session.token) router.push("/account");
      else router.push("/account/login?created=1");
    } catch (err) {
      setError(err.message || "Could not create the account.");
      setPending(false);
    }
  };

  return (
    <div className="wrap page-pad auth-page">
      <p className="eyebrow">Account</p>
      <h1 className="display">Create an account</h1>
      <form className="form-stack auth-form" onSubmit={onSubmit}>
        <label className="field">
          <span>Name</span>
          <input required value={form.name} onChange={set("name")} autoComplete="name" />
        </label>
        <label className="field">
          <span>Email</span>
          <input required type="email" value={form.email} onChange={set("email")} autoComplete="email" />
        </label>
        <label className="field">
          <span>Password</span>
          <input required type="password" minLength={6} value={form.password} onChange={set("password")} autoComplete="new-password" />
        </label>
        {error ? <p className="form-error">{error}</p> : null}
        <button type="submit" className="btn btn-light" disabled={pending}>
          {pending ? "Creating…" : "Create account"}
        </button>
      </form>
      <p className="auth-switch">
        Already with ORVIANE? <Link href="/account/login">Sign in</Link>
      </p>
    </div>
  );
}
