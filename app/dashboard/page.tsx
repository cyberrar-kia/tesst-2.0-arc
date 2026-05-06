"use client";
import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";

type Profile = {
  full_name: string;
  subscription_status: string | null;
  next_payment_date: string | null;
};

type Course = {
  id: string;
  title: string;
  description: string | null;
  thumbnail_url: string | null;
};

function DashboardContent() {
  const searchParams = useSearchParams();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [course, setCourse] = useState<Course | null>(null);
  const [coverUrl, setCoverUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [renewLoading, setRenewLoading] = useState(false);

  useEffect(() => {
    const reference = searchParams.get("reference");
    if (reference) {
      handleVerify(reference);
    } else {
      loadData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleVerify(reference: string) {
    setVerifying(true);
    try {
      await fetch("/api/paystack/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reference }),
      });
    } catch {
      // continue — webhook will catch it
    }
    window.history.replaceState({}, "", "/dashboard");
    await loadData();
    setVerifying(false);
  }

  async function loadData() {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      window.location.href = "/login";
      return;
    }

    const { data: profileData } = await supabase
      .from("profiles")
      .select("full_name, subscription_status, next_payment_date")
      .eq("id", user.id)
      .single();
    setProfile(profileData);

    const { data: courseData } = await supabase
      .from("course_settings")
      .select("*")
      .single();
    setCourse(courseData);

    // Rule 16: thumbnail_url is storage PATH — generate signed URL
    if (courseData?.thumbnail_url) {
      const { data: signed } = await supabase.storage
        .from("course-covers")
        .createSignedUrl(courseData.thumbnail_url, 3600);
      if (signed) setCoverUrl(signed.signedUrl);
    }

    setLoading(false);
  }

  async function handleRenew() {
    setRenewLoading(true);
    const res = await fetch("/api/paystack/renew", { method: "POST" });
    const data = await res.json();
    setRenewLoading(false);
    if (data.authorization_url) window.location.href = data.authorization_url;
  }

  if (loading || verifying) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: "#080810" }}
      >
        <div className="text-center">
          <div
            className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin mx-auto mb-4"
            style={{ borderColor: "#7C6EF0", borderTopColor: "transparent" }}
          />
          <p className="text-sm" style={{ color: "#8B87A8" }}>
            {verifying ? "Verifying payment..." : "Loading..."}
          </p>
        </div>
      </div>
    );
  }

  const isExpired = profile?.subscription_status === "expired";
  const nextPayment = profile?.next_payment_date
    ? new Date(profile.next_payment_date).toLocaleDateString("en-NG", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : null;

  return (
    <div
      className="min-h-screen relative"
      style={{ background: "#080810", color: "#F0EEF8" }}
    >
      {/* Header */}
      <header
        className="border-b px-6 py-5 flex items-center justify-between"
        style={{ borderColor: "#1A1A2E" }}
      >
        <span
          className="font-black text-xl tracking-tight"
          style={{ fontFamily: "Syne, sans-serif" }}
        >
          JOSHUA<span style={{ color: "#7C6EF0" }}>-AI</span>
        </span>
        <div className="flex items-center gap-5">
          <span className="text-sm" style={{ color: "#8B87A8" }}>
            Hi, {profile?.full_name}
          </span>
          <a
            href="/auth/signout"
            className="text-xs transition-colors"
            style={{ color: "#4A4668" }}
          >
            Log out
          </a>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-14">
        {/* Expired banner */}
        {isExpired && (
          <div
            className="rounded-2xl p-5 mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            style={{
              background: "rgba(239,68,68,0.07)",
              border: "1px solid rgba(239,68,68,0.2)",
            }}
          >
            <div>
              <p className="font-semibold" style={{ color: "#f87171" }}>
                Subscription Expired
              </p>
              <p className="text-sm mt-1" style={{ color: "#8B87A8" }}>
                Renew to regain full access to all course content.
              </p>
            </div>
            <button
              onClick={handleRenew}
              disabled={renewLoading}
              className="font-semibold text-sm px-6 py-3 rounded-xl transition-all shrink-0 disabled:opacity-50"
              style={{ background: "#7C6EF0", color: "white" }}
            >
              {renewLoading ? "Redirecting..." : "Renew — ₦5,000"}
            </button>
          </div>
        )}

        <h1
          className="text-3xl font-black mb-2"
          style={{ fontFamily: "Syne, sans-serif" }}
        >
          My Learning
        </h1>
        <p className="text-sm mb-10" style={{ color: "#8B87A8" }}>
          Your enrolled course.
        </p>

        {/* Course Card */}
        <Link
          href={isExpired ? "#" : "/dashboard/course"}
          className={`block rounded-3xl overflow-hidden transition-all group ${
            isExpired ? "opacity-50 pointer-events-none" : "cursor-pointer"
          }`}
          style={{
            background: "#0E0E1A",
            border: isExpired ? "1px solid #1A1A2E" : "1px solid #1A1A2E",
          }}
          onMouseEnter={(e) => {
            if (!isExpired)
              e.currentTarget.style.borderColor = "rgba(124,110,240,0.4)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = "#1A1A2E";
          }}
        >
          {/* Cover */}
          <div
            className="relative"
            style={{ aspectRatio: "16/6", overflow: "hidden" }}
          >
            {coverUrl ? (
              <img
                src={coverUrl}
                alt={course?.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div
                className="w-full h-full flex items-center justify-center"
                style={{
                  background:
                    "linear-gradient(135deg, rgba(124,110,240,0.1) 0%, rgba(91,138,240,0.05) 100%)",
                }}
              >
                <span className="text-7xl">🎓</span>
              </div>
            )}
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(to top, rgba(14,14,26,0.7) 0%, transparent 60%)",
              }}
            />
            <div className="absolute bottom-4 left-6">
              <span
                className="text-xs font-bold px-3 py-1 rounded-full"
                style={{ background: "#7C6EF0", color: "white" }}
              >
                Course
              </span>
            </div>
          </div>

          {/* Info */}
          <div className="p-8 flex items-center justify-between">
            <div>
              <h2
                className="text-2xl font-black mb-2"
                style={{ fontFamily: "Syne, sans-serif", color: "#F0EEF8" }}
              >
                {course?.title || "My Course"}
              </h2>
              <p className="text-sm" style={{ color: "#8B87A8" }}>
                {course?.description || "Click to continue learning"}
              </p>
            </div>
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center text-xl transition-all shrink-0 ml-4"
              style={{
                background: "rgba(124,110,240,0.1)",
                color: "#7C6EF0",
              }}
            >
              →
            </div>
          </div>
        </Link>

        {nextPayment && !isExpired && (
          <p className="text-xs text-center mt-6" style={{ color: "#4A4668" }}>
            Next renewal: {nextPayment}
          </p>
        )}
      </main>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div
          className="min-h-screen flex items-center justify-center"
          style={{ background: "#080810" }}
        >
          <div
            className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin"
            style={{ borderColor: "#7C6EF0", borderTopColor: "transparent" }}
          />
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
