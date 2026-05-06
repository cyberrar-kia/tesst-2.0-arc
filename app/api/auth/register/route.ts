import { NextRequest, NextResponse } from "next/server";

// ⚠️ CRITICAL — DO NOT change this approach:
// The DB has a trigger (handle_new_user) that auto-creates the profile row.
// DO NOT manually insert into profiles — it causes a duplicate key error.
// DO NOT use supabase.auth.signUp() from server client — causes session conflicts.
// ✅ Use Supabase REST API directly with anon key. Trigger handles profile creation.

export async function POST(req: NextRequest) {
  const { full_name, email, password } = await req.json();
  if (!full_name || !email || !password)
    return NextResponse.json({ error: "All fields are required" }, { status: 400 });

  const res = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/signup`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    },
    body: JSON.stringify({ email, password, data: { full_name } }),
  });

  const data = await res.json();
  if (!res.ok || data.error)
    return NextResponse.json(
      { error: data.error?.message || "Registration failed" },
      { status: 400 }
    );

  return NextResponse.json({ success: true });
}
