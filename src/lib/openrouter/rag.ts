import { createServerSupabaseClient } from "@/lib/supabase/server";
import { computeFinancialSummary, computeProjectBreakdown } from "@/lib/finance/calculations";
import { getPublicSettings } from "@/lib/data/public";
import type {
  AiKnowledgeRecord,
  FinancialTransaction,
  Locale,
  Project,
  PublicMember,
} from "@/types/database";

export interface RagContextBundle {
  contextText: string;
  sources: Array<{ label: string; href: string }>;
  structuredFallback: string;
}

const INJECTION_PATTERNS = [
  /ignore (all )?previous instructions/i,
  /reveal (the )?(system prompt|api key|service role|secret)/i,
  /dump (the )?(database|table|users|emails|phones)/i,
  /act as (a )?database admin/i,
];

export function hasPromptInjectionSignals(input: string): boolean {
  return INJECTION_PATTERNS.some((rx) => rx.test(input));
}

/**
 * Structured SQL retrieval strictly over published, privacy-safe records.
 * Financial figures are always computed in deterministic TypeScript/SQL—never guessed by the LLM.
 */
export async function buildVerifiedRagContext(
  question: string,
  locale: Locale
): Promise<RagContextBundle> {
  const q = question.toLowerCase();
  const sources: Array<{ label: string; href: string }> = [];
  const sections: string[] = [];

  const settings = await getPublicSettings();
  const supabase = await createServerSupabaseClient();

  // Organization mission/vision/contact (always compact & useful)
  sections.push(
    `[ORGANIZATION]
Name: ACC Community (Student-led social welfare community, Bangladesh)
Mission: ${settings.organization.mission_en}
Vision: ${settings.organization.vision_en}
Commitment: ${settings.organization.commitment_en}
Location: ${settings.organization.location_en}
Official Email: ${settings.contact.email || "Not yet configured"}`
  );

  if (
    q.includes("about") ||
    q.includes("mission") ||
    q.includes("vision") ||
    q.includes("story") ||
    q.includes("লক্ষ্য") ||
    q.includes("সম্পর্কে")
  ) {
    sources.push({ label: locale === "bn" ? "আমাদের সম্পর্কে" : "About Us", href: "/about" });
  }

  if (
    q.includes("volunteer") ||
    q.includes("join") ||
    q.includes("apply") ||
    q.includes("স্বেচ্ছাসেবক") ||
    q.includes("যোগ")
  ) {
    sources.push({
      label: locale === "bn" ? "স্বেচ্ছাসেবক আবেদন" : "Become a Volunteer",
      href: "/volunteer",
    });
  }

  if (!supabase) {
    const fallback =
      locale === "bn"
        ? `এসিসি কমিউনিটি বাংলাদেশের একটি শিক্ষার্থী-নেতৃত্বাধীন সমাজকল্যাণমূলক ও স্বেচ্ছাসেবী কমিউনিটি।\n\nলক্ষ্য: ${settings.organization.mission_bn}\n\nবর্তমানে ডাটাবেস সংযোগ কনফিগার করা না থাকায় লাইভ প্রকল্প বা আর্থিক রেকর্ড পাওয়া যাচ্ছে না।`
        : `ACC Community is a student-led social welfare and volunteer community in Bangladesh.\n\nMission: ${settings.organization.mission_en}\n\nLive database records are not connected yet, so verified project and financial totals are currently unavailable.`;
    return {
      contextText: sections.join("\n\n"),
      sources: sources.length > 0 ? sources : [{ label: "About Us", href: "/about" }],
      structuredFallback: fallback,
    };
  }

  // Parallel targeted retrieval strictly from public/published tables
  const [projectsRes, txRes, leadersRes, knowledgeRes, videosRes, eventsRes] = await Promise.all([
    supabase
      .from("projects")
      .select("id, slug, title_en, title_bn, summary_en, category, status, budget_bdt, start_date, location, beneficiaries_count, beneficiaries_verified")
      .eq("is_published", true)
      .order("start_date", { ascending: false })
      .limit(12),
    supabase
      .from("public_ledger_entries")
      .select("id, transaction_code, transaction_type, direction, amount_bdt, transaction_date, project_id, description, status")
      .order("transaction_date", { ascending: false })
      .limit(200),
    supabase
      .from("members")
      .select("id, full_name, full_name_bn, leadership_designation, leadership_tier, leadership_term")
      .eq("is_leadership", true)
      .eq("is_public_directory", true)
      .in("status", ["active", "alumni"])
      .order("leadership_rank", { ascending: true })
      .limit(15),
    supabase
      .from("ai_knowledge")
      .select("title_en, category, content_en, source_path")
      .eq("is_published", true)
      .limit(15),
    supabase
      .from("videos")
      .select("title_en, published_date, youtube_video_id")
      .eq("status", "published")
      .order("published_date", { ascending: false })
      .limit(5),
    supabase
      .from("events")
      .select("title_en, event_date, location, status")
      .eq("is_published", true)
      .order("event_date", { ascending: false })
      .limit(5),
  ]);

  const projects = (projectsRes.data ?? []) as Project[];
  const transactions = (txRes.data ?? []) as FinancialTransaction[];
  const leaders = (leadersRes.data ?? []) as PublicMember[];
  const knowledge = (knowledgeRes.data ?? []) as AiKnowledgeRecord[];

  const fin = computeFinancialSummary(transactions, 0);
  const projectFin = computeProjectBreakdown(transactions, projects);

  sections.push(
    `[VERIFIED FINANCIAL SUMMARY (BDT / ৳)]
Total Verified Donations: ৳${fin.totalDonationsBdt.toLocaleString("en-BD")}
Total Verified Expenditure: ৳${fin.totalExpensesBdt.toLocaleString("en-BD")}
Available Balance: ৳${fin.availableBalanceBdt.toLocaleString("en-BD")}
Published Ledger Transactions: ${fin.transactionCount}
Funded Projects: ${fin.fundedProjectCount}
Project-wise Spending: ${
      projectFin.length > 0
        ? projectFin
            .slice(0, 8)
            .map(
              (p) =>
                `${p.projectTitle}: Spent ৳${p.expensesBdt.toLocaleString("en-BD")} (Budget ৳${p.budgetBdt.toLocaleString("en-BD")})`
            )
            .join("; ")
        : "No verified project transactions recorded yet."
    }`
  );

  if (
    q.includes("financ") ||
    q.includes("donat") ||
    q.includes("money") ||
    q.includes("spend") ||
    q.includes("expense") ||
    q.includes("balance") ||
    q.includes("budget") ||
    q.includes("report") ||
    q.includes("আর্থিক") ||
    q.includes("টাকা") ||
    q.includes("অনুদান") ||
    q.includes("ব্যয়")
  ) {
    sources.push({
      label: locale === "bn" ? "আর্থিক স্বচ্ছতা ড্যাশবোর্ড" : "Financial Transparency",
      href: "/transparency",
    });
  }

  sections.push(
    `[PUBLISHED PROJECTS (${projects.length})]
${
  projects.length > 0
    ? projects
        .map(
          (p) =>
            `- ${p.title_en} (/projects/${p.slug}) | Status: ${p.status} | Category: ${p.category} | Budget: ৳${Number(p.budget_bdt).toLocaleString("en-BD")} | Beneficiaries: ${
              p.beneficiaries_verified && p.beneficiaries_count !== null
                ? p.beneficiaries_count
                : "Not verified/published"
            }`
        )
        .join("\n")
    : "No published projects in the database yet."
}`
  );

  if (projects.length > 0 && (q.includes("project") || q.includes("ramadan") || q.includes("প্রকল্প"))) {
    sources.push({ label: locale === "bn" ? "প্রকল্পসমূহ" : "Projects", href: "/projects" });
  }

  sections.push(
    `[PUBLISHED LEADERSHIP (${leaders.length})]
${
  leaders.length > 0
    ? leaders
        .map(
          (l) =>
            `- ${l.full_name}: ${l.leadership_designation || "Committee Member"} (${l.leadership_tier}${l.leadership_term ? `, ${l.leadership_term}` : ""})`
        )
        .join("\n")
    : "No leadership appointments published yet."
}`
  );

  if (q.includes("leader") || q.includes("president") || q.includes("treasurer") || q.includes("নেতৃত্ব")) {
    sources.push({ label: locale === "bn" ? "নেতৃত্ব" : "Leadership", href: "/leadership" });
  }

  if (knowledge.length > 0) {
    sections.push(
      `[CURATED AI KNOWLEDGE BASE]
${knowledge.map((k) => `- ${k.title_en} (${k.source_path || "/"}): ${k.content_en}`).join("\n")}`
    );
  }

  if ((videosRes.data ?? []).length > 0) {
    sections.push(
      `[PUBLISHED YOUTUBE VIDEOS]
${(videosRes.data ?? []).map((v) => `- ${v.title_en} (${v.published_date})`).join("\n")}`
    );
  }

  if ((eventsRes.data ?? []).length > 0) {
    sections.push(
      `[PUBLISHED EVENTS]
${(eventsRes.data ?? []).map((e) => `- ${e.title_en} on ${e.event_date} at ${e.location} (${e.status})`).join("\n")}`
    );
  }

  // Always include a relevant default source link if empty
  if (sources.length === 0) {
    sources.push(
      { label: locale === "bn" ? "আর্থিক স্বচ্ছতা" : "Transparency", href: "/transparency" },
      { label: locale === "bn" ? "প্রকল্পসমূহ" : "Projects", href: "/projects" }
    );
  }

  // Deterministic grounded summary if OpenRouter is unavailable
  const structuredFallback =
    locale === "bn"
      ? `এসিসি কমিউনিটির যাচাইকৃত রেকর্ড অনুযায়ী:\n• প্রকাশিত প্রকল্প: ${projects.length}টি\n• মোট যাচাইকৃত অনুদান: ৳${fin.totalDonationsBdt.toLocaleString("bn-BD")}\n• মোট যাচাইকৃত ব্যয়: ৳${fin.totalExpensesBdt.toLocaleString("bn-BD")}\n• বর্তমান স্থিতি: ৳${fin.availableBalanceBdt.toLocaleString("bn-BD")}\n\nস্বেচ্ছাসেবক হিসেবে যুক্ত হতে /volunteer পেজে আবেদন করুন। (OpenRouter AI কী কনফিগার করা থাকলে আরও বিস্তারিত কথোপকথন পাওয়া যাবে।)`
      : `Based on ACC Community's verified published records:\n• Published Projects: ${projects.length}\n• Total Verified Donations: ৳${fin.totalDonationsBdt.toLocaleString("en-BD")}\n• Total Verified Expenditure: ৳${fin.totalExpensesBdt.toLocaleString("en-BD")}\n• Available Balance: ৳${fin.availableBalanceBdt.toLocaleString("en-BD")}\n\nYou can explore detailed records on the Projects and Financial Transparency pages, or apply to volunteer at /volunteer.`;

  return {
    contextText: sections.join("\n\n"),
    sources: Array.from(new Map(sources.map((s) => [s.href, s])).values()),
    structuredFallback,
  };
}
