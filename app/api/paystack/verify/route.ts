import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";
import { sendPaymentConfirmationEmail } from "@/lib/resend";

export async function POST(req: NextRequest) {
  const { reference } = await req.json();

  if (!reference) {
    return NextResponse.json({ error: "Reference required." }, { status: 400 });
  }

  // Verify with Paystack
  const res = await fetch(
    `https://api.paystack.co/transaction/verify/${reference}`,
    {
      headers: {
        Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
      },
    }
  );

  const data = await res.json();

  if (!data.status || data.data.status !== "success") {
    return NextResponse.json({ error: "Payment not successful." }, { status: 400 });
  }

  const email = data.data.customer.email;
  const type = data.data.metadata?.type || "enrollment";
  const supabase = await createClient();

  if (type === "renewal") {
    // Update subscription for logged-in user
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const nextPaymentDate = new Date();
      nextPaymentDate.setMonth(nextPaymentDate.getMonth() + 1);

      await supabase
        .from("profiles")
        .update({
          subscription_status: "active",
          next_payment_date: nextPaymentDate.toISOString(),
        })
        .eq("id", user.id);
    }
  } else {
    // Enrollment: mark payment record
    await supabase.from("payments").upsert({ email, reference });

    // Update profile if exists
    const { data: profile } = await supabase
      .from("profiles")
      .select("id, full_name, email")
      .eq("email", email)
      .single();

    if (profile) {
      const nextPaymentDate = new Date();
      nextPaymentDate.setMonth(nextPaymentDate.getMonth() + 1);

      await supabase
        .from("profiles")
        .update({
          paid: true,
          subscription_status: "active",
          next_payment_date: nextPaymentDate.toISOString(),
        })
        .eq("id", profile.id);

      try {
        await sendPaymentConfirmationEmail(profile.email, profile.full_name);
      } catch {
        // non-fatal
      }
    }
  }

  return NextResponse.json({ success: true });
}
