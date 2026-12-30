import { NextRequest, NextResponse } from "next/server";
import { getCurrentUserContext, recordAuditLog } from "@/lib/auth/session";
import { hasPermission } from "@/lib/permissions/rbac";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const BUCKET_RULES = {
  "public-media": {
    maxBytes: 5 * 1024 * 1024,
    mimes: ["image/jpeg", "image/png", "image/webp", "image/avif"],
    permission: "gallery:write" as const,
  },
  "private-receipts": {
    maxBytes: 10 * 1024 * 1024,
    mimes: ["image/jpeg", "image/png", "image/webp", "application/pdf"],
    permission: "finance:write" as const,
  },
  "public-documents": {
    maxBytes: 15 * 1024 * 1024,
    mimes: ["application/pdf"],
    permission: "reports:export" as const,
  },
};

type BucketName = keyof typeof BUCKET_RULES;

export async function POST(req: NextRequest) {
  const ctx = await getCurrentUserContext();
  if (!ctx) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const formData = await req.formData();
  const bucket = String(formData.get("bucket") || "public-media") as BucketName;
  const folder = String(formData.get("folder") || "uploads").replace(/[^a-zA-Z0-9/_-]/g, "");
  const file = formData.get("file");

  if (!(bucket in BUCKET_RULES)) {
    return NextResponse.json({ error: "Invalid storage bucket." }, { status: 400 });
  }

  const rule = BUCKET_RULES[bucket];
  if (!hasPermission(ctx.roles, rule.permission)) {
    return NextResponse.json({ error: "Insufficient permissions for upload." }, { status: 403 });
  }

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided." }, { status: 400 });
  }

  if (!rule.mimes.includes(file.type)) {
    return NextResponse.json(
      { error: `Unsupported file type (${file.type}). Allowed: ${rule.mimes.join(", ")}` },
      { status: 400 }
    );
  }

  if (file.size > rule.maxBytes) {
    return NextResponse.json(
      { error: `File exceeds maximum size of ${Math.round(rule.maxBytes / (1024 * 1024))} MB.` },
      { status: 400 }
    );
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase not configured." }, { status: 503 });
  }

  const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
  const storagePath = `${folder}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error } = await supabase.storage.from(bucket).upload(storagePath, buffer, {
    contentType: file.type,
    upsert: false,
  });

  if (error) {
    return NextResponse.json({ error: `Upload failed: ${error.message}` }, { status: 500 });
  }

  await recordAuditLog({
    actor: ctx,
    action: "upload_file",
    entityType: bucket,
    entityId: storagePath,
    metadata: { mime: file.type, size: file.size },
  });

  if (bucket === "private-receipts") {
    return NextResponse.json({
      bucket,
      storagePath,
      publicUrl: null,
    });
  }

  const { data: pub } = supabase.storage.from(bucket).getPublicUrl(storagePath);
  return NextResponse.json({
    bucket,
    storagePath,
    publicUrl: pub.publicUrl,
  });
}

/**
 * Signed URL generator for authorized viewing of private expense receipts.
 */
export async function GET(req: NextRequest) {
  const ctx = await getCurrentUserContext();
  if (!ctx || !hasPermission(ctx.roles, "finance:read")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const path = searchParams.get("path");
  if (!path) {
    return NextResponse.json({ error: "Missing receipt path." }, { status: 400 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase not configured." }, { status: 503 });
  }

  const { data, error } = await supabase.storage
    .from("private-receipts")
    .createSignedUrl(path, 300);

  if (error || !data?.signedUrl) {
    return NextResponse.json({ error: "Could not generate signed receipt URL." }, { status: 404 });
  }

  return NextResponse.redirect(data.signedUrl);
}
