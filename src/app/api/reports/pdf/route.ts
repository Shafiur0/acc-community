import { NextRequest, NextResponse } from "next/server";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  computeFinancialSummary,
  computeProjectBreakdown,
} from "@/lib/finance/calculations";
import type { FinancialTransaction, Project } from "@/types/database";

function asciiSafe(text: string): string {
  // pdf-lib StandardFonts (Helvetica) use WinAnsi encoding; replace unsupported glyphs safely
  return text.replace(/৳/g, "BDT ").replace(/[^\x20-\x7E]/g, " ");
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const reportType = searchParams.get("type") || "annual";
  const period = searchParams.get("period") || String(new Date().getFullYear());
  const projectId = searchParams.get("projectId");

  const supabase = await createServerSupabaseClient();
  let transactions: FinancialTransaction[] = [];
  let projects: Pick<Project, "id" | "title_en" | "budget_bdt" | "category">[] = [];

  if (supabase) {
    const [txRes, projRes] = await Promise.all([
      supabase
        .from("public_ledger_entries")
        .select("*")
        .order("transaction_date", { ascending: true }),
      supabase
        .from("projects")
        .select("id, title_en, budget_bdt, category")
        .eq("is_published", true),
    ]);
    transactions = (txRes.data ?? []) as FinancialTransaction[];
    projects = (projRes.data ?? []) as Pick<
      Project,
      "id" | "title_en" | "budget_bdt" | "category"
    >[];
  }

  // Filter transactions by report type and compute opening balance
  let openingTransactions: FinancialTransaction[] = [];
  let periodTransactions: FinancialTransaction[] = transactions;
  let reportHeading = "Annual Financial Report";

  if (reportType === "monthly" && /^\d{4}-\d{2}$/.test(period)) {
    reportHeading = `Monthly Financial Report (${period})`;
    openingTransactions = transactions.filter((t) => t.transaction_date.slice(0, 7) < period);
    periodTransactions = transactions.filter((t) => t.transaction_date.slice(0, 7) === period);
  } else if (reportType === "ramadan") {
    reportHeading = `Ramadan Campaign Financial Report (${period})`;
    const ramadanIds = new Set(
      projects
        .filter((p) => p.category === "ramadan_food_distribution")
        .map((p) => p.id)
    );
    periodTransactions = transactions.filter(
      (t) =>
        (t.project_id && ramadanIds.has(t.project_id)) &&
        t.transaction_date.startsWith(period.slice(0, 4))
    );
  } else if (reportType === "project" && projectId) {
    const proj = projects.find((p) => p.id === projectId);
    reportHeading = `Project Financial Report: ${proj ? proj.title_en : projectId}`;
    periodTransactions = transactions.filter((t) => t.project_id === projectId);
  } else if (reportType === "annual" && /^\d{4}$/.test(period)) {
    reportHeading = `Annual Financial Report (${period})`;
    openingTransactions = transactions.filter((t) => t.transaction_date.slice(0, 4) < period);
    periodTransactions = transactions.filter((t) => t.transaction_date.slice(0, 4) === period);
  } else {
    reportHeading = "ACC Community Financial Summary Report";
  }

  const openingSummary = computeFinancialSummary(openingTransactions, 0);
  const periodSummary = computeFinancialSummary(periodTransactions, 0);
  const closingBalance = Math.round(
    (openingSummary.availableBalanceBdt + periodSummary.availableBalanceBdt) * 100
  ) / 100;
  const projectBreakdown = computeProjectBreakdown(periodTransactions, projects);

  // Build PDF using pdf-lib
  const pdfDoc = await PDFDocument.create();
  let page = pdfDoc.addPage([595.28, 841.89]); // A4
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const forest = rgb(18 / 255, 59 / 255, 42 / 255);
  const primary = rgb(31 / 255, 107 / 255, 69 / 255);
  const charcoal = rgb(32 / 255, 42 / 255, 36 / 255);
  const muted = rgb(107 / 255, 119 / 255, 110 / 255);
  const border = rgb(230 / 255, 234 / 255, 229 / 255);

  const margin = 48;
  let y = 790;

  const ensureSpace = (needed: number) => {
    if (y - needed < 60) {
      page = pdfDoc.addPage([595.28, 841.89]);
      y = 790;
    }
  };

  // Header Banner
  page.drawRectangle({ x: 0, y: 745, width: 595.28, height: 97, color: forest });
  page.drawText("ACC COMMUNITY", {
    x: margin,
    y: 805,
    size: 16,
    font: fontBold,
    color: rgb(1, 1, 1),
  });
  page.drawText(asciiSafe(reportHeading), {
    x: margin,
    y: 782,
    size: 12,
    font: fontRegular,
    color: rgb(220 / 255, 239 / 255, 228 / 255),
  });
  const generatedAt = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dhaka",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date());
  page.drawText(
    `Generated: ${generatedAt} (Asia/Dhaka) | Currency: BDT | Append-Only Verified Ledger`,
    {
      x: margin,
      y: 760,
      size: 8.5,
      font: fontRegular,
      color: rgb(214 / 255, 179 / 255, 106 / 255),
    }
  );

  y = 718;

  // Financial Summary Box
  page.drawText("1. Executive Financial Summary", {
    x: margin,
    y,
    size: 12,
    font: fontBold,
    color: forest,
  });
  y -= 20;

  const summaryRows = [
    ["Reporting Period", period],
    ["Opening Balance", `BDT ${openingSummary.availableBalanceBdt.toLocaleString("en-BD")}`],
    ["Total Verified Donations", `BDT ${periodSummary.totalDonationsBdt.toLocaleString("en-BD")}`],
    ["Total Verified Expenses", `BDT ${periodSummary.totalExpensesBdt.toLocaleString("en-BD")}`],
    ["Closing Balance", `BDT ${closingBalance.toLocaleString("en-BD")}`],
    ["Published Ledger Entries", String(periodTransactions.length)],
  ];

  for (const [label, value] of summaryRows) {
    page.drawText(label, { x: margin, y, size: 10, font: fontRegular, color: muted });
    page.drawText(asciiSafe(value), { x: 260, y, size: 10, font: fontBold, color: charcoal });
    y -= 16;
  }

  y -= 12;
  page.drawLine({ start: { x: margin, y }, end: { x: 547, y }, thickness: 1, color: border });
  y -= 22;

  // Project Breakdown
  ensureSpace(80);
  page.drawText("2. Project-Wise Financial Breakdown", {
    x: margin,
    y,
    size: 12,
    font: fontBold,
    color: forest,
  });
  y -= 18;

  if (projectBreakdown.length === 0) {
    page.drawText("No verified project financial entries recorded for this period.", {
      x: margin,
      y,
      size: 9.5,
      font: fontRegular,
      color: muted,
    });
    y -= 20;
  } else {
    page.drawText("Project", { x: margin, y, size: 9, font: fontBold, color: primary });
    page.drawText("Donations (BDT)", { x: 310, y, size: 9, font: fontBold, color: primary });
    page.drawText("Expenses (BDT)", { x: 430, y, size: 9, font: fontBold, color: primary });
    y -= 14;
    for (const row of projectBreakdown) {
      ensureSpace(20);
      page.drawText(asciiSafe(row.projectTitle).slice(0, 40), {
        x: margin,
        y,
        size: 9,
        font: fontRegular,
        color: charcoal,
      });
      page.drawText(row.donationsBdt.toLocaleString("en-BD"), {
        x: 310,
        y,
        size: 9,
        font: fontRegular,
        color: charcoal,
      });
      page.drawText(row.expensesBdt.toLocaleString("en-BD"), {
        x: 430,
        y,
        size: 9,
        font: fontRegular,
        color: charcoal,
      });
      y -= 15;
    }
  }

  y -= 14;
  ensureSpace(80);
  page.drawText("3. Published Transaction Summary", {
    x: margin,
    y,
    size: 12,
    font: fontBold,
    color: forest,
  });
  y -= 18;

  if (periodTransactions.length === 0) {
    page.drawText("No verified public ledger transactions recorded for this period.", {
      x: margin,
      y,
      size: 9.5,
      font: fontRegular,
      color: muted,
    });
    y -= 20;
  } else {
    for (const tx of periodTransactions.slice(0, 60)) {
      ensureSpace(18);
      const sign = tx.direction === "credit" ? "+" : "-";
      const line = `${tx.transaction_date} | ${tx.transaction_code} | ${tx.transaction_type.toUpperCase()} | ${sign}BDT ${Number(tx.amount_bdt).toLocaleString("en-BD")} | ${tx.description}`;
      page.drawText(asciiSafe(line).slice(0, 95), {
        x: margin,
        y,
        size: 8.5,
        font: fontRegular,
        color: charcoal,
      });
      y -= 14;
    }
  }

  // Sign-off Block
  y -= 24;
  ensureSpace(70);
  page.drawLine({ start: { x: margin, y }, end: { x: 547, y }, thickness: 1, color: border });
  y -= 22;
  page.drawText("Prepared by: Treasurer, ACC Community", {
    x: margin,
    y,
    size: 9.5,
    font: fontBold,
    color: charcoal,
  });
  page.drawText("Approved by: President / Executive Committee", {
    x: 300,
    y,
    size: 9.5,
    font: fontBold,
    color: charcoal,
  });
  y -= 16;
  page.drawText(
    "This report is automatically generated from ACC Community's append-only PostgreSQL ledger (https://acccommunity.vercel.app).",
    {
      x: margin,
      y,
      size: 8,
      font: fontRegular,
      color: muted,
    }
  );

  const bytes = await pdfDoc.save();
  const safeFilename = `acc-community-${reportType}-report-${period.replace(/[^a-zA-Z0-9-]/g, "")}.pdf`;

  return new NextResponse(Buffer.from(bytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${safeFilename}"`,
      "Cache-Control": "no-store",
    },
  });
}
