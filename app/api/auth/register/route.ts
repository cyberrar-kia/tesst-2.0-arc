import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";
import { sendNewStudentNotification } from "@/lib/resend";

export async function POST(req: NextRequest) {
  const { full_name, email, password } = await req.json();

  if (!full_name || !email || !password) {
    return NextResponse.json(
      { error: "All fields are required." },
      { status: 400 }
    );
  }

  const supabase = await createClient();

  const { data: authData, error: signUpError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      // email confirmation must be OFF in Supabase dashboard
      data: { full_name },
    },
  });

  if (signUpError || !authData.user) {
    return NextResponse.json(
      { error: signUpError?.message || "Registration failed." },
      { status: 400 }
    );
  }

  // Check if payment exists for this email
  const { data: payment } = await supabase
    .from("payments")
    .select("id")
    .eq("email", email)
    .single();

  const paid = !!payment;

  // Insert profile
  const { error: profileError } = await supabase.from("profiles").insert({
    id: authData.user.id,
    full_name,
    email,
    role: "student",
    status: "pending",
    paid,
    subscription_status: paid ? "active" : null,
  });

  if (profileError) {
    return NextResponse.json({ error: profileError.message }, { status: 500 });
  }

  // Notify creator
  try {
    await sendNewStudentNotification(full_name, email);
  } catch {
    // non-fatal
  }

  return NextResponse.json({ success: true });
}
