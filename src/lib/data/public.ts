import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createServiceRoleClient } from "@/lib/supabase/admin";
import {
  computeFinancialSummary,
  computeMonthlySeries,
  computeProjectBreakdown,
  type FinancialSummary,
  type MonthlyFinancialPoint,
  type ProjectFinancialBreakdown,
} from "@/lib/finance/calculations";
import type {
  AnnouncementRecord,
  ContactInfoSettings,
  DocumentRecord,
  DonationInstructionsSettings,
  EventRecord,
  FinancialTransaction,
  GalleryAlbum,
  GalleryImage,
  OrganizationProfileSettings,
  Project,
  PublicMember,
  VideoRecord,
} from "@/types/database";

const DEFAULT_ORG_PROFILE: OrganizationProfileSettings = {
  name_en: "ACC Community",
  name_bn: "এসিসি কমিউনিটি",
  tagline_en: "Together We Care. Together We Make a Difference.",
  tagline_bn: "একসাথে যত্ন নিই। একসাথে পরিবর্তন গড়ি।",
  story_en:
    "ACC Community is a student-led social welfare and volunteer community in Bangladesh. Founding details, historical milestones, and community story can be updated anytime by authorized administrators in Website Settings.",
  story_bn:
    "এসিসি কমিউনিটি বাংলাদেশের একটি শিক্ষার্থী-নেতৃত্বাধীন সমাজকল্যাণমূলক ও স্বেচ্ছাসেবী কমিউনিটি। সংগঠনের ইতিহাস ও মাইলফলক অ্যাডমিন প্যানেলের ওয়েবসাইট সেটিংস থেকে যেকোনো সময় হালনাগাদ করা যাবে।",
  mission_en:
    "Mobilize students and community supporters to organize transparent social welfare initiatives—including Ramadan food distribution, essential aid, and support for disadvantaged families.",
  mission_bn:
    "রমজান খাদ্য বিতরণ, প্রয়োজনীয় সহায়তা এবং অসহায় পরিবারের পাশে দাঁড়ানোসহ স্বচ্ছ সমাজকল্যাণমূলক উদ্যোগ বাস্তবায়নে শিক্ষার্থী ও শুভাকাঙ্ক্ষীদের একত্রিত করা।",
  vision_en:
    "A compassionate, accountable student-led community where every contribution is traceable and uplifts people with dignity.",
  vision_bn:
    "একটি মানবিক ও জবাবদিহিমূলক শিক্ষার্থী-নেতৃত্বাধীন কমিউনিটি, যেখানে প্রতিটি অবদান স্বচ্ছভাবে নথিভুক্ত থাকে এবং মর্যাদার সাথে মানুষের পাশে দাঁড়ায়।",
  commitment_en:
    "We operate with an append-only financial ledger, verified reporting, strict protection of personal privacy, and dignified representation of everyone we serve.",
  commitment_bn:
    "আমরা অপরিবর্তনীয় আর্থিক খতিয়ান, যাচাইকৃত প্রতিবেদন, ব্যক্তিগত তথ্যের কঠোর সুরক্ষা এবং সকলের মর্যাদা অক্ষুণ্ণ রেখে কাজ করতে প্রতিশ্রুতিবদ্ধ।",
  location_en: "Bangladesh",
  location_bn: "বাংলাদেশ",
  timeline: [],
};

const DEFAULT_CONTACT_INFO: ContactInfoSettings = {
  email: "",
  phone: "",
  address_en: "Bangladesh (Configure official contact details in Admin → Settings)",
  address_bn: "বাংলাদেশ (অ্যাডমিন → সেটিংস থেকে অফিসিয়াল যোগাযোগের তথ্য যুক্ত করুন)",
};

const DEFAULT_DONATION_INSTRUCTIONS: DonationInstructionsSettings = {
  enabled: false,
  notice_en:
    "Automated online payment integration is not currently active. Contributions are verified manually by the Treasurer and logged into the public ledger.",
  notice_bn:
    "বর্তমানে স্বয়ংক্রিয় অনলাইন পেমেন্ট গেটওয়ে সক্রিয় নেই। সকল অনুদান কোষাধ্যক্ষের মাধ্যমে যাচাই হয়ে প্রকাশিত খতিয়ানে যুক্ত হয়।",
  channels: [],
};

export interface PublicSettingsBundle {
  organization: OrganizationProfileSettings;
  contact: ContactInfoSettings;
  donationInstructions: DonationInstructionsSettings;
  highValueThresholdBdt: number;
}

