export type RoleCode =
  | "super_admin"
  | "president"
  | "general_secretary"
  | "treasurer"
  | "content_manager"
  | "member"
  | "public_visitor";

export type Locale = "en" | "bn";

export type ProjectCategory =
  | "ramadan_food_distribution"
  | "eid_clothing_distribution"
  | "emergency_assistance"
  | "educational_support"
  | "community_development"
  | "environmental_activities"
  | "other_social_welfare";

export type ProjectStatus = "planned" | "ongoing" | "completed" | "cancelled";

export type MemberStatus = "active" | "inactive" | "pending" | "alumni";

export type LeadershipTier = "none" | "executive" | "committee";

export type DonationMethod = "cash" | "bkash" | "nagad" | "bank_transfer" | "other";

export type DonationVerificationStatus = "pending" | "verified" | "rejected";

export type DonationVisibility = "public_named" | "public_anonymous" | "private";

export type ExpenseVerificationStatus =
  | "pending"
  | "awaiting_second_approval"
  | "verified"
  | "rejected";

export type LedgerTransactionType = "donation" | "expense" | "adjustment" | "reversal";
export type LedgerDirection = "credit" | "debit";

export interface Profile {
  id: string;
  full_name: string;
  full_name_bn: string | null;
  avatar_url: string | null;
  preferred_locale: Locale;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface RoleRecord {
  id: string;
  code: RoleCode;
  name_en: string;
  name_bn: string;
  description: string | null;
  priority: number;
}

export interface MemberSocialLinks {
  facebook?: string;
  linkedin?: string;
  github?: string;
  instagram?: string;
  x?: string;
  website?: string;
}

export interface PublicMember {
  id: string;
  membership_id: string | null;
  full_name: string;
  full_name_bn: string | null;
  avatar_url: string | null;
  membership_category: string;
  current_role: string;
  current_role_bn: string | null;
  joining_date: string;
  status: MemberStatus;
  is_leadership: boolean;
  leadership_tier: LeadershipTier;
  leadership_designation: string | null;
  leadership_designation_bn: string | null;
  leadership_rank: number;
  leadership_term: string | null;
  bio_en: string | null;
  bio_bn: string | null;
  social_links: MemberSocialLinks;
  show_membership_id_public: boolean;
  is_public_directory: boolean;
  created_at: string;
}

export interface AdminMember extends PublicMember {
  profile_id: string | null;
  email: string | null;
  phone: string | null;
  institution: string | null;
  department: string | null;
  private_address: string | null;
  updated_at: string;
}

export interface ProjectTimelineItem {
  date: string;
  title_en: string;
  title_bn?: string;
  description_en: string;
  description_bn?: string;
}

export interface Project {
  id: string;
  slug: string;
  title_en: string;
  title_bn: string | null;
  summary_en: string;
  summary_bn: string | null;
  description_en: string;
  description_bn: string | null;
  objective_en: string | null;
  objective_bn: string | null;
  featured_image_url: string | null;
  location: string | null;
  location_bn: string | null;
  category: ProjectCategory;
  status: ProjectStatus;
  start_date: string | null;
  end_date: string | null;
  budget_bdt: number;
  beneficiaries_count: number | null;
  beneficiaries_verified: boolean;
  activity_timeline: ProjectTimelineItem[];
  is_featured: boolean;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface Donation {
  id: string;
  donor_name: string;
  is_anonymous: boolean;
  amount_bdt: number;
  donation_date: string;
  donation_method: DonationMethod;
  project_id: string | null;
  transaction_reference: string | null;
  verification_status: DonationVerificationStatus;
  visibility_preference: DonationVisibility;
  donor_consent_public: boolean;
  org_approved_public: boolean;
  notes: string | null;
  created_by: string | null;
  verified_by: string | null;
  verified_at: string | null;
  created_at: string;
}

export interface Expense {
  id: string;
  title: string;
  title_bn: string | null;
  amount_bdt: number;
  expense_date: string;
  purpose: string;
  project_id: string | null;
  responsible_person: string;
  receipt_storage_path: string | null;
  requires_two_person_approval: boolean;
  verification_status: ExpenseVerificationStatus;
  approved_by: string | null;
  second_approved_by: string | null;
  approved_at: string | null;
  notes: string | null;
  created_by: string | null;
  created_at: string;
}

export interface FinancialTransaction {
  id: string;
  transaction_code: string;
  transaction_type: LedgerTransactionType;
  direction: LedgerDirection;
  amount_bdt: number;
  transaction_date: string;
  project_id: string | null;
  donation_id?: string | null;
  expense_id?: string | null;
  original_transaction_id: string | null;
  description: string;
  status: "verified" | "reversed" | "adjustment";
  is_published: boolean;
  created_by?: string | null;
  verified_by?: string | null;
  created_at: string;
}

export interface GalleryAlbum {
  id: string;
  slug: string;
  title_en: string;
  title_bn: string | null;
  description_en: string | null;
  description_bn: string | null;
  category: string;
  album_year: number;
  project_id: string | null;
  cover_image_url: string | null;
  is_published: boolean;
  created_at: string;
}

export interface GalleryImage {
  id: string;
  album_id: string | null;
  project_id: string | null;
  storage_path: string;
  image_url: string;
  thumbnail_url: string | null;
  caption_en: string | null;
  caption_bn: string | null;
  approval_status: "pending" | "approved" | "rejected";
  dignity_consent_verified: boolean;
  display_order: number;
  created_at: string;
}

export interface VideoRecord {
  id: string;
  youtube_video_id: string;
  title_en: string;
  title_bn: string | null;
  description_en: string | null;
  description_bn: string | null;
  thumbnail_url: string;
  project_id: string | null;
  published_date: string;
  display_order: number;
  status: "draft" | "published" | "archived";
  created_at: string;
}

export interface EventRecord {
  id: string;
  title_en: string;
  title_bn: string | null;
  description_en: string;
  description_bn: string | null;
  event_date: string;
  event_time: string | null;
  location: string;
  location_bn: string | null;
  featured_image_url: string | null;
  registration_link: string | null;
  status: "upcoming" | "ongoing" | "completed" | "cancelled";
  is_published: boolean;
  created_at: string;
}

export interface AnnouncementRecord {
  id: string;
  title_en: string;
  title_bn: string | null;
  description_en: string;
  description_bn: string | null;
  publish_date: string;
  is_featured: boolean;
  expires_at: string | null;
  status: "draft" | "published" | "archived";
  created_at: string;
}

export interface VolunteerApplication {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  institution: string;
  department: string;
  skills: string;
  motivation: string;
  availability: string;
  consent_accepted: boolean;
  status: "pending" | "approved" | "rejected";
  review_notes: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  converted_member_id: string | null;
  created_at: string;
}

export interface DocumentRecord {
  id: string;
  title_en: string;
  title_bn: string | null;
  document_type:
    | "monthly_report"
    | "project_report"
    | "ramadan_report"
    | "annual_report"
    | "audit"
    | "policy";
  reporting_period: string | null;
  project_id: string | null;
  storage_path: string | null;
  file_url: string | null;
  is_public: boolean;
  published_at: string | null;
  created_at: string;
}

export interface AiKnowledgeRecord {
  id: string;
  title_en: string;
  title_bn: string | null;
  category: string;
  content_en: string;
  content_bn: string | null;
  source_path: string | null;
  is_published: boolean;
  updated_at: string;
}

export interface AuditLogRecord {
  id: string;
  actor_id: string | null;
  actor_email: string | null;
  actor_role: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  old_values: Record<string, unknown> | null;
  new_values: Record<string, unknown> | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface OrganizationProfileSettings {
  name_en: string;
  name_bn: string;
  tagline_en: string;
  tagline_bn: string;
  story_en: string;
  story_bn: string;
  mission_en: string;
  mission_bn: string;
  vision_en: string;
  vision_bn: string;
  commitment_en: string;
  commitment_bn: string;
  location_en: string;
  location_bn: string;
  founding_date?: string;
  timeline: Array<{
    year: string;
    title_en: string;
    title_bn?: string;
    description_en: string;
    description_bn?: string;
  }>;
}

export interface ContactInfoSettings {
  email: string;
  phone: string;
  address_en: string;
  address_bn: string;
  facebook?: string;
  youtube?: string;
  instagram?: string;
}

export interface DonationInstructionsSettings {
  enabled: boolean;
  notice_en: string;
  notice_bn: string;
  channels: Array<{
    method: string;
    label: string;
    details: string;
  }>;
}

export interface FinanceGovernanceSettings {
  currency: "BDT";
  currency_symbol: "৳";
  timezone: "Asia/Dhaka";
  high_value_expense_threshold_bdt: number;
}
