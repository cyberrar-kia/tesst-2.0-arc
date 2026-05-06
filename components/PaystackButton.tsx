"use client";
import { useState } from "react";

export default function PaystackButton() {
  const [loading, setLoading] = useState(false);
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  const handlePayment = async () => {
    if (!email || !email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    setLoading(true);
    setError("");
    const res = await fetch("/api/paystack/initialize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    setLoading(false);
    if (data.authorization_url) {
      window.location.href = data.authorization_url;
    } else {
      setError("Payment initialization failed. Please try again.");
    }
  };

  if (!showEmailForm) {
    return (
      <button
        onClick={() => setShowEmailForm(true)}
        className="font-semibold px-10 py-4 rounded-2xl text-base transition-all w-full max-w-xs mx-auto block"
        style={{
          background: "#7C6EF0",
          color: "white",
          boxShadow: "0 0 24px rgba(124,110,240,0.3)",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = "#6355D8";
          e.currentTarget.style.boxShadow = "0 0 32px rgba(124,110,240,0.45)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = "#7C6EF0";
          e.currentTarget.style.boxShadow = "0 0 24px rgba(124,110,240,0.3)";
        }}
      >
        Enroll Now — ₦40,000
      </button>
    );
  }

  return (
    <div className="w-full max-w-sm mx-auto space-y-3">
      <input
        type="email"
        placeholder="Enter your email address"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && handlePayment()}
        autoFocus
        className="w-full rounded-xl px-4 py-3 text-center text-sm focus:outline-none transition-colors"
        style={{
          background: "rgba(14,14,26,0.9)",
          border: "1px solid #1A1A2E",
          color: "#F0EEF8",
        }}
        onFocus={(e) => (e.target.style.borderColor = "#7C6EF0")}
        onBlur={(e) => (e.target.style.borderColor = "#1A1A2E")}
      />
      {error && (
        <p className="text-xs text-center" style={{ color: "#f87171" }}>
          {error}
        </p>
      )}
      <button
        onClick={handlePayment}
        disabled={loading}
        className="w-full font-semibold px-8 py-4 rounded-2xl text-base transition-all disabled:opacity-50"
        style={{ background: "#7C6EF0", color: "white" }}
      >
        {loading ? "Redirecting to payment..." : "Pay ₦40,000 →"}
      </button>
      <button
        onClick={() => setShowEmailForm(false)}
        className="w-full text-xs py-2 transition-colors"
        style={{ color: "#4A4668" }}
        onMouseEnter={(e) => (e.currentTarget.style.color = "#8B87A8")}
        onMouseLeave={(e) => (e.currentTarget.style.color = "#4A4668")}
      >
        ← Back
      </button>
    </div>
  );
}