export async function getPublicSettings(): Promise<PublicSettingsBundle> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      organization: DEFAULT_ORG_PROFILE,
      contact: DEFAULT_CONTACT_INFO,
      donationInstructions: DEFAULT_DONATION_INSTRUCTIONS,
      highValueThresholdBdt: Number(process.env.HIGH_VALUE_EXPENSE_THRESHOLD_BDT) || 10000,
    };
  }

  const { data } = await supabase
    .from("website_settings")
    .select("key, value")
    .eq("is_public", true);

  const map = new Map<string, Record<string, unknown>>();
  for (const row of data ?? []) {
    map.set(row.key as string, (row.value ?? {}) as Record<string, unknown>);
  }

  const gov = map.get("finance_governance") as { high_value_expense_threshold_bdt?: number } | undefined;

  return {
    organization: {
      ...DEFAULT_ORG_PROFILE,
      ...(map.get("organization_profile") as Partial<OrganizationProfileSettings> | undefined),
    },
    contact: {
      ...DEFAULT_CONTACT_INFO,
      ...(map.get("contact_info") as Partial<ContactInfoSettings> | undefined),
    },
    donationInstructions: {
      ...DEFAULT_DONATION_INSTRUCTIONS,
      ...(map.get("donation_instructions") as Partial<DonationInstructionsSettings> | undefined),
    },
    highValueThresholdBdt:
      Number(gov?.high_value_expense_threshold_bdt) ||
      Number(process.env.HIGH_VALUE_EXPENSE_THRESHOLD_BDT) ||
      10000,
  };
}

export interface HomePageData {
  settings: PublicSettingsBundle;
  stats: {
    totalProjects: number;
    verifiedBeneficiaries: number;
    activeVolunteers: number;
    financial: FinancialSummary;
  };
  featuredProjects: Project[];
  recentImages: GalleryImage[];
  recentVideos: VideoRecord[];
  announcements: AnnouncementRecord[];
  upcomingEvents: EventRecord[];
  heroPhoto: GalleryImage | null;
}

async function getVerifiedContributorCount(): Promise<number> {
  // Uses service role ONLY for an aggregate count (zero PII exposed)
  const admin = createServiceRoleClient();
  if (!admin) return 0;
  const { data } = await admin
    .from("donations")
    .select("donor_name")
    .eq("verification_status", "verified");
  if (!data) return 0;
  return new Set(data.map((r) => String(r.donor_name).trim().toLowerCase())).size;
}

export async function getHomePageData(): Promise<HomePageData> {
  const settings = await getPublicSettings();
  const supabase = await createServerSupabaseClient();

  if (!supabase) {
    return {
      settings,
      stats: {
        totalProjects: 0,
        verifiedBeneficiaries: 0,
        activeVolunteers: 0,
        financial: computeFinancialSummary([], 0),
      },
      featuredProjects: [],
      recentImages: [],
      recentVideos: [],
      announcements: [],
      upcomingEvents: [],
      heroPhoto: null,
    };
  }

  const [
    projectsRes,
    txRes,
    membersRes,
    imagesRes,
    videosRes,
    announcementsRes,
    eventsRes,
    contributorCount,
  ] = await Promise.all([
    supabase
      .from("projects")
      .select("*")
      .eq("is_published", true)
      .order("is_featured", { ascending: false })
      .order("start_date", { ascending: false }),
    supabase
      .from("public_ledger_entries")
      .select("*")
      .order("transaction_date", { ascending: false }),
    supabase
      .from("members")
      .select("id", { count: "exact", head: true })
      .eq("is_public_directory", true)
      .eq("status", "active"),
    supabase
      .from("gallery_images")
      .select("*")
      .eq("approval_status", "approved")
      .order("created_at", { ascending: false })
      .limit(6),
    supabase
      .from("videos")
      .select("*")
      .eq("status", "published")
      .order("display_order", { ascending: true })
      .order("published_date", { ascending: false })
      .limit(3),
    supabase
      .from("announcements")
      .select("*")
      .eq("status", "published")
      .order("is_featured", { ascending: false })
      .order("publish_date", { ascending: false })
      .limit(3),
    supabase
      .from("events")
      .select("*")
      .eq("is_published", true)
      .in("status", ["upcoming", "ongoing"])
      .order("event_date", { ascending: true })
      .limit(3),
    getVerifiedContributorCount(),
  ]);

  const projects = (projectsRes.data ?? []) as Project[];
  const transactions = (txRes.data ?? []) as FinancialTransaction[];
  const images = (imagesRes.data ?? []) as GalleryImage[];

  const verifiedBeneficiaries = projects.reduce(
    (sum, p) => sum + (p.beneficiaries_verified && p.beneficiaries_count ? p.beneficiaries_count : 0),
    0
  );

  return {
    settings,
    stats: {
      totalProjects: projects.length,
      verifiedBeneficiaries,
      activeVolunteers: membersRes.count ?? 0,
      financial: computeFinancialSummary(transactions, contributorCount),
    },
    featuredProjects: projects.slice(0, 3),
    recentImages: images,
    recentVideos: (videosRes.data ?? []) as VideoRecord[],
    announcements: (announcementsRes.data ?? []) as AnnouncementRecord[],
    upcomingEvents: (eventsRes.data ?? []) as EventRecord[],
    heroPhoto: images[0] ?? null,
  };
}

