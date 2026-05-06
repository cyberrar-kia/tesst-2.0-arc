"use client";
import { useState } from "react";
import Link from "next/link";

export default function RegisterPage() {
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
    confirm: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirm)
      return setError("Passwords do not match.");
    if (form.password.length < 6)
      return setError("Password must be at least 6 characters.");
    setLoading(true);
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        full_name: form.full_name,
        email: form.email,
        password: form.password,
      }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) return setError(data.error || "Registration failed.");
    setSuccess(true);
  };

  if (success) {
    return (
      <div
        className="min-h-screen flex items-center justify-center px-4"
        style={{ background: "#080810" }}
      >
        <div
          className="rounded-3xl p-12 max-w-md w-full text-center"
          style={{ background: "#0E0E1A", border: "1px solid #1A1A2E" }}
        >
          <div className="text-5xl mb-6">📬</div>
          <h2
            className="text-2xl font-black mb-3"
            style={{ fontFamily: "Syne, sans-serif", color: "#F0EEF8" }}
          >
            Application Received!
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: "#8B87A8" }}>
            Your account is under review. You&apos;ll receive an email once
            approved. This usually takes under 24 hours.
          </p>
          <Link
            href="/login"
            className="inline-block mt-8 text-sm"
            style={{ color: "#A598FF" }}
          >
            ← Back to login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 relative"
      style={{ background: "#080810" }}
    >
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 60% 40% at 50% 0%, rgba(124,110,240,0.08) 0%, transparent 60%)",
        }}
        aria-hidden="true"
      />

      <div className="relative w-full max-w-md">
        <div className="text-center mb-10">
          <Link
            href="/"
            className="font-black text-2xl tracking-tight"
            style={{ fontFamily: "Syne, sans-serif", color: "#F0EEF8" }}
          >
            JOSHUA<span style={{ color: "#7C6EF0" }}>-AI</span>
          </Link>
        </div>

        <div
          className="rounded-3xl p-10"
          style={{ background: "#0E0E1A", border: "1px solid #1A1A2E" }}
        >
          <h1
            className="text-2xl font-black mb-1"
            style={{ fontFamily: "Syne, sans-serif", color: "#F0EEF8" }}
          >
            Create your account
          </h1>
          <p className="text-sm mb-8" style={{ color: "#8B87A8" }}>
            Already paid? Use the same email from your payment.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text"
              placeholder="Full Name"
              required
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              className="input-base"
            />
            <input
              type="email"
              placeholder="Email Address"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="input-base"
            />
            <input
              type="password"
              placeholder="Password"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="input-base"
            />
            <input
              type="password"
              placeholder="Confirm Password"
              required
              value={form.confirm}
              onChange={(e) => setForm({ ...form, confirm: e.target.value })}
              className="input-base"
            />
            {error && (
              <p className="text-sm" style={{ color: "#f87171" }}>
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full"
              style={{ fontSize: "0.95rem", padding: "14px 24px" }}
            >
              {loading ? "Creating account..." : "Create Account"}
            </button>
          </form>

          <p className="text-center text-sm mt-6" style={{ color: "#4A4668" }}>
            Already have an account?{" "}
            <Link href="/login" style={{ color: "#A598FF" }}>
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
