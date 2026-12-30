"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FolderKanban,
  Images,
  PlayCircle,
  Award,
  Users,
  UserPlus,
  Wallet,
  Receipt,
  BookOpen,
  FileBarChart2,
  CalendarDays,
  Megaphone,
  Bot,
  Settings,
  Shield,
  History,
  Menu,
  X,
  LogOut,
  ExternalLink,
} from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";
import { Badge } from "@/components/ui/badge";
import { hasPermission, ROLE_LABELS, type AdminPermission } from "@/lib/permissions/rbac";
import type { RoleCode } from "@/types/database";
import { cn } from "@/lib/utils/format";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  permission: AdminPermission;
}

const ADMIN_NAV: NavItem[] = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard, permission: "admin:access" },
  { href: "/admin/projects", label: "Projects", icon: FolderKanban, permission: "projects:read" },
  { href: "/admin/gallery", label: "Gallery", icon: Images, permission: "gallery:write" },
  { href: "/admin/videos", label: "YouTube Videos", icon: PlayCircle, permission: "videos:write" },
  { href: "/admin/leadership", label: "Leadership", icon: Award, permission: "leadership:write" },
  { href: "/admin/members", label: "Members", icon: Users, permission: "members:read" },
  { href: "/admin/applications", label: "Applications", icon: UserPlus, permission: "applications:review" },
  { href: "/admin/finance/donations", label: "Donations", icon: Wallet, permission: "finance:read" },
  { href: "/admin/finance/expenses", label: "Expenses", icon: Receipt, permission: "finance:read" },
  { href: "/admin/finance/ledger", label: "Financial Ledger", icon: BookOpen, permission: "finance:read" },
  { href: "/admin/reports", label: "Reports", icon: FileBarChart2, permission: "reports:export" },
  { href: "/admin/events", label: "Events", icon: CalendarDays, permission: "events:write" },
  { href: "/admin/announcements", label: "Announcements", icon: Megaphone, permission: "announcements:write" },
  { href: "/admin/ai-knowledge", label: "AI Knowledge", icon: Bot, permission: "ai_knowledge:write" },
  { href: "/admin/settings", label: "Website Settings", icon: Settings, permission: "settings:write" },
  { href: "/admin/users", label: "Users & Roles", icon: Shield, permission: "users:manage" },
  { href: "/admin/audit-logs", label: "Audit Logs", icon: History, permission: "audit:read" },
];

export function AdminShell({
  userEmail,
  userName,
  roles,
  primaryRole,
  children,
}: {
  userEmail: string;
  userName: string;
  roles: RoleCode[];
  primaryRole: RoleCode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const visibleNav = ADMIN_NAV.filter((item) => hasPermission(roles, item.permission));

  const sidebarContent = (
    <div className="flex h-full flex-col bg-forest text-white">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
        <Link href="/admin/dashboard" onClick={() => setDrawerOpen(false)}>
          <BrandLogo inverted showSubtitle={false} />
        </Link>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          aria-label="Close sidebar"
          className="rounded-lg p-1 text-mint/80 hover:bg-white/10 lg:hidden cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav aria-label="Admin navigation" className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
        {visibleNav.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setDrawerOpen(false)}
              className={cn(
                "flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium transition-colors",
                active
                  ? "bg-primary text-white shadow-xs"
                  : "text-mint/80 hover:bg-white/8 hover:text-white"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-3.5 text-xs">
        <div className="truncate font-semibold text-white">{userName}</div>
        <div className="truncate text-[11px] text-mint/70">{userEmail}</div>
        <div className="mt-2">
          <Badge variant="gold" className="bg-gold/20 text-gold border-gold/40 text-[10px]">
            {ROLE_LABELS[primaryRole].en}
          </Badge>
        </div>
        <div className="mt-3 flex items-center gap-2">
          <Link
            href="/"
            className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-[11px] font-medium text-mint hover:bg-white/10"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Public Site
          </Link>
          <form action="/auth/logout" method="POST">
            <button
              type="submit"
              aria-label="Sign out"
              className="inline-flex items-center justify-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-[11px] font-medium text-mint hover:bg-danger/30 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-page">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{sidebarContent}</aside>

      {/* Mobile Sidebar Overlay */}
      {drawerOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64 shrink-0">{sidebarContent}</div>
          <div
            className="flex-1 bg-forest/50 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
        </div>
      ) : null}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-surface px-4 lg:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open admin menu"
              className="rounded-lg border border-line p-1.5 text-ink lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-semibold text-ink">
              ACC Community Administration
            </span>
          </div>
          <span className="text-xs text-ink-muted">Asia/Dhaka · BDT (৳)</span>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
