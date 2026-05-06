"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";

type Student = {
  id: string;
  full_name: string;
  email: string;
  status: string;
  paid: boolean;
  created_at: string;
};

export default function CreatorOverviewPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const supabase = createClient();
    const { data } = await supabase
      .from("profiles")
      .select("id, full_name, email, status, paid, created_at, role")
      .neq("role", "creator")
      .order("created_at", { ascending: false });
    setStudents(data || []);
    setLoading(false);
  }

  const stats = {
    total: students.length,
    pending: students.filter((s) => s.status === "pending").length,
    approved: students.filter((s) => s.status === "approved").length,
    paid: students.filter((s) => s.paid).length,
  };

  const statCards = [
    { label: "Total Students", value: stats.total, color: "#A598FF", icon: "👥" },
    { label: "Pending Approval", value: stats.pending, color: "#F59E0B", icon: "⏳" },
    { label: "Active Students", value: stats.approved, color: "#34D399", icon: "✅" },
    { label: "Paid Enrollments", value: stats.paid, color: "#38BDF8", icon: "💳" },
  ];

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
    <div>
      <h1
        className="text-3xl font-black mb-2"
        style={{ fontFamily: "Syne, sans-serif", color: "#F0EEF8" }}
      >
        Overview
      </h1>
      <p className="text-sm mb-12" style={{ color: "#8B87A8" }}>
        Your platform at a glance.
      </p>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-14">
        {statCards.map((card) => (
          <div
            key={card.label}
            className="rounded-2xl p-6"
            style={{ background: "#0E0E1A", border: "1px solid #1A1A2E" }}
          >
            <span className="text-2xl mb-4 block">{card.icon}</span>
            <p className="text-xs mb-3" style={{ color: "#8B87A8" }}>
              {card.label}
            </p>
            <p
              className="text-5xl font-black"
              style={{ fontFamily: "Syne, sans-serif", color: card.color }}
            >
              {card.value}
            </p>
          </div>
        ))}
      </div>

      {/* Recent registrations */}
      <div>
        <div className="flex items-center justify-between mb-5">
          <h2
            className="text-xl font-black"
            style={{ fontFamily: "Syne, sans-serif", color: "#F0EEF8" }}
          >
            Recent Registrations
          </h2>
          <Link
            href="/creator/students"
            className="text-sm transition-colors"
            style={{ color: "#A598FF" }}
          >
            View all →
          </Link>
        </div>

        <div
          className="rounded-2xl overflow-hidden"
          style={{ background: "#0E0E1A", border: "1px solid #1A1A2E" }}
        >
          {students.length === 0 ? (
            <p
              className="p-10 text-center text-sm"
              style={{ color: "#4A4668" }}
            >
              No students registered yet.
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
                    <th className="text-left px-6 py-4 font-semibold">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {students.slice(0, 6).map((s) => (
                    <tr
                      key={s.id}
                      className="border-b transition-colors"
                      style={{ borderColor: "rgba(26,26,46,0.5)" }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = "rgba(26,26,46,0.4)";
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
                      <td className="px-6 py-4" style={{ color: "#8B87A8" }}>
                        {s.email}
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={s.status} />
                      </td>
                      <td className="px-6 py-4" style={{ color: "#8B87A8" }}>
                        {new Date(s.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, { bg: string; color: string; border: string }> = {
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
