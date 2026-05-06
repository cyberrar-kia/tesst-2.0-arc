"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";

export default function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const supabase = createClient();
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: form.email,
      password: form.password,
    });
    if (authError || !authData.user) {
      setLoading(false);
      return setError("Invalid email or password.");
    }
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role, status")
      .eq("id", authData.user.id)
      .single();
    if (profileError || !profile) {
      setLoading(false);
      return setError("Could not load profile. Please try again.");
    }
    // CRITICAL: Rule 9 — use window.location.href NOT router.push()
    if (profile.role === "creator") window.location.href = "/creator";
    else if (profile.status === "approved") window.location.href = "/dashboard";
    else if (profile.status === "rejected") {
      setLoading(false);
      setError("Your application was not approved. Please contact support.");
    } else {
      window.location.href = "/pending";
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 relative"
      style={{ background: "#080810" }}
    >
      {/* Ambient */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 60% 40% at 50% 0%, rgba(124,110,240,0.08) 0%, transparent 60%)",
        }}
        aria-hidden="true"
      />

      <div className="relative w-full max-w-md">
        {/* Logo */}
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
            Welcome back
          </h1>
          <p className="text-sm mb-8" style={{ color: "#8B87A8" }}>
            Log in to access your course.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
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
              {loading ? "Logging in..." : "Log In"}
            </button>
          </form>

          <p className="text-center text-sm mt-6" style={{ color: "#4A4668" }}>
            Don&apos;t have an account?{" "}
            <Link href="/register" style={{ color: "#A598FF" }}>
              Register
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
