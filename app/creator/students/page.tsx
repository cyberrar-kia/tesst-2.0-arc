"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Student = {
  id: string;
  full_name: string;
  email: string;
  status: string;
  paid: boolean;
  subscription_status: string | null;
  next_payment_date: string | null;
  created_at: string;
};

const TABS = ["All", "Pending", "Approved", "Rejected"] as const;
type Tab = (typeof TABS)[number];

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [tab, setTab] = useState<Tab>("All");
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    loadStudents();
  }, []);

  async function loadStudents() {
    const supabase = createClient();
    const { data } = await supabase
      .from("profiles")
      .select("*")
      .neq("role", "creator")
      .order("created_at", { ascending: false });
    setStudents(data || []);
    setLoading(false);
  }

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }

  async function handleAction(userId: string, action: "approved" | "rejected") {
    setActionLoading(userId + action);
    const res = await fetch("/api/auth/approve", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: userId, action }),
    });
    if (res.ok) {
      setStudents((prev) =>
        prev.map((s) => (s.id === userId ? { ...s, status: action } : s))
      );
      showToast(
        action === "approved" ? "Student approved ✓" : "Student rejected"
      );
    } else {
      showToast("Action failed. Please try again.");
    }
    setActionLoading(null);
  }

  const filtered =
    tab === "All"
      ? students
      : students.filter((s) => s.status === tab.toLowerCase());

  const tabCount = (t: Tab) =>
    t === "All"
      ? students.length
      : students.filter((s) => s.status === t.toLowerCase()).length;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div
          className="w-6 h-6 border-2 border-t-transparent rounded-full animate-spin"
          style={{ borderColor: "#7C6EF0", borderTopColor: "transparent" }}
        />
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Toast */}
      {toast && (
        <div
          className="fixed top-6 right-6 px-5 py-3 rounded-xl shadow-2xl z-50 text-sm font-medium"
          style={{
            background: "#0E0E1A",
            border: "1px solid rgba(124,110,240,0.3)",
            color: "#A598FF",
          }}
        >
          {toast}
        </div>
      )}

      <h1
        className="text-3xl font-black mb-2"
        style={{ fontFamily: "Syne, sans-serif", color: "#F0EEF8" }}
      >
        Students
      </h1>
      <p className="text-sm mb-8" style={{ color: "#8B87A8" }}>
        Manage enrollments and approvals.
      </p>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {TABS.map((t) => {
          const isActive = tab === t;
          return (
            <button
              key={t}
              onClick={() => setTab(t)}
              className="px-4 py-2 rounded-xl text-sm font-medium transition-all"
              style={{
                background: isActive ? "#7C6EF0" : "#0E0E1A",
                color: isActive ? "white" : "#8B87A8",
                border: `1px solid ${isActive ? "#7C6EF0" : "#1A1A2E"}`,
              }}
            >
              {t}{" "}
              <span style={{ opacity: 0.7 }}>({tabCount(t)})</span>
            </button>
          );
        })}
      </div>

      {/* Table */}
      <div
        className="rounded-2xl overflow-hidden"
        style={{ background: "#0E0E1A", border: "1px solid #1A1A2E" }}
      >
        {filtered.length === 0 ? (
          <p
            className="p-12 text-center text-sm"
            style={{ color: "#4A4668" }}
          >
            No students in this category.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr
                  className="border-b text-xs uppercase tracking-wide"
                  style={{ borderColor: "#1A1A2E", color: "#4A4668" }}
                >
                  <th className="text-left px-6 py-4 font-semibold">Name</th>
                  <th className="text-left px-6 py-4 font-semibold">Email</th>
                  <th className="text-left px-6 py-4 font-semibold">Status</th>
                  <th className="text-left px-6 py-4 font-semibold">Paid</th>
                  <th className="text-left px-6 py-4 font-semibold">Joined</th>
                  <th className="text-left px-6 py-4 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s) => (
                  <tr
                    key={s.id}
                    className="border-b transition-colors"
                    style={{ borderColor: "rgba(26,26,46,0.5)" }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background =
                        "rgba(26,26,46,0.4)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = "transparent";
                    }}
                  >
                    <td
                      className="px-6 py-4 font-medium"
                      style={{ color: "#F0EEF8" }}
                    >
                      {s.full_name}
                    </td>
                    <td
                      className="px-6 py-4"
                      style={{ color: "#8B87A8" }}
                    >
                      {s.email}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={s.status} />
                    </td>
                    <td className="px-6 py-4">
                      {s.paid ? (
                        <span
                          className="text-xs font-semibold"
                          style={{ color: "#34D399" }}
                        >
                          ✓ Paid
                        </span>
                      ) : (
                        <span style={{ color: "#4A4668" }}>—</span>
                      )}
                    </td>
                    <td
                      className="px-6 py-4"
                      style={{ color: "#8B87A8" }}
                    >
                      {new Date(s.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        {s.status !== "approved" && (
                          <button
                            onClick={() =>
                              handleAction(s.id, "approved")
                            }
                            disabled={!!actionLoading}
                            className="text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50 border"
                            style={{
                              background: "rgba(52,211,153,0.08)",
                              color: "#34D399",
                              borderColor: "rgba(52,211,153,0.2)",
                            }}
                          >
                            {actionLoading === s.id + "approved"
                              ? "..."
                              : "Approve"}
                          </button>
                        )}
                        {s.status !== "rejected" && (
                          <button
                            onClick={() =>
                              handleAction(s.id, "rejected")
                            }
                            disabled={!!actionLoading}
                            className="text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50 border"
                            style={{
                              background: "rgba(239,68,68,0.08)",
                              color: "#f87171",
                              borderColor: "rgba(239,68,68,0.2)",
                            }}
                          >
                            {actionLoading === s.id + "rejected"
                              ? "..."
                              : "Reject"}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, { bg: string; color: string; border: string }> =
    {
      pending: {
        bg: "rgba(245,158,11,0.08)",
        color: "#F59E0B",
        border: "rgba(245,158,11,0.2)",
      },
      approved: {
        bg: "rgba(52,211,153,0.08)",
        color: "#34D399",
        border: "rgba(52,211,153,0.2)",
      },
      rejected: {
        bg: "rgba(239,68,68,0.08)",
        color: "#f87171",
        border: "rgba(239,68,68,0.2)",
      },
    };
  const s = styles[status] || {
    bg: "#1A1A2E",
    color: "#8B87A8",
    border: "#1A1A2E",
  };
  return (
    <span
      className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border"
      style={{ background: s.bg, color: s.color, borderColor: s.border }}
    >
      {status}
    </span>
  );
}
