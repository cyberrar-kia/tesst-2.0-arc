import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user)
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

  const { data: profile } = await supabase
    .from("profiles")
    .select("email")
    .eq("id", user.id)
    .single();

  if (!profile?.email)
    return NextResponse.json({ error: "Profile not found." }, { status: 404 });

  const res = await fetch("https://api.paystack.co/transaction/initialize", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: profile.email,
      amount: 500000, // ₦5,000 in kobo
      currency: "NGN",
      callback_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard`,
      metadata: {
        type: "renewal",
        user_id: user.id,
      },
    }),
  });

  const data = await res.json();

  if (!data.status) {
    return NextResponse.json(
      { error: data.message || "Renewal initialization failed." },
      { status: 400 }
    );
  }

  return NextResponse.json({
    authorization_url: data.data.authorization_url,
  });
}
