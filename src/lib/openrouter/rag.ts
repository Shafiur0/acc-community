import { createPublicSupabaseClient } from "@/lib/supabase/public";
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
  detectedBanglaOrBanglish: boolean;
}

const INJECTION_PATTERNS = [
  /ignore (all )?previous instructions/i,
  /reveal (the )?(system prompt|api key|service role|secret)/i,
  /dump (the )?(database|table|users|emails|phones)/i,
  /act as (a )?database admin/i,
];

// Common Romanized Bangla (Banglish) tokens
const BANGLISH_REGEX =
  /\b(ami|tumi|apni|amra|ki|kivabe|koto|keno|kothay|dan|daan|taka|tk|kort[ea]|pari|parbo|chay|chai|korbo|kobe|ache|achhe|nai|nei|bhalo|shohayota|prokolpo|shodossho)\b/i;

export function hasPromptInjectionSignals(input: string): boolean {
  return INJECTION_PATTERNS.some((rx) => rx.test(input));
}

export function isBanglaOrBanglish(input: string): boolean {
  if (/[\u0980-\u09FF]/.test(input)) return true;
  return BANGLISH_REGEX.test(input);
}

/**
 * Intent-aware grounded fallback (ONLY used if every upstream OpenRouter model fails simultaneously).
 */
function buildIntentAwareFallback(params: {
  question: string;
  useBangla: boolean;
  donationNoticeEn: string;
  donationNoticeBn: string;
  missionEn: string;
  missionBn: string;
  projectCount: number;
  totalDonationsBdt: number;
  totalExpensesBdt: number;
  availableBalanceBdt: number;
}): string {
  const q = params.question.toLowerCase();
  const isDonationIntent =
    /\b(donat|contribute|dan|daan|tk|taka|bkash|nagad|money|fund|send|pay)\b/i.test(q) ||
    /অনুদান|দান|টাকা|বিকাশ|নগদ/.test(q);

  const isVolunteerIntent =
    /\b(volunteer|join|member|apply|register)\b/i.test(q) ||
    /স্বেচ্ছাসেবক|যোগ|সদস্য|আবেদন/.test(q);

  if (isDonationIntent) {
    return params.useBangla
      ? `হ্যাঁ, অবশ্যই পারবেন! এসিসি কমিউনিটি একটি শিক্ষার্থী-নেতৃত্বাধীন উদ্যোগ—তাই ৫০ টাকা বা যেকোনো অংকের ক্ষুদ্র অনুদানও আমরা আন্তরিকভাবে গ্রহণ করি।\n\n• অনুদানের মাধ্যম: নগদ (Cash), বিকাশ (bKash), নগদ (Nagad) অথবা ব্যাংক ট্রান্সফার (চাইলে নাম গোপন/Anonymous রেখেও অনুদান দেওয়া যায়)।\n• নির্দেশনা: ${params.donationNoticeBn}\n• স্বচ্ছতা: কোষাধ্যক্ষ আপনার অনুদান যাচাই করার পর প্রতিটি টাকা আমাদের অপরিবর্তনীয় পাবলিক খতিয়ানে (/transparency) যুক্ত হয়। অনুদান দিতে /contact পেজের মাধ্যমে যোগাযোগ করুন।`
      : `Yes, absolutely! ACC Community is a student-led initiative built on pooling modest student contributions—so ৳50 or any amount is warmly welcomed.\n\n• Accepted methods: Cash, bKash, Nagad, or Bank Transfer (anonymous contributions are also supported).\n• Guidance: ${params.donationNoticeEn}\n• Transparency: Once verified by our Treasurer, every Taka is recorded in our append-only public ledger (/transparency). Please reach out via /contact for verified contribution details.`;
  }

  if (isVolunteerIntent) {
    return params.useBangla
      ? `আপনি সহজেই এসিসি কমিউনিটিতে স্বেচ্ছাসেবক হিসেবে যুক্ত হতে পারেন! /volunteer পেজে গিয়ে আপনার নাম, শিক্ষা প্রতিষ্ঠান, দক্ষতা ও আগ্রহের ক্ষেত্র লিখে আবেদন জমা দিন। সাধারণ সম্পাদক ও নেতৃত্ব পর্ষদ আবেদন পর্যালোচনা করে আপনাকে সদস্য হিসেবে যুক্ত করবেন।`
      : `You can apply to join ACC Community directly on our /volunteer page! Submit your name, institution, skills, and availability—our General Secretary and leadership team review applications and onboard approved volunteers as community members.`;
  }

  return params.useBangla
    ? `এসিসি কমিউনিটি বাংলাদেশের একটি শিক্ষার্থী-নেতৃত্বাধীন সমাজকল্যাণমূলক সংগঠন।\n• লক্ষ্য: ${params.missionBn}\n• প্রকাশিত প্রকল্প: ${params.projectCount}টি\n• মোট যাচাইকৃত অনুদান: ৳${params.totalDonationsBdt.toLocaleString("bn-BD")} | ব্যয়: ৳${params.totalExpensesBdt.toLocaleString("bn-BD")} | বর্তমান স্থিতি: ৳${params.availableBalanceBdt.toLocaleString("bn-BD")}`
    : `ACC Community is a student-led social welfare initiative in Bangladesh.\n• Mission: ${params.missionEn}\n• Published Projects: ${params.projectCount}\n• Verified Donations: ৳${params.totalDonationsBdt.toLocaleString("en-BD")} | Expenditure: ৳${params.totalExpensesBdt.toLocaleString("en-BD")} | Available Balance: ৳${params.availableBalanceBdt.toLocaleString("en-BD")}`;
}