export async function getPublishedProjects(): Promise<Project[]> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from("projects")
    .select("*")
    .eq("is_published", true)
    .order("start_date", { ascending: false });
  return (data ?? []) as Project[];
}

export async function getProjectBySlug(slug: string) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return null;

  const { data: project } = await supabase
    .from("projects")
    .select("*")
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();

  if (!project) return null;

  const [imagesRes, videosRes, txRes, membersRes] = await Promise.all([
    supabase
      .from("gallery_images")
      .select("*")
      .eq("project_id", project.id)
      .eq("approval_status", "approved")
      .order("display_order", { ascending: true }),
    supabase
      .from("videos")
      .select("*")
      .eq("project_id", project.id)
      .eq("status", "published")
      .order("display_order", { ascending: true }),
    supabase
      .from("public_ledger_entries")
      .select("*")
      .eq("project_id", project.id)
      .order("transaction_date", { ascending: false }),
    supabase
      .from("project_members")
      .select("role_in_project, members(id, full_name, full_name_bn, avatar_url, current_role)")
      .eq("project_id", project.id),
  ]);

  const transactions = (txRes.data ?? []) as FinancialTransaction[];
  const financial = computeFinancialSummary(transactions, 0);

  return {
    project: project as Project,
    images: (imagesRes.data ?? []) as GalleryImage[],
    videos: (videosRes.data ?? []) as VideoRecord[],
    transactions,
    financial,
    volunteers: (membersRes.data ?? []).map((row) => {
      const m = (row as { members?: unknown }).members;
      const memberObj = Array.isArray(m) ? m[0] ?? null : m ?? null;
      return {
        role_in_project: String(row.role_in_project ?? "Volunteer"),
        members: memberObj as Pick<
          PublicMember,
          "id" | "full_name" | "full_name_bn" | "avatar_url" | "current_role"
        > | null,
      };
    }),
  };
}

export async function getPublicGallery() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { albums: [] as GalleryAlbum[], images: [] as GalleryImage[], projects: [] as Project[] };

  const [albumsRes, imagesRes, projectsRes] = await Promise.all([
    supabase
      .from("gallery_albums")
      .select("*")
      .eq("is_published", true)
      .order("album_year", { ascending: false }),
    supabase
      .from("gallery_images")
      .select("*")
      .eq("approval_status", "approved")
      .order("created_at", { ascending: false }),
    supabase
      .from("projects")
      .select("id, slug, title_en, title_bn")
      .eq("is_published", true),
  ]);

  return {
    albums: (albumsRes.data ?? []) as GalleryAlbum[],
    images: (imagesRes.data ?? []) as GalleryImage[],
    projects: (projectsRes.data ?? []) as Pick<Project, "id" | "slug" | "title_en" | "title_bn">[],
  };
}

export async function getPublicVideos() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { videos: [] as VideoRecord[], projects: [] as Pick<Project, "id" | "slug" | "title_en" | "title_bn">[] };

  const [videosRes, projectsRes] = await Promise.all([
    supabase
      .from("videos")
      .select("*")
      .eq("status", "published")
      .order("display_order", { ascending: true })
      .order("published_date", { ascending: false }),
    supabase.from("projects").select("id, slug, title_en, title_bn").eq("is_published", true),
  ]);

  return {
    videos: (videosRes.data ?? []) as VideoRecord[],
    projects: (projectsRes.data ?? []) as Pick<Project, "id" | "slug" | "title_en" | "title_bn">[],
  };
}

const PUBLIC_MEMBER_COLUMNS =
  "id, membership_id, full_name, full_name_bn, avatar_url, membership_category, current_role, current_role_bn, joining_date, status, is_leadership, leadership_tier, leadership_designation, leadership_designation_bn, leadership_rank, leadership_term, bio_en, bio_bn, social_links, show_membership_id_public, is_public_directory, created_at";

