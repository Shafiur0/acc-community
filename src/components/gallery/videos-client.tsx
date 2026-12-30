"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Search, PlayCircle, Calendar, FolderKanban } from "lucide-react";
import type { Project, VideoRecord } from "@/types/database";
import { useLocale } from "@/i18n/client";
import { formatDhakaDate, pickLocale } from "@/lib/utils/format";
import { Input, Select } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";

export function VideosClient({
  videos,
  projects,
}: {
  videos: VideoRecord[];
  projects: Pick<Project, "id" | "slug" | "title_en" | "title_bn">[];
}) {
  const { locale, dict } = useLocale();
  const [query, setQuery] = useState("");
  const [projectId, setProjectId] = useState("all");

  const projectMap = useMemo(() => new Map(projects.map((p) => [p.id, p])), [projects]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return videos.filter((v) => {
      if (projectId !== "all" && v.project_id !== projectId) return false;
      if (!q) return true;
      return (
        v.title_en.toLowerCase().includes(q) ||
        (v.title_bn?.toLowerCase().includes(q) ?? false) ||
        (v.description_en?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [videos, query, projectId]);

  return (
    <div>
      <div className="grid gap-3 rounded-2xl border border-line bg-surface p-4 sm:grid-cols-12">
        <div className="relative sm:col-span-8">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-ink-muted" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              locale === "bn" ? "ভিডিওর শিরোনাম খুঁজুন..." : "Search videos by title or topic..."
            }
            className="pl-10"
          />
        </div>
        <div className="sm:col-span-4">
          <Select
            aria-label="Filter by project"
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
          >
            <option value="all">{locale === "bn" ? "সকল প্রকল্প" : "All Projects"}</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {pickLocale(locale, p.title_en, p.title_bn)}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="mt-8">
        {filtered.length === 0 ? (
          <EmptyState
            icon={PlayCircle}
            title={dict.common.noData}
            description={dict.home.emptyVideos}
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((vid) => {
              const proj = vid.project_id ? projectMap.get(vid.project_id) : undefined;
              return (
                <Card key={vid.id} className="flex flex-col overflow-hidden">
                  <div className="aspect-video bg-forest">
                    <iframe
                      src={`https://www.youtube-nocookie.com/embed/${vid.youtube_video_id}`}
                      title={pickLocale(locale, vid.title_en, vid.title_bn)}
                      loading="lazy"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="h-full w-full border-0"
                    />
                  </div>
                  <CardContent className="flex flex-1 flex-col pt-4">
                    <h2 className="text-base font-bold text-ink">
                      {pickLocale(locale, vid.title_en, vid.title_bn)}
                    </h2>
                    {vid.description_en ? (
                      <p className="mt-2 line-clamp-3 text-sm text-ink-secondary">
                        {pickLocale(locale, vid.description_en, vid.description_bn)}
                      </p>
                    ) : null}
                    <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4 text-xs text-ink-muted">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {formatDhakaDate(vid.published_date, locale)}
                      </span>
                      {proj ? (
                        <Link
                          href={`/projects/${proj.slug}`}
                          className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                        >
                          <FolderKanban className="h-3.5 w-3.5" />
                          {pickLocale(locale, proj.title_en, proj.title_bn)}
                        </Link>
                      ) : null}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
