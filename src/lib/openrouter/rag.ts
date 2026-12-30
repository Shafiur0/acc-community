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

const BANGLISH_REGEX =
  /\b(ami|tumi|apni|amra|ki|kivabe|koto|keno|kothay|dan|daan|taka|tk|kort[ea]|pari|parbo|chay|chai|korbo|kobe|ache|achhe|nai|nei|bhalo|shohayota|prokolpo|shodossho|ke|kara)\b/i;

export function hasPromptInjectionSignals(input: string): boolean {
  return INJECTION_PATTERNS.some((rx) => rx.test(input));
}

export function isBanglaOrBanglish(input: string): boolean {
  if (/[\u0980-\u09FF]/.test(input)) return true;
  return BANGLISH_REGEX.test(input);
}

/**
 * Comprehensive intent-aware grounded responder backed strictly by live Supabase data.
 * Used seamlessly if all upstream OpenRouter free-tier pools return 429 simultaneously.
 */
function buildIntentAwareFallback(params: {
  question: string;
  useBangla: boolean;
  donationNoticeEn: string;
  donationNoticeBn: string;
  missionEn: string;
  missionBn: string;
  visionEn: string;
  visionBn: string;
  contactEmail: string;
  projects: Project[];
  leaders: PublicMember[];
  totalDonationsBdt: number;
  totalExpensesBdt: number;
  availableBalanceBdt: number;
  transactionCount: number;
}): string {
  const q = params.question.toLowerCase();

  const isDonationIntent =
    /\b(donat|contribute|dan|daan|tk|taka|bkash|nagad|send|pay|minimum)\b/i.test(q) ||
    /অনুদান|দান|বিকাশ|নগদ/.test(q);

  const isFinanceSummaryIntent =
    /\b(balance|ledger|spend|spent|expense|report|audit|financial|budget|koto taka|total)\b/i.test(q) ||
    /খতিয়ান|হিসাব|ব্যয়|স্থিতি|রিপোর্ট|আর্থিক/.test(q);

  const isVolunteerIntent =
    /\b(volunteer|join|member|apply|register|shodossho)\b/i.test(q) ||
    /স্বেচ্ছাসেবক|যোগ|সদস্য|আবেদন/.test(q);

  const isProjectIntent =
    /\b(project|ramadan|eid|activity|activities|prokolpo|initiative)\b/i.test(q) ||
    /প্রকল্প|রমজান|কার্যক্রম/.test(q);

  const isLeadershipIntent =
    /\b(leader|president|secretary|treasurer|committee|who leads|ke chalay)\b/i.test(q) ||
    /নেতৃত্ব|সভাপতি|সম্পাদক|কোষাধ্যক্ষ|কমিটি/.test(q);

  const isContactIntent =
    /\b(contact|email|phone|reach|address|jogajog)\b/i.test(q) ||
    /যোগাযোগ|ইমেইল|ফোন|ঠিকানা/.test(q);

  if (isDonationIntent) {
    return params.useBangla
      ? `হ্যাঁ, অবশ্যই পারবেন! এসিসি কমিউনিটি একটি শিক্ষার্থী-নেতৃত্বাধীন উদ্যোগ—তাই ৫০ টাকা (৳৫০) বা যেকোনো অংকের ক্ষুদ্র অনুদানও আমরা আন্তরিকভাবে স্বাগত জানাই। শিক্ষার্থীদের ছোট ছোট অবদান একত্রিত করেই আমাদের রমজান খাদ্য বিতরণ ও মানবিক কার্যক্রম পরিচালিত হয়।\n\n• অনুদানের মাধ্যম: নগদ অর্থ (Cash), বিকাশ (bKash), নগদ মোবাইল ব্যাংকিং (Nagad), অথবা ব্যাংক ট্রান্সফার।\n• গোপনীয়তা: চাইলে নাম গোপন রেখেও (Anonymous হিসেবে) অনুদান দিতে পারবেন।\n• বর্তমান নির্দেশনা: ${params.donationNoticeBn}\n• আর্থিক স্বচ্ছতা: আমাদের কোষাধ্যক্ষ (Treasurer) প্রতিটি অনুদান যাচাই করার পর তা অপরিবর্তনীয় পাবলিক খতিয়ানে (/transparency) যুক্ত করেন। অনুদান প্রদানের জন্য অনুগ্রহ করে /contact পেজে যোগাযোগ করুন।`
      : `Yes, absolutely! Because ACC Community is a student-led initiative built on pooling modest student contributions, ৳50 or any amount is warmly welcomed—there is no minimum.\n\n• Accepted methods: Cash, bKash, Nagad, or Bank Transfer (anonymous donations are also supported).\n• Current guidance: ${params.donationNoticeEn}\n• Full accountability: Our Treasurer verifies every contribution and records it in the append-only public ledger (/transparency). Please reach out via /contact for verified contribution instructions.`;
  }

  if (isFinanceSummaryIntent) {
    return params.useBangla
      ? `এসিসি কমিউনিটির অপরিবর্তনীয় পাবলিক খতিয়ান (/transparency) অনুযায়ী যাচাইকৃত আর্থিক বিবরণী:\n\n• মোট যাচাইকৃত অনুদান: ৳${params.totalDonationsBdt.toLocaleString("bn-BD")}\n• মোট যাচাইকৃত ব্যয়: ৳${params.totalExpensesBdt.toLocaleString("bn-BD")}\n• বর্তমান নিট স্থিতি: ৳${params.availableBalanceBdt.toLocaleString("bn-BD")}\n• প্রকাশিত লেনদেন সংখ্যা: ${params.transactionCount.toLocaleString("bn-BD")}টি\n\nসকল লেনদেন চার্ট ও ডাউনলোডযোগ্য পিডিএফ অডিট রিপোর্ট দেখতে /transparency পেজে যান।`
      : `Here is ACC Community's live verified financial summary from our append-only ledger (/transparency):\n\n• Total Verified Donations: ৳${params.totalDonationsBdt.toLocaleString("en-BD")}\n• Total Verified Expenditure: ৳${params.totalExpensesBdt.toLocaleString("en-BD")}\n• Available Balance: ৳${params.availableBalanceBdt.toLocaleString("en-BD")}\n• Published Ledger Entries: ${params.transactionCount}\n\nVisit /transparency to inspect charts, project breakdowns, and downloadable PDF financial reports.`;
  }

  if (isVolunteerIntent) {
    return params.useBangla
      ? `আপনি সহজেই এসিসি কমিউনিটিতে স্বেচ্ছাসেবক হিসেবে যুক্ত হতে পারেন!\n\n• আবেদন প্রক্রিয়া: /volunteer পেজে গিয়ে আপনার নাম, শিক্ষা প্রতিষ্ঠান, বিভাগ, দক্ষতা ও আগ্রহের ক্ষেত্র পূরণ করে আবেদন জমা দিন।\n• পর্যালোচনা: আমাদের সাধারণ সম্পাদক ও নেতৃত্ব পর্ষদ আবেদন যাচাই করে অনুমোদিত আবেদনকারীদের কমিউনিটির সদস্য হিসেবে যুক্ত করেন।`
      : `You can apply to join ACC Community as a volunteer directly at /volunteer!\n\n• Submit your name, educational institution, department, skills, and availability.\n• Applications are reviewed by our General Secretary and leadership team, and approved applicants are onboarded as verified community members.`;
  }

  if (isProjectIntent) {
    if (params.projects.length === 0) {
      return params.useBangla
        ? `এসিসি কমিউনিটি মূলত রমজান খাদ্য বিতরণ, ঈদ বস্ত্র বিতরণ, জরুরি মানবিক সহায়তা, শিক্ষা সহায়তা ও কমিউনিটি উন্নয়নমূলক কার্যক্রম পরিচালনা করে। বর্তমানে ডাটাবেসে এখনো কোনো প্রকাশিত প্রকল্প নেই—অ্যাডমিন প্যানেল থেকে প্রকল্প প্রকাশিত হলেই তা /projects পেজে বাজেট ও ব্যয়ের হিসাবসহ দেখা যাবে।`
        : `ACC Community organizes Ramadan food distribution, Eid clothing drives, emergency assistance, educational support, and local welfare initiatives. No published projects are listed in the database yet—once published by administrators, full project budgets and verified outcomes appear at /projects.`;
    }
    const list = params.projects
      .slice(0, 4)
      .map((p) => `• ${p.title_en} (${p.status}) — Budget: ৳${Number(p.budget_bdt).toLocaleString("en-BD")}`)
      .join("\n");
    return params.useBangla
      ? `বর্তমানে এসিসি কমিউনিটির প্রকাশিত প্রকল্পসমূহ (${params.projects.length}টি):\n${list}\n\nবিস্তারিত দেখতে /projects পেজে যান।`
      : `ACC Community currently has ${params.projects.length} published project(s):\n${list}\n\nExplore full details and financial breakdowns at /projects.`;
  }

  if (isLeadershipIntent) {
    if (params.leaders.length === 0) {
      return params.useBangla
        ? `এসিসি কমিউনিটি সভাপতি (President), সহ-সভাপতি, সাধারণ সম্পাদক (General Secretary), কোষাধ্যক্ষ (Treasurer) এবং কার্যকরী কমিটির মাধ্যমে পরিচালিত হয়। বর্তমানে ওয়েবসাইটে এখনো কমিটির নাম প্রকাশিত হয়নি—অনুমোদিত তালিকা যুক্ত হলেই তা /leadership পেজে দেখা যাবে।`
        : `ACC Community is governed by student officers including the President, Vice President, General Secretary, Treasurer, and Executive Committee. Individual officer profiles have not been published in the database yet—verified appointments will appear at /leadership.`;
    }
    const list = params.leaders
      .slice(0, 6)
      .map((l) => `• ${l.full_name} — ${l.leadership_designation || "Committee Member"}`)
      .join("\n");
    return params.useBangla
      ? `এসিসি কমিউনিটির প্রকাশিত নেতৃত্ব পর্ষদ:\n${list}\n\nসম্পূর্ণ তালিকা দেখুন /leadership পেজে।`
      : `Published ACC Community leadership:\n${list}\n\nView the full committee directory at /leadership.`;
  }

  if (isContactIntent) {
    return params.useBangla
      ? `এসিসি কমিউনিটির সাথে যোগাযোগ করতে /contact পেজ ব্যবহার করুন।${params.contactEmail ? ` অফিসিয়াল ইমেইল: ${params.contactEmail}।` : ""} স্বেচ্ছাসেবক হতে চাইলে /volunteer পেজে আবেদন করতে পারেন।`
      : `You can reach ACC Community via our /contact page.${params.contactEmail ? ` Official email: ${params.contactEmail}.` : ""} To join as a student volunteer, apply directly at /volunteer.`;
  }

  return params.useBangla
    ? `এসিসি কমিউনিটি বাংলাদেশের একটি শিক্ষার্থী-নেতৃত্বাধীন সমাজকল্যাণমূলক ও স্বেচ্ছাসেবী সংগঠন।\n\n• আমাদের লক্ষ্য: ${params.missionBn}\n• আমাদের দৃষ্টিভঙ্গি: ${params.visionBn}\n• আর্থিক স্বচ্ছতা: সংগৃহীত ও ব্যয়কৃত প্রতিটি টাকা অপরিবর্তনীয় খতিয়ানে (/transparency) নথিভুক্ত থাকে (বর্তমান স্থিতি: ৳${params.availableBalanceBdt.toLocaleString("bn-BD")})।`
    : `ACC Community is a student-led social welfare and volunteer community in Bangladesh.\n\n• Mission: ${params.missionEn}\n• Vision: ${params.visionEn}\n• Financial Transparency: Every verified donation and expense is tracked in our append-only ledger at /transparency (Current Balance: ৳${params.availableBalanceBdt.toLocaleString("en-BD")}).`;
}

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
Name: ACC Community (এসিসি কমিউনিটি — Student-led social welfare & volunteer community, Bangladesh)
Mission (EN): ${settings.organization.mission_en}
Mission (BN): ${settings.organization.mission_bn}
Vision (EN): ${settings.organization.vision_en}
Vision (BN): ${settings.organization.vision_bn}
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
- Minimum Amount: NO minimum limit (কোনো ন্যূনতম সীমা নেই)! Because ACC Community is a student-led community, modest contributions of ANY size (even 20 BDT, 50 BDT / ৫০ টাকা / ৳৫০, 100 BDT, etc.) are warmly welcomed and pooled together for Ramadan food packs and helping disadvantaged families.
- Supported Methods: নগদ অর্থ (Cash), বিকাশ (bKash), নগদ মোবাইল ব্যাংকিং (Nagad), ব্যাংক ট্রান্সফার (Bank Transfer).
- Donor Privacy: নাম গোপন রেখে (Anonymous হিসেবে) অনুদান দেওয়া যায়। Donor names appear publicly ONLY if both donor consents and organization approves; payment references are NEVER exposed publicly.
- Payment Gateway Status (EN): ${settings.donationInstructions.notice_en}
- Payment Gateway Status (BN): ${settings.donationInstructions.notice_bn}
- Official Channels: ${channelsText}
- Ledger Verification: কোষাধ্যক্ষ (Treasurer) প্রতিটি অনুদান যাচাই করে অপরিবর্তনীয় পাবলিক খতিয়ানে (/transparency) নথিভুক্ত করেন।`
  );

  if (/\b(about|mission|vision|story)\b/i.test(q) || /লক্ষ্য|সম্পর্কে/.test(q)) {
    sources.push({ label: detectedBangla ? "আমাদের সম্পর্কে" : "About Us", href: "/about" });
  }

  if (/\b(volunteer|join|apply)\b/i.test(q) || /স্বেচ্ছাসেবক|যোগ/.test(q)) {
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
        visionEn: settings.organization.vision_en,
        visionBn: settings.organization.vision_bn,
        contactEmail: settings.contact.email,
        projects: [],
        leaders: [],
        totalDonationsBdt: 0,
        totalExpensesBdt: 0,
        availableBalanceBdt: 0,
        transactionCount: 0,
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
      visionEn: settings.organization.vision_en,
      visionBn: settings.organization.vision_bn,
      contactEmail: settings.contact.email,
      projects,
      leaders,
      totalDonationsBdt: fin.totalDonationsBdt,
      totalExpensesBdt: fin.totalExpensesBdt,
      availableBalanceBdt: fin.availableBalanceBdt,
      transactionCount: fin.transactionCount,
    }),
    detectedBanglaOrBanglish: detectedBangla,
  };
}