export async function getPublicLeadership(): Promise<PublicMember[]> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from("members")
    .select(PUBLIC_MEMBER_COLUMNS)
    .eq("is_leadership", true)
    .eq("is_public_directory", true)
    .in("status", ["active", "alumni"])
    .order("leadership_rank", { ascending: true });
  return (data ?? []) as PublicMember[];
}

export async function getPublicMembers(): Promise<PublicMember[]> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from("members")
    .select(PUBLIC_MEMBER_COLUMNS)
    .eq("is_public_directory", true)
    .in("status", ["active", "alumni"])
    .order("full_name", { ascending: true });
  return (data ?? []) as PublicMember[];
}

export async function getPublicMemberById(id: string): Promise<PublicMember | null> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return null;
  const { data } = await supabase
    .from("members")
    .select(PUBLIC_MEMBER_COLUMNS)
    .eq("id", id)
    .eq("is_public_directory", true)
    .in("status", ["active", "alumni"])
    .maybeSingle();
  return (data as PublicMember | null) ?? null;
}

export interface TransparencyDashboardData {
  summary: FinancialSummary;
  monthlySeries: MonthlyFinancialPoint[];
  projectBreakdown: ProjectFinancialBreakdown[];
  transactions: FinancialTransaction[];
  projects: Pick<Project, "id" | "slug" | "title_en" | "title_bn" | "budget_bdt">[];
  documents: DocumentRecord[];
  consentedDonors: Array<{
    id: string;
    donor_display_name: string;
    amount_bdt: number;
    donation_date: string;
    project_id: string | null;
  }>;
  donationInstructions: DonationInstructionsSettings;
}

export async function getTransparencyDashboardData(): Promise<TransparencyDashboardData> {
  const settings = await getPublicSettings();
  const supabase = await createServerSupabaseClient();

  if (!supabase) {
    return {
      summary: computeFinancialSummary([], 0),
      monthlySeries: [],
      projectBreakdown: [],
      transactions: [],
      projects: [],
      documents: [],
      consentedDonors: [],
      donationInstructions: settings.donationInstructions,
    };
  }

  const [txRes, projRes, docRes, contributorCount] = await Promise.all([
    supabase
      .from("public_ledger_entries")
      .select("*")
      .order("transaction_date", { ascending: false })
      .order("created_at", { ascending: false }),
    supabase
      .from("projects")
      .select("id, slug, title_en, title_bn, budget_bdt")
      .eq("is_published", true),
    supabase
      .from("documents")
      .select("*")
      .eq("is_public", true)
      .order("published_at", { ascending: false }),
    getVerifiedContributorCount(),
  ]);

  const transactions = (txRes.data ?? []) as FinancialTransaction[];
  const projects = (projRes.data ?? []) as Pick<
    Project,
    "id" | "slug" | "title_en" | "title_bn" | "budget_bdt"
  >[];

  // Fetch ONLY verified donations where donor consented AND organization approved public display (no transaction_reference!)
  let consentedDonors: TransparencyDashboardData["consentedDonors"] = [];
  const admin = createServiceRoleClient();
  if (admin) {
    const { data: pubDon } = await admin
      .from("donations")
      .select("id, donor_name, is_anonymous, amount_bdt, donation_date, project_id, visibility_preference, donor_consent_public, org_approved_public")
      .eq("verification_status", "verified")
      .eq("org_approved_public", true)
      .in("visibility_preference", ["public_named", "public_anonymous"])
      .order("donation_date", { ascending: false })
      .limit(30);

    consentedDonors = (pubDon ?? []).map((d) => ({
      id: d.id as string,
      donor_display_name:
        d.is_anonymous || d.visibility_preference !== "public_named" || !d.donor_consent_public
          ? "Anonymous Contributor"
          : (d.donor_name as string),
      amount_bdt: Number(d.amount_bdt),
      donation_date: d.donation_date as string,
      project_id: (d.project_id as string | null) ?? null,
    }));
  }

  return {
    summary: computeFinancialSummary(transactions, contributorCount),
    monthlySeries: computeMonthlySeries(transactions),
    projectBreakdown: computeProjectBreakdown(transactions, projects),
    transactions,
    projects,
    documents: (docRes.data ?? []) as DocumentRecord[],
    consentedDonors,
    donationInstructions: settings.donationInstructions,
  };
}
