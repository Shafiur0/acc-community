"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Search, Users, Calendar } from "lucide-react";
import type { PublicMember } from "@/types/database";
import { useLocale } from "@/i18n/client";
import { formatDhakaDate, pickLocale } from "@/lib/utils/format";
import { Input, Select } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";

export function MembersDirectory({ members }: { members: PublicMember[] }) {
  const { locale, dict } = useLocale();
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const roles = useMemo(
    () => Array.from(new Set(members.map((m) => m.current_role))).sort(),
    [members]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return members.filter((m) => {
      if (roleFilter !== "all" && m.current_role !== roleFilter) return false;
      if (statusFilter !== "all" && m.status !== statusFilter) return false;
      if (!q) return true;
      return (
        m.full_name.toLowerCase().includes(q) ||
        (m.full_name_bn?.toLowerCase().includes(q) ?? false) ||
        (m.show_membership_id_public && m.membership_id?.toLowerCase().includes(q))
      );
    });
  }, [members, query, roleFilter, statusFilter]);

  return (
    <div>
      <div className="grid gap-3 rounded-2xl border border-line bg-surface p-4 sm:grid-cols-12">
        <div className="relative sm:col-span-6">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-ink-muted" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              locale === "bn" ? "সদস্যের নাম খুঁজুন..." : "Search members by name..."
            }
            className="pl-10"
          />
        </div>
        <div className="sm:col-span-3">
          <Select
            aria-label="Filter by role"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="all">{locale === "bn" ? "সকল ভূমিকা" : "All Roles"}</option>
            {roles.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </Select>
        </div>
        <div className="sm:col-span-3">
          <Select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">{locale === "bn" ? "সকল অবস্থা" : "All Statuses"}</option>
            <option value="active">{locale === "bn" ? "সক্রিয়" : "Active"}</option>
            <option value="alumni">{locale === "bn" ? "প্রাক্তন" : "Alumni"}</option>
          </Select>
        </div>
      </div>

      <div className="mt-8">
        {filtered.length === 0 ? (
          <EmptyState
            icon={Users}
            title={dict.common.noData}
            description={
              locale === "bn"
                ? "এখনো কোনো প্রকাশিত সদস্য তালিকা পাওয়া যায়নি।"
                : "No public member profiles match your filter yet."
            }
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((member) => (
              <Link key={member.id} href={`/members/${member.id}`} className="block">
                <Card className="h-full transition-colors hover:border-primary/40">
                  <CardContent className="flex items-start gap-4 p-5">
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-line bg-surface-tint">
                      {member.avatar_url ? (
                        <Image
                          src={member.avatar_url}
                          alt={pickLocale(locale, member.full_name, member.full_name_bn)}
                          fill
                          sizes="56px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-sm font-bold text-forest">
                          {member.full_name.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="truncate font-semibold text-ink">
                          {pickLocale(locale, member.full_name, member.full_name_bn)}
                        </h3>
                        <Badge variant={member.status === "active" ? "success" : "default"}>
                          {member.status}
                        </Badge>
                      </div>
                      <p className="mt-0.5 text-xs font-medium text-primary">
                        {pickLocale(locale, member.current_role, member.current_role_bn)}
                      </p>
                      <p className="mt-1 text-xs text-ink-muted">
                        {member.membership_category}
                        {member.show_membership_id_public && member.membership_id
                          ? ` · ${member.membership_id}`
                          : ""}
                      </p>
                      <p className="mt-2 inline-flex items-center gap-1 text-[11px] text-ink-muted">
                        <Calendar className="h-3 w-3" />
                        {locale === "bn" ? "যোগদান:" : "Joined"}{" "}
                        {formatDhakaDate(member.joining_date, locale)}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
