"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Search,
  FolderKanban,
  Calendar,
  MapPin,
  ArrowRight,
  Users,
} from "lucide-react";
import type { Project, ProjectCategory, ProjectStatus } from "@/types/database";
import { useLocale } from "@/i18n/client";
import { PROJECT_CATEGORIES, PROJECT_STATUS_LABELS } from "@/config/site";
import { formatBDT, formatDhakaDate, pickLocale } from "@/lib/utils/format";
import { Input, Select } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";

export function ProjectsDirectory({ projects }: { projects: Project[] }) {
  const { locale, dict } = useLocale();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [status, setStatus] = useState<string>("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (category !== "all" && p.category !== category) return false;
      if (status !== "all" && p.status !== status) return false;
      if (!q) return true;
      return (
        p.title_en.toLowerCase().includes(q) ||
        (p.title_bn?.toLowerCase().includes(q) ?? false) ||
        p.summary_en.toLowerCase().includes(q) ||
        (p.location?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [projects, query, category, status]);

  return (
    <div>
      {/* Filters */}
      <div className="grid gap-3 rounded-2xl border border-line bg-surface p-4 sm:grid-cols-12">
        <div className="relative sm:col-span-6">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-ink-muted" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              locale === "bn" ? "প্রকল্পের নাম বা স্থান খুঁজুন..." : "Search projects by title or location..."
            }
            className="pl-10"
          />
        </div>
        <div className="sm:col-span-3">
          <Select
            aria-label="Filter by category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="all">{dict.common.all}</option>
            {(Object.keys(PROJECT_CATEGORIES) as ProjectCategory[]).map((cat) => (
              <option key={cat} value={cat}>
                {PROJECT_CATEGORIES[cat][locale]}
              </option>
            ))}
          </Select>
        </div>
        <div className="sm:col-span-3">
          <Select
            aria-label="Filter by status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="all">{dict.common.all}</option>
            {(Object.keys(PROJECT_STATUS_LABELS) as ProjectStatus[]).map((st) => (
              <option key={st} value={st}>
                {PROJECT_STATUS_LABELS[st][locale]}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {/* Directory Grid */}
      <div className="mt-8">
        {filtered.length === 0 ? (
          <EmptyState
            icon={FolderKanban}
            title={dict.common.noData}
            description={dict.home.emptyProjects}
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((project) => (
              <Card key={project.id} className="flex flex-col overflow-hidden">
                <div className="relative aspect-[16/10] bg-surface-subtle">
                  {project.featured_image_url ? (
                    <Image
                      src={project.featured_image_url}
                      alt={pickLocale(locale, project.title_en, project.title_bn)}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-ink-muted">
                      <FolderKanban className="h-10 w-10 opacity-40" />
                    </div>
                  )}
                  <div className="absolute left-3 top-3">
                    <Badge
                      variant={
                        project.status === "completed"
                          ? "success"
                          : project.status === "ongoing"
                          ? "gold"
                          : project.status === "cancelled"
                          ? "danger"
                          : "default"
                      }
                    >
                      {PROJECT_STATUS_LABELS[project.status][locale]}
                    </Badge>
                  </div>
                </div>
                <CardContent className="flex flex-1 flex-col pt-5">
                  <div className="text-xs font-semibold text-primary">
                    {PROJECT_CATEGORIES[project.category][locale]}
                  </div>
                  <h2 className="mt-1.5 text-lg font-bold text-ink">
                    {pickLocale(locale, project.title_en, project.title_bn)}
                  </h2>
                  <p className="mt-2 line-clamp-3 text-sm text-ink-secondary">
                    {pickLocale(locale, project.summary_en, project.summary_bn)}
                  </p>

                  <div className="mt-4 space-y-1.5 border-t border-line pt-3 text-xs text-ink-muted">
                    <div className="flex items-center justify-between">
                      <span>{locale === "bn" ? "বাজেট" : "Planned Budget"}</span>
                      <span className="font-semibold text-ink">
                        {formatBDT(project.budget_bdt, locale)}
                      </span>
                    </div>
                    {project.beneficiaries_verified && project.beneficiaries_count ? (
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1">
                          <Users className="h-3.5 w-3.5 text-primary" />
                          {locale === "bn" ? "যাচাইকৃত উপকারভোগী" : "Verified Beneficiaries"}
                        </span>
                        <span className="font-semibold text-success">
                          {project.beneficiaries_count.toLocaleString()}
                        </span>
                      </div>
                    ) : null}
                  </div>

                  <div className="mt-3 flex flex-wrap gap-3 text-xs text-ink-muted">
                    {project.start_date ? (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {formatDhakaDate(project.start_date, locale)}
                      </span>
                    ) : null}
                    {project.location ? (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" />
                        {pickLocale(locale, project.location, project.location_bn)}
                      </span>
                    ) : null}
                  </div>

                  <div className="mt-auto pt-5">
                    <Link
                      href={`/projects/${project.slug}`}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-forest"
                    >
                      {dict.home.viewDetails}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
