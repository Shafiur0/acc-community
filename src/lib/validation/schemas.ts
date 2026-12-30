import { z } from "zod";

export const volunteerApplicationSchema = z.object({
  full_name: z.string().trim().min(2, "Full name is required").max(120),
  email: z.string().trim().email("Please enter a valid email address").max(160),
  phone: z
    .string()
    .trim()
    .min(8, "Please provide a valid phone number")
    .max(25)
    .regex(/^[+0-9\s()-]+$/, "Invalid phone number format"),
  institution: z.string().trim().min(2, "Institution name is required").max(160),
  department: z.string().trim().min(2, "Department is required").max(120),
  skills: z.string().trim().min(3, "Please list your skills or areas of interest").max(600),
  motivation: z.string().trim().min(15, "Please share briefly why you want to join (at least 15 characters)").max(1500),
  availability: z.string().trim().min(2, "Please indicate your availability").max(200),
  consent_accepted: z.literal(true, {
    errorMap: () => ({ message: "You must accept the consent and privacy terms" }),
  }),
  // Honeypot anti-spam field (must remain empty)
  website_hp: z.string().max(0).optional(),
});

export const projectSchema = z.object({
  title_en: z.string().trim().min(3).max(160),
  title_bn: z.string().trim().max(160).optional().nullable(),
  slug: z.string().trim().min(2).max(100).regex(/^[a-z0-9-]+$/),
  summary_en: z.string().trim().min(10).max(400),
  summary_bn: z.string().trim().max(400).optional().nullable(),
  description_en: z.string().trim().min(20).max(10000),
  description_bn: z.string().trim().max(10000).optional().nullable(),
  objective_en: z.string().trim().max(2000).optional().nullable(),
  objective_bn: z.string().trim().max(2000).optional().nullable(),
  featured_image_url: z.string().url().optional().nullable().or(z.literal("")),
  location: z.string().trim().max(160).optional().nullable(),
  location_bn: z.string().trim().max(160).optional().nullable(),
  category: z.enum([
    "ramadan_food_distribution",
    "eid_clothing_distribution",
    "emergency_assistance",
    "educational_support",
    "community_development",
    "environmental_activities",
    "other_social_welfare",
  ]),
  status: z.enum(["planned", "ongoing", "completed", "cancelled"]),
  start_date: z.string().optional().nullable(),
  end_date: z.string().optional().nullable(),
  budget_bdt: z.coerce.number().min(0).max(1000000000),
  beneficiaries_count: z.coerce.number().int().min(0).max(10000000).optional().nullable(),
  beneficiaries_verified: z.boolean().default(false),
  is_featured: z.boolean().default(false),
  is_published: z.boolean().default(false),
});

export const donationSchema = z.object({
  donor_name: z.string().trim().min(2).max(120),
  is_anonymous: z.boolean().default(false),
  amount_bdt: z.coerce.number().positive("Amount must be greater than 0").max(100000000),
  donation_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  donation_method: z.enum(["cash", "bkash", "nagad", "bank_transfer", "other"]),
  project_id: z.string().uuid().optional().nullable().or(z.literal("")),
  transaction_reference: z.string().trim().max(120).optional().nullable(),
  visibility_preference: z.enum(["public_named", "public_anonymous", "private"]).default("public_anonymous"),
  donor_consent_public: z.boolean().default(false),
  org_approved_public: z.boolean().default(false),
  notes: z.string().trim().max(1000).optional().nullable(),
});

export const expenseSchema = z.object({
  title: z.string().trim().min(3).max(160),
  title_bn: z.string().trim().max(160).optional().nullable(),
  amount_bdt: z.coerce.number().positive("Amount must be greater than 0").max(100000000),
  expense_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  purpose: z.string().trim().min(5).max(1000),
  project_id: z.string().uuid().optional().nullable().or(z.literal("")),
  responsible_person: z.string().trim().min(2).max(120),
  receipt_storage_path: z.string().trim().max(500).optional().nullable(),
  notes: z.string().trim().max(1000).optional().nullable(),
});

export const ledgerAdjustmentSchema = z.object({
  original_transaction_id: z.string().uuid(),
  transaction_type: z.enum(["adjustment", "reversal"]),
  direction: z.enum(["credit", "debit"]),
  amount_bdt: z.coerce.number().positive().max(100000000),
  transaction_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  description: z.string().trim().min(10, "Provide a clear audit reason for this adjustment/reversal").max(500),
  project_id: z.string().uuid().optional().nullable().or(z.literal("")),
});

