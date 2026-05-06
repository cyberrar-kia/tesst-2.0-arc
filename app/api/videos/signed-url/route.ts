import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const path = searchParams.get("path");

  if (!path) {
    return NextResponse.json({ error: "Path required." }, { status: 400 });
  }

  const supabase = await createClient();

  // Verify user is authenticated and approved
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, status, subscription_status")
    .eq("id", user.id)
    .single();

  if (!profile) {
    return NextResponse.json({ error: "Profile not found." }, { status: 403 });
  }

  // Creators always have access
  if (profile.role !== "creator") {
    if (profile.status !== "approved") {
      return NextResponse.json({ error: "Not approved." }, { status: 403 });
    }
    if (profile.subscription_status === "expired") {
      return NextResponse.json({ error: "Subscription expired." }, { status: 403 });
    }
  }

  // Generate signed URL (1 hour expiry)
  const { data, error } = await supabase.storage
    .from("course-videos")
    .createSignedUrl(path, 3600);

  if (error || !data) {
    return NextResponse.json({ error: "Could not generate URL." }, { status: 500 });
  }

  return NextResponse.json({ url: data.signedUrl });
}
