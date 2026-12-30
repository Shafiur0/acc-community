import { NextRequest, NextResponse } from "next/server";
import { volunteerApplicationSchema } from "@/lib/validation/schemas";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { checkRateLimit } from "@/lib/utils/rate-limit";

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";

  const rate = checkRateLimit(`volunteer:${ip}`, 5, 15 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many submissions. Please wait a few minutes before trying again." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = volunteerApplicationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || "Please check all required fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  // Honeypot triggered -> silently return 200 without storing spam
  if (parsed.data.website_hp && parsed.data.website_hp.length > 0) {
    return NextResponse.json({ success: true });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      {
        error:
          "Database connection is not configured yet. Please configure Supabase environment variables to accept volunteer applications.",
      },
      { status: 503 }
    );
  }

  const { error } = await supabase.from("volunteer_applications").insert({
    full_name: parsed.data.full_name,
    email: parsed.data.email,
    phone: parsed.data.phone,
    institution: parsed.data.institution,
    department: parsed.data.department,
    skills: parsed.data.skills,
    motivation: parsed.data.motivation,
    availability: parsed.data.availability,
    consent_accepted: true,
    status: "pending",
  });

  if (error) {
    return NextResponse.json(
      { error: "Could not save your application right now. Please try again later." },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true }, { status: 201 });
}
