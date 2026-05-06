import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";
import { sendApprovalEmail, sendRejectionEmail } from "@/lib/resend";

export async function POST(req: NextRequest) {
  const { user_id, action } = await req.json();

  if (!user_id || !["approved", "rejected"].includes(action)) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const supabase = await createClient();

  // Verify caller is creator
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

  const { data: callerProfile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (callerProfile?.role !== "creator") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  // Update student status
  const { error } = await supabase
    .from("profiles")
    .update({ status: action })
    .eq("id", user_id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Send email notification
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, email")
    .eq("id", user_id)
    .single();

  if (profile) {
    try {
      if (action === "approved") {
        await sendApprovalEmail(profile.email, profile.full_name);
      } else {
        await sendRejectionEmail(profile.email, profile.full_name);
      }
    } catch {
      // non-fatal
    }
  }

  return NextResponse.json({ success: true });
}