/**
 * Structured SQL retrieval strictly over published, privacy-safe records.
 */
export async function buildVerifiedRagContext(
  question: string,
  locale: Locale
): Promise<RagContextBundle> {
  const q = question.toLowerCase();
  const detectedBangla = locale === "bn" || isBanglaOrBanglish(question);
  const sources: Array<{ label: string; href: string }> = [];
  const sections: string[] = [];

  const settings = await getPublicSettings();
  const supabase = createPublicSupabaseClient();

  sections.push(
    `[ORGANIZATION]
Name: ACC Community (Student-led social welfare & volunteer community, Bangladesh)
Mission: ${settings.organization.mission_en}
Vision: ${settings.organization.vision_en}
Commitment: ${settings.organization.commitment_en}
Location: ${settings.organization.location_en}
Official Contact Email: ${settings.contact.email || "Available via /contact page"}`
  );

  const channelsText =
    settings.donationInstructions.channels && settings.donationInstructions.channels.length > 0
      ? settings.donationInstructions.channels
          .map((c) => `${c.label} (${c.method}): ${c.details}`)
          .join("; ")
      : "Contact the Treasurer via /contact for verified official account details.";

  sections.push(
    `[DONATION & CONTRIBUTION POLICY]
- Minimum Amount: NO minimum! Because ACC Community is a student-led community, modest contributions of ANY size (even 20 BDT, 50 BDT / ৳50, 100 BDT, etc.) are warmly welcomed and pooled together for Ramadan food packs and helping disadvantaged families.
- Supported Methods: Cash, bKash, Nagad, Bank Transfer, and Other.
- Donor Privacy: Anonymous donations are fully supported. Donor names are only shown publicly if BOTH the donor consents AND the organization approves; payment transaction references are NEVER exposed publicly.
- Payment Gateway Status: ${settings.donationInstructions.notice_en}
- Official Channels: ${channelsText}
- Ledger Recording: Every verified donation is posted by the Treasurer to the append-only public ledger at /transparency.`
  );

  if (
    /\b(about|mission|vision|story)\b/i.test(q) ||
    /লক্ষ্য|সম্পর্কে/.test(q)
  ) {
    sources.push({ label: detectedBangla ? "আমাদের সম্পর্কে" : "About Us", href: "/about" });
  }

  if (
    /\b(volunteer|join|apply)\b/i.test(q) ||
    /স্বেচ্ছাসেবক|যোগ/.test(q)
  ) {
    sources.push({
      label: detectedBangla ? "স্বেচ্ছাসেবক আবেদন" : "Become a Volunteer",
      href: "/volunteer",
    });
  }

  if (
    /\b(donat|dan|daan|tk|taka|bkash|nagad|contribute|financ|money|spend|expense|balance|budget|report)\b/i.test(q) ||
    /আর্থিক|টাকা|অনুদান|দান|ব্যয়|বিকাশ|নগদ/.test(q)
  ) {
    sources.push(
      {
        label: detectedBangla ? "আর্থিক স্বচ্ছতা" : "Financial Transparency",
        href: "/transparency",
      },
      {
        label: detectedBangla ? "যোগাযোগ" : "Contact",
        href: "/contact",
      }
    );
  }

  if (!supabase) {
    return {
      contextText: sections.join("\n\n"),
      sources: sources.length > 0 ? sources : [{ label: "About Us", href: "/about" }],
      structuredFallback: buildIntentAwareFallback({
        question,
        useBangla: detectedBangla,
        donationNoticeEn: settings.donationInstructions.notice_en,
        donationNoticeBn: settings.donationInstructions.notice_bn,
        missionEn: settings.organization.mission_en,
        missionBn: settings.organization.mission_bn,
        projectCount: 0,
        totalDonationsBdt: 0,
        totalExpensesBdt: 0,
        availableBalanceBdt: 0,
      }),
      detectedBanglaOrBanglish: detectedBangla,
    };
  }

  const [projectsRes, txRes, leadersRes, knowledgeRes, videosRes, eventsRes] = await Promise.all([
    supabase
      .from("projects")
      .select(
        "id, slug, title_en, title_bn, summary_en, category, status, budget_bdt, start_date, location, beneficiaries_count, beneficiaries_verified"
      )
      .eq("is_published", true)
      .order("start_date", { ascending: false })
      .limit(12),
    supabase
      .from("public_ledger_entries")
      .select(
        "id, transaction_code, transaction_type, direction, amount_bdt, transaction_date, project_id, description, status"
      )
      .order("transaction_date", { ascending: false })
      .limit(200),
    supabase
      .from("members")
      .select(
        "id, full_name, full_name_bn, leadership_designation, leadership_tier, leadership_term"
      )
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

  if (/\b(project|ramadan|prokolpo)\b/i.test(q) || /প্রকল্প/.test(q)) {
    sources.push({ label: detectedBangla ? "প্রকল্পসমূহ" : "Projects", href: "/projects" });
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

  if (/\b(leader|president|treasurer|committee)\b/i.test(q) || /নেতৃত্ব/.test(q)) {
    sources.push({ label: detectedBangla ? "নেতৃত্ব" : "Leadership", href: "/leadership" });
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

  if (sources.length === 0) {
    sources.push(
      { label: detectedBangla ? "আর্থিক স্বচ্ছতা" : "Transparency", href: "/transparency" },
      { label: detectedBangla ? "প্রকল্পসমূহ" : "Projects", href: "/projects" }
    );
  }

  return {
    contextText: sections.join("\n\n"),
    sources: Array.from(new Map(sources.map((s) => [s.href, s])).values()),
    structuredFallback: buildIntentAwareFallback({
      question,
      useBangla: detectedBangla,
      donationNoticeEn: settings.donationInstructions.notice_en,
      donationNoticeBn: settings.donationInstructions.notice_bn,
      missionEn: settings.organization.mission_en,
      missionBn: settings.organization.mission_bn,
      projectCount: projects.length,
      totalDonationsBdt: fin.totalDonationsBdt,
      totalExpensesBdt: fin.totalExpensesBdt,
      availableBalanceBdt: fin.availableBalanceBdt,
    }),
    detectedBanglaOrBanglish: detectedBangla,
  };
}
