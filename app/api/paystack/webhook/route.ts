import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { sendPaymentConfirmationEmail } from "@/lib/resend";

export async function POST(req: NextRequest) {
  const body = await req.text();
  const signature = req.headers.get("x-paystack-signature");

  // Verify webhook signature
  const hash = crypto
    .createHmac("sha512", process.env.PAYSTACK_SECRET_KEY!)
    .update(body)
    .digest("hex");

  if (hash !== signature) {
    return NextResponse.json({ error: "Invalid signature." }, { status: 401 });
  }

  const event = JSON.parse(body);
  const supabase = await createClient();

  switch (event.event) {
    case "charge.success": {
      const { email, metadata } = event.data;

      // Record payment
      await supabase.from("payments").upsert({
        email,
        reference: event.data.reference,
      });

      // Update profile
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

        if (metadata?.type === "enrollment") {
          try {
            await sendPaymentConfirmationEmail(profile.email, profile.full_name);
          } catch {
            // non-fatal
          }
        }
      }
      break;
    }

    case "subscription.create": {
      const email = event.data.customer.email;
      const { data: profile } = await supabase
        .from("profiles")
        .select("id")
        .eq("email", email)
        .single();

      if (profile) {
        await supabase
          .from("profiles")
          .update({ subscription_status: "active" })
          .eq("id", profile.id);
      }
      break;
    }

    case "invoice.payment": {
      const email = event.data.customer.email;
      const nextPaymentDate = new Date();
      nextPaymentDate.setMonth(nextPaymentDate.getMonth() + 1);

      const { data: profile } = await supabase
        .from("profiles")
        .select("id")
        .eq("email", email)
        .single();

      if (profile) {
        await supabase
          .from("profiles")
          .update({
            subscription_status: "active",
            next_payment_date: nextPaymentDate.toISOString(),
          })
          .eq("id", profile.id);
      }
      break;
    }

    case "invoice.payment_failed":
    case "subscription.disable": {
      const email = event.data.customer.email;
      const { data: profile } = await supabase
        .from("profiles")
        .select("id")
        .eq("email", email)
        .single();

      if (profile) {
        await supabase
          .from("profiles")
          .update({ subscription_status: "expired" })
          .eq("id", profile.id);
      }
      break;
    }

    default:
      break;
  }

  return NextResponse.json({ received: true });
}
