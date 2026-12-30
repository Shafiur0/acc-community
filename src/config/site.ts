import type { ProjectCategory, ProjectStatus } from "@/types/database";

export const SITE_CONFIG = {
  name: "ACC Community",
  nameBn: "এসিসি কমিউনিটি",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://acccommunity.vercel.app",
  description:
    "ACC Community is a student-led social welfare and volunteer community in Bangladesh dedicated to transparent charity, Ramadan food distribution, and helping disadvantaged families.",
  location: "Bangladesh",
  currency: "BDT",
  currencySymbol: "৳",
  timezone: "Asia/Dhaka",
} as const;

export const DEVELOPER_INFO = {
  name: "Shafiur Rahman Shfim",
  role: "Platform Architect & Full-Stack Developer",
  roleBn: "প্ল্যাটফর্ম আর্কিটেক্ট ও ফুল-স্ট্যাক ডেভেলপার",
  photoUrl: "/images/developer-shafiur.jpg",
  portfolio: "https://shafiur-rahaman-shafim.vercel.app/",
  socials: [
    { label: "Portfolio", href: "https://shafiur-rahaman-shafim.vercel.app/", key: "globe" },
    { label: "GitHub", href: "https://github.com/Shafiur0", key: "github" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/shafiur-rahman-shafim/", key: "linkedin" },
    { label: "Facebook", href: "https://web.facebook.com/shafiurrahaman.shafim", key: "facebook" },
    { label: "Instagram", href: "https://www.instagram.com/shafiurshafim", key: "instagram" },
    { label: "X", href: "https://x.com/Shafiur792", key: "x" },
    { label: "YouTube", href: "https://www.youtube.com/@ShafiurRahmanShafim", key: "youtube" },
  ],
} as const;

export const PROJECT_CATEGORIES: Record<ProjectCategory, { en: string; bn: string }> = {
  ramadan_food_distribution: {
    en: "Ramadan Food Distribution",
    bn: "রমজান খাদ্য বিতরণ",
  },
  eid_clothing_distribution: {
    en: "Eid Clothing Distribution",
    bn: "ঈদ বস্ত্র বিতরণ",
  },
  emergency_assistance: {
    en: "Emergency Assistance",
    bn: "জরুরি সহায়তা",
  },
  educational_support: {
    en: "Educational Support",
    bn: "শিক্ষা সহায়তা",
  },
  community_development: {
    en: "Community Development",
    bn: "কমিউনিটি উন্নয়ন",
  },
  environmental_activities: {
    en: "Environmental Activities",
    bn: "পরিবেশ সুরক্ষা কার্যক্রম",
  },
  other_social_welfare: {
    en: "Other Social Welfare Initiatives",
    bn: "অন্যান্য সমাজকল্যাণমূলক উদ্যোগ",
  },
};

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, { en: string; bn: string }> = {
  planned: { en: "Planned", bn: "পরিকল্পিত" },
  ongoing: { en: "Ongoing", bn: "চলমান" },
  completed: { en: "Completed", bn: "সম্পন্ন" },
  cancelled: { en: "Cancelled", bn: "বাতিল" },
};

export const DONATION_METHOD_LABELS = {
  cash: { en: "Cash", bn: "নগদ" },
  bkash: { en: "bKash", bn: "বিকাশ" },
  nagad: { en: "Nagad", bn: "নগদ (মোবাইল)" },
  bank_transfer: { en: "Bank Transfer", bn: "ব্যাংক ট্রান্সফার" },
  other: { en: "Other", bn: "অন্যান্য" },
} as const;
