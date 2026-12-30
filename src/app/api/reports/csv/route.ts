import { NextRequest, NextResponse } from "next/server";
import { getCurrentUserContext, recordAuditLog } from "@/lib/auth/session";
import { hasPermission } from "@/lib/permissions/rbac";
import { createServerSupabaseClient } from "@/lib/supabase/server";

function csvCell(value: unknown): string {
  let str = value === null || value === undefined ? "" : String(value);
  // Prevent CSV formula injection in spreadsheet apps
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

export async function GET(req: NextRequest) {
  const ctx = await getCurrentUserContext();
  if (!ctx || !hasPermission(ctx.roles, "reports:export")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  const { searchParams } = new URL(req.url);
  const dataset = searchParams.get("dataset") || "ledger";

  let headers: string[] = [];
  let rows: unknown[][] = [];

  if (dataset === "donations") {
    const { data } = await supabase
      .from("donations")
      .select("id, donor_name, is_anonymous, amount_bdt, donation_date, donation_method, verification_status, visibility_preference, notes, created_at")
      .order("donation_date", { ascending: false });

    headers = [
      "ID",
      "Donor Name",
      "Anonymous",
      "Amount (BDT)",
      "Date",
      "Method",
      "Status",
      "Visibility",
      "Notes",
      "Created At",
    ];
    rows = (data ?? []).map((d) => [
      d.id,
      d.donor_name,
      d.is_anonymous,
      d.amount_bdt,
      d.donation_date,
      d.donation_method,
      d.verification_status,
      d.visibility_preference,
      d.notes,
      d.created_at,
    ]);
  } else if (dataset === "expenses") {
    const { data } = await supabase
      .from("expenses")
      .select("id, title, amount_bdt, expense_date, purpose, responsible_person, requires_two_person_approval, verification_status, notes, created_at")
      .order("expense_date", { ascending: false });

    headers = [
      "ID",
      "Title",
      "Amount (BDT)",
      "Date",
      "Purpose",
      "Responsible Person",
      "Two-Person Approval",
      "Status",
      "Notes",
      "Created At",
    ];
    rows = (data ?? []).map((e) => [
      e.id,
      e.title,
      e.amount_bdt,
      e.expense_date,
      e.purpose,
      e.responsible_person,
      e.requires_two_person_approval,
      e.verification_status,
      e.notes,
      e.created_at,
    ]);
  } else {
    const { data } = await supabase
      .from("financial_transactions")
      .select("transaction_code, transaction_type, direction, amount_bdt, transaction_date, project_id, original_transaction_id, description, status, is_published, created_at")
      .order("transaction_date", { ascending: false });

    headers = [
      "Transaction Code",
      "Type",
      "Direction",
      "Amount (BDT)",
      "Date",
      "Project ID",
      "Original Transaction ID",
      "Description",
      "Status",
      "Published",
      "Created At",
    ];
    rows = (data ?? []).map((t) => [
      t.transaction_code,
      t.transaction_type,
      t.direction,
      t.amount_bdt,
      t.transaction_date,
      t.project_id,
      t.original_transaction_id,
      t.description,
      t.status,
      t.is_published,
      t.created_at,
    ]);
  }

  await recordAuditLog({
    actor: ctx,
    action: "export_csv",
    entityType: dataset,
    metadata: { rowCount: rows.length },
  });

  const csvBody = [
    headers.map(csvCell).join(","),
    ...rows.map((r) => r.map(csvCell).join(",")),
  ].join("\r\n");

  return new NextResponse(csvBody, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="acc-community-${dataset}-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
