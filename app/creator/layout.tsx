// CRITICAL: Must be "use client" — logout uses browser APIs (Rule 11)
"use client";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { usePathname } from "next/navigation";

function CreatorHeader() {
  const pathname = usePathname();

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.href = "/login";
  };

  const navLinks = [
    { href: "/creator", label: "Overview" },
    { href: "/creator/curriculum", label: "Course Builder" },
    { href: "/creator/students", label: "Students" },
  ];

  return (
    <header
      className="border-b px-6 py-5 flex items-center justify-between"
      style={{ borderColor: "#1A1A2E", background: "#080810" }}
    >
      <div className="flex items-center gap-8">
        <span
          className="font-black text-xl tracking-tight"
          style={{ fontFamily: "Syne, sans-serif" }}
        >
          JOSHUA<span style={{ color: "#7C6EF0" }}>-AI</span>
          <span
            className="ml-2 text-xs font-semibold px-2 py-0.5 rounded-full"
            style={{
              background: "rgba(124,110,240,0.1)",
              color: "#A598FF",
              border: "1px solid rgba(124,110,240,0.2)",
            }}
          >
            Creator
          </span>
        </span>

        <nav className="flex gap-1">
          {navLinks.map((link) => {
            const isActive =
              link.href === "/creator"
                ? pathname === "/creator"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm px-4 py-2 rounded-xl transition-colors"
                style={{
                  color: isActive ? "#F0EEF8" : "#8B87A8",
                  background: isActive ? "#1A1A2E" : "transparent",
                  fontWeight: isActive ? "500" : "400",
                }}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <button
        onClick={handleLogout}
        className="text-sm transition-colors"
        style={{ color: "#4A4668" }}
        onMouseEnter={(e) => (e.currentTarget.style.color = "#f87171")}
        onMouseLeave={(e) => (e.currentTarget.style.color = "#4A4668")}
      >
        Log out
      </button>
    </header>
  );
}

export default function CreatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: "#080810", color: "#F0EEF8" }}
    >
      <CreatorHeader />
      <main className="flex-1 p-8 max-w-6xl mx-auto w-full">{children}</main>
    </div>
  );
}
