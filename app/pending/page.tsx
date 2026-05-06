"use client";
import { createClient } from "@/lib/supabase/client";

export default function PendingPage() {
  const handleBack = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.href = "/login";
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{ background: "#080810" }}
    >
      <div
        className="rounded-3xl p-12 max-w-md w-full text-center"
        style={{ background: "#0E0E1A", border: "1px solid #1A1A2E" }}
      >
        <div className="text-5xl mb-6">⏳</div>
        <h2
          className="text-2xl font-black mb-3"
          style={{ fontFamily: "Syne, sans-serif", color: "#F0EEF8" }}
        >
          Account Under Review
        </h2>
        <p className="text-sm leading-relaxed mb-8" style={{ color: "#8B87A8" }}>
          Your account is being reviewed by our team. You&apos;ll receive an email
          once approved. This usually takes under 24 hours.
        </p>
        <button
          onClick={handleBack}
          className="text-sm transition-colors"
          style={{ color: "#A598FF" }}
        >
          ← Back to login
        </button>
      </div>
    </div>
  );
}
