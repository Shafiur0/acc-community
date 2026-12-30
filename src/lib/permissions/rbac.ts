import type { RoleCode } from "@/types/database";

export type AdminPermission =
  | "admin:access"
  | "projects:read"
  | "projects:write"
  | "gallery:write"
  | "videos:write"
  | "leadership:write"
  | "members:read"
  | "members:write"
  | "applications:review"
  | "finance:read"
  | "finance:write"
  | "finance:approve_high_value"
  | "reports:export"
  | "events:write"
  | "announcements:write"
  | "ai_knowledge:write"
  | "settings:write"
  | "users:manage"
  | "audit:read";

const ROLE_PERMISSIONS: Record<RoleCode, AdminPermission[]> = {
  super_admin: [
    "admin:access",
    "projects:read",
    "projects:write",
    "gallery:write",
    "videos:write",
    "leadership:write",
    "members:read",
    "members:write",
    "applications:review",
    "finance:read",
    "finance:write",
    "finance:approve_high_value",
    "reports:export",
    "events:write",
    "announcements:write",
    "ai_knowledge:write",
    "settings:write",
    "users:manage",
    "audit:read",
  ],
  president: [
    "admin:access",
    "projects:read",
    "projects:write",
    "gallery:write",
    "videos:write",
    "leadership:write",
    "members:read",
    "members:write",
    "applications:review",
    "finance:read",
    "finance:approve_high_value",
    "reports:export",
    "events:write",
    "announcements:write",
    "ai_knowledge:write",
    "settings:write",
    "audit:read",
  ],
  general_secretary: [
    "admin:access",
    "projects:read",
    "projects:write",
    "leadership:write",
    "members:read",
    "members:write",
    "applications:review",
    "finance:read",
    "reports:export",
    "events:write",
    "announcements:write",
    "ai_knowledge:write",
    "settings:write",
    "audit:read",
  ],
  treasurer: [
    "admin:access",
    "projects:read",
    "finance:read",
    "finance:write",
    "finance:approve_high_value",
    "reports:export",
    "audit:read",
  ],
  content_manager: [
    "admin:access",
    "projects:read",
    "projects:write",
    "gallery:write",
    "videos:write",
    "events:write",
    "announcements:write",
    "ai_knowledge:write",
  ],
  member: [],
  public_visitor: [],
};

export function hasPermission(roles: RoleCode[], permission: AdminPermission): boolean {
  return roles.some((role) => ROLE_PERMISSIONS[role]?.includes(permission));
}

export function getPrimaryRole(roles: RoleCode[]): RoleCode {
  const order: RoleCode[] = [
    "super_admin",
    "president",
    "general_secretary",
    "treasurer",
    "content_manager",
    "member",
    "public_visitor",
  ];
  for (const r of order) {
    if (roles.includes(r)) return r;
  }
  return "public_visitor";
}

export const ROLE_LABELS: Record<RoleCode, { en: string; bn: string }> = {
  super_admin: { en: "Super Admin", bn: "সুপার অ্যাডমিন" },
  president: { en: "President", bn: "সভাপতি" },
  general_secretary: { en: "General Secretary", bn: "সাধারণ সম্পাদক" },
  treasurer: { en: "Treasurer", bn: "কোষাধ্যক্ষ" },
  content_manager: { en: "Content Manager", bn: "কনটেন্ট ম্যানেজার" },
  member: { en: "Member", bn: "সদস্য" },
  public_visitor: { en: "Public Visitor", bn: "সাধারণ দর্শনার্থী" },
};
