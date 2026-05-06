import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { createClient } from "@supabase/supabase-js";
import { sendPaymentConfirmationEmail } from "@/lib/resend";

// ⚠️ CRITICAL — Rule 20: NEVER use createClient from @/lib/supabase/server here.
// Paystack webhooks have NO session cookies. Server client relies on cookies.
// With no cookies, ALL DB writes fail silently due to RLS. Payments never activate.
// ✅ Always use service role client from @supabase/supabase-js — bypasses RLS.
// ✅ Init INSIDE function — never at module level (Rule 4).
//
// ⚠️ CRITICAL — Rule 21: Payments table columns are:
// paystack_reference, amount, currency, status, verified_at, user_id
// There is NO "email" or "reference" column — upsert with those will throw DB errors.

export async function POST(req: NextRequest) {
  // Init service role client inside function (Rule 4 + Rule 20)
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  const body = await req.text();
  const signature = req.headers.get("x-paystack-signature");
  const hash = crypto
    .createHmac("sha512", process.env.PAYSTACK_SECRET_KEY!)
    .update(body)
    .digest("hex");
  if (hash !== signature)
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });

  const event = JSON.parse(body);

  // Any successful charge (enrollment or renewal)
  if (event.event === "charge.success") {
    const { reference, customer, metadata } = event.data;
    const email = customer.email;
    const source = metadata?.source;

    // Rule 21: use correct column names — paystack_reference NOT reference
    await supabase.from("payments").upsert({
      paystack_reference: reference,
      amount: event.data.amount,
      currency: event.data.currency,
      status: "success",
      verified_at: new Date().toISOString(),
    });

    const { data: profile } = await supabase
      .from("profiles")
      .select("id, full_name, status")
      .eq("email", email)
      .single();

    if (profile) {
      const updates: Record<string, unknown> = {
        status: "approved",
        paid: true,
        payment_ref: reference,
        subscription_status: "active",
      };
      if (source === "subscription_renewal") {
        const nextDate = new Date();
        nextDate.setDate(nextDate.getDate() + 30);
        updates.next_payment_date = nextDate.toISOString();
      }
      await supabase.from("profiles").update(updates).eq("id", profile.id);
      try {
        await sendPaymentConfirmationEmail(email, profile.full_name);
      } catch (e) {
        console.error(e);
      }
    }
  }

  // Subscription created
  if (event.event === "subscription.create") {
    const email = event.data.customer?.email;
    if (email)
      await supabase
        .from("profiles")
        .update({
          subscription_code: event.data.subscription_code,
          subscription_status: "active",
          next_payment_date: event.data.next_payment_date || null,
        })
        .eq("email", email);
  }

  // Monthly auto-renewal success
  if (event.event === "invoice.payment") {
    const email = event.data.customer?.email;
    if (email)
      await supabase
        .from("profiles")
        .update({
          status: "approved",
          subscription_status: "active",
          subscription_code: event.data.subscription_code || null,
          next_payment_date: event.data.subscription?.next_payment_date || null,
        })
        .eq("email", email);
  }

  // Payment failed or subscription cancelled — revoke access
  if (
    event.event === "subscription.disable" ||
    event.event === "invoice.payment_failed"
  ) {
    const email = event.data.customer?.email;
    if (email)
      await supabase
        .from("profiles")
        .update({ status: "pending", subscription_status: "expired" })
        .eq("email", email);
  }

  return NextResponse.json({ received: true });
}