export const memberSchema = z.object({
  membership_id: z.string().trim().max(40).optional().nullable(),
  full_name: z.string().trim().min(2).max(120),
  full_name_bn: z.string().trim().max(120).optional().nullable(),
  avatar_url: z.string().url().optional().nullable().or(z.literal("")),
  membership_category: z.string().trim().min(2).max(80).default("General Member"),
  current_role: z.string().trim().min(2).max(80).default("Volunteer"),
  current_role_bn: z.string().trim().max(80).optional().nullable(),
  joining_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  status: z.enum(["active", "inactive", "pending", "alumni"]),
  is_leadership: z.boolean().default(false),
  leadership_tier: z.enum(["none", "executive", "committee"]).default("none"),
  leadership_designation: z.string().trim().max(100).optional().nullable(),
  leadership_designation_bn: z.string().trim().max(100).optional().nullable(),
  leadership_rank: z.coerce.number().int().min(1).max(999).default(100),
  leadership_term: z.string().trim().max(80).optional().nullable(),
  bio_en: z.string().trim().max(1000).optional().nullable(),
  bio_bn: z.string().trim().max(1000).optional().nullable(),
  show_membership_id_public: z.boolean().default(false),
  is_public_directory: z.boolean().default(true),
  email: z.string().email().optional().nullable().or(z.literal("")),
  phone: z.string().max(25).optional().nullable(),
  institution: z.string().max(160).optional().nullable(),
  department: z.string().max(120).optional().nullable(),
});

export const videoSchema = z.object({
  youtube_input: z.string().trim().min(11, "Enter a valid YouTube URL or 11-character Video ID"),
  title_en: z.string().trim().min(3).max(180),
  title_bn: z.string().trim().max(180).optional().nullable(),
  description_en: z.string().trim().max(2000).optional().nullable(),
  description_bn: z.string().trim().max(2000).optional().nullable(),
  project_id: z.string().uuid().optional().nullable().or(z.literal("")),
  published_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  display_order: z.coerce.number().int().min(0).max(9999).default(0),
  status: z.enum(["draft", "published", "archived"]).default("published"),
});

export const galleryAlbumSchema = z.object({
  title_en: z.string().trim().min(2).max(140),
  title_bn: z.string().trim().max(140).optional().nullable(),
  slug: z.string().trim().min(2).max(100).regex(/^[a-z0-9-]+$/),
  description_en: z.string().trim().max(600).optional().nullable(),
  description_bn: z.string().trim().max(600).optional().nullable(),
  category: z.string().trim().min(2).max(80),
  album_year: z.coerce.number().int().min(2015).max(2100),
  project_id: z.string().uuid().optional().nullable().or(z.literal("")),
  is_published: z.boolean().default(true),
});

export const eventSchema = z.object({
  title_en: z.string().trim().min(3).max(160),
  title_bn: z.string().trim().max(160).optional().nullable(),
  description_en: z.string().trim().min(10).max(3000),
  description_bn: z.string().trim().max(3000).optional().nullable(),
  event_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  event_time: z.string().trim().max(60).optional().nullable(),
  location: z.string().trim().min(2).max(160),
  location_bn: z.string().trim().max(160).optional().nullable(),
  registration_link: z.string().url().optional().nullable().or(z.literal("")),
  status: z.enum(["upcoming", "ongoing", "completed", "cancelled"]).default("upcoming"),
  is_published: z.boolean().default(true),
});

export const announcementSchema = z.object({
  title_en: z.string().trim().min(3).max(180),
  title_bn: z.string().trim().max(180).optional().nullable(),
  description_en: z.string().trim().min(10).max(3000),
  description_bn: z.string().trim().max(3000).optional().nullable(),
  publish_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  is_featured: z.boolean().default(false),
  expires_at: z.string().optional().nullable(),
  status: z.enum(["draft", "published", "archived"]).default("published"),
});

export const aiKnowledgeSchema = z.object({
  title_en: z.string().trim().min(3).max(160),
  title_bn: z.string().trim().max(160).optional().nullable(),
  category: z.string().trim().min(2).max(60),
  content_en: z.string().trim().min(10).max(4000),
  content_bn: z.string().trim().max(4000).optional().nullable(),
  source_path: z.string().trim().max(200).optional().nullable(),
  is_published: z.boolean().default(true),
});

export const chatbotRequestSchema = z.object({
  message: z.string().trim().min(1, "Please enter a question").max(600, "Question is too long"),
  locale: z.enum(["en", "bn"]).default("en"),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().max(800),
      })
    )
    .max(8)
    .default([]),
});
