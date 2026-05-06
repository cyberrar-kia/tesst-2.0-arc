import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

// ⚠️ CRITICAL — DO NOT use createClient from @/lib/supabase/server here.
// Approving updates a DIFFERENT user's profile row. Standard RLS blocks this.
// ✅ Must use service role client from @supabase/supabase-js to bypass RLS.
// ✅ Initialize inside function — never at module level (Rule 4).

export async function POST(req: NextRequest) {
  const { user_id, action } = await req.json();
  if (!user_id || !action)
    return NextResponse.json({ error: "Missing user_id or action" }, { status: 400 });
  if (!["approved", "rejected"].includes(action))
    return NextResponse.json({ error: "Invalid action" }, { status: 400 });

  const admin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  const { error } = await admin.from("profiles").update({ status: action }).eq("id", user_id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  try {
    const { data: profile } = await admin
      .from("profiles")
      .select("full_name, email")
      .eq("id", user_id)
      .single();
    if (profile) {
      const { sendApprovalEmail, sendRejectionEmail } = await import("@/lib/resend");
      if (action === "approved") await sendApprovalEmail(profile.email, profile.full_name);
      if (action === "rejected") await sendRejectionEmail(profile.email, profile.full_name);
    }
  } catch (err) {
    console.error("Email failed:", err);
  }

  return NextResponse.json({ success: true });
}
