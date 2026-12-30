"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Search, Camera, Calendar, FolderKanban } from "lucide-react";
import type { GalleryAlbum, GalleryImage, Project } from "@/types/database";
import { useLocale } from "@/i18n/client";
import { formatDhakaDate, pickLocale } from "@/lib/utils/format";
import { Input, Select } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ModalDialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";

export function GalleryClient({
  albums,
  images,
  projects,
}: {
  albums: GalleryAlbum[];
  images: GalleryImage[];
  projects: Pick<Project, "id" | "slug" | "title_en" | "title_bn">[];
}) {
  const { locale, dict } = useLocale();
  const [query, setQuery] = useState("");
  const [selectedAlbum, setSelectedAlbum] = useState("all");
  const [selectedYear, setSelectedYear] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [activeImage, setActiveImage] = useState<GalleryImage | null>(null);

  const albumMap = useMemo(() => new Map(albums.map((a) => [a.id, a])), [albums]);
  const projectMap = useMemo(() => new Map(projects.map((p) => [p.id, p])), [projects]);

  const years = useMemo(() => {
    const set = new Set<number>();
    albums.forEach((a) => set.add(a.album_year));
    images.forEach((img) => set.add(new Date(img.created_at).getFullYear()));
    return Array.from(set).sort((a, b) => b - a);
  }, [albums, images]);

  const categories = useMemo(() => {
    return Array.from(new Set(albums.map((a) => a.category)));
  }, [albums]);

  const filteredImages = useMemo(() => {
    const q = query.trim().toLowerCase();
    return images.filter((img) => {
      const album = img.album_id ? albumMap.get(img.album_id) : undefined;
      if (selectedAlbum !== "all" && img.album_id !== selectedAlbum) return false;
      if (selectedCategory !== "all" && album?.category !== selectedCategory) return false;
      if (selectedYear !== "all") {
        const yr = album?.album_year ?? new Date(img.created_at).getFullYear();
        if (String(yr) !== selectedYear) return false;
      }
      if (!q) return true;
      return (
        (img.caption_en?.toLowerCase().includes(q) ?? false) ||
        (img.caption_bn?.toLowerCase().includes(q) ?? false) ||
        (album?.title_en.toLowerCase().includes(q) ?? false)
      );
    });
  }, [images, albumMap, query, selectedAlbum, selectedCategory, selectedYear]);

  const activeProject = activeImage?.project_id
    ? projectMap.get(activeImage.project_id)
    : undefined;

  return (
    <div>
      {/* Albums Strip */}
      {albums.length > 0 ? (
        <div className="mb-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedAlbum("all")}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              selectedAlbum === "all"
                ? "bg-forest text-white"
                : "border border-line bg-surface text-ink-secondary hover:bg-surface-subtle"
            }`}
          >
            {dict.common.all} ({images.length})
          </button>
          {albums.map((album) => (
            <button
              key={album.id}
              type="button"
              onClick={() => setSelectedAlbum(album.id)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                selectedAlbum === album.id
                  ? "bg-forest text-white"
                  : "border border-line bg-surface text-ink-secondary hover:bg-surface-subtle"
              }`}
            >
              {pickLocale(locale, album.title_en, album.title_bn)} · {album.album_year}
            </button>
          ))}
        </div>
      ) : null}

      {/* Search & Filters */}
      <div className="grid gap-3 rounded-2xl border border-line bg-surface p-4 sm:grid-cols-12">
        <div className="relative sm:col-span-6">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-ink-muted" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              locale === "bn" ? "ছবির ক্যাপশন বা অ্যালবাম খুঁজুন..." : "Search captions or albums..."
            }
            className="pl-10"
          />
        </div>
        <div className="sm:col-span-3">
          <Select
            aria-label="Filter by year"
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
          >
            <option value="all">{locale === "bn" ? "সকল বছর" : "All Years"}</option>
            {years.map((yr) => (
              <option key={yr} value={String(yr)}>
                {yr}
              </option>
            ))}
          </Select>
        </div>
        <div className="sm:col-span-3">
          <Select
            aria-label="Filter by category"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="all">{locale === "bn" ? "সকল বিভাগ" : "All Categories"}</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat.replace(/_/g, " ")}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {/* Image Masonry/Grid */}
      <div className="mt-8">
        {filteredImages.length === 0 ? (
          <EmptyState
            icon={Camera}
            title={dict.common.noData}
            description={dict.home.emptyGallery}
          />
        ) : (
          <div className="columns-1 gap-4 space-y-4 sm:columns-2 lg:columns-3">
            {filteredImages.map((img) => {
              const proj = img.project_id ? projectMap.get(img.project_id) : undefined;
              return (
                <figure
                  key={img.id}
                  className="break-inside-avoid overflow-hidden rounded-2xl border border-line bg-surface shadow-xs"
                >
                  <button
                    type="button"
                    onClick={() => setActiveImage(img)}
                    className="group relative block aspect-[4/3] w-full overflow-hidden bg-surface-subtle cursor-pointer"
                  >
                    <Image
                      src={img.thumbnail_url || img.image_url}
                      alt={pickLocale(locale, img.caption_en, img.caption_bn) || "ACC Community photo"}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </button>
                  <figcaption className="p-4">
                    <p className="text-sm font-medium text-ink">
                      {pickLocale(locale, img.caption_en, img.caption_bn) ||
                        (locale === "bn" ? "অনুমোদিত কমিউনিটি ছবি" : "Approved Community Photo")}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {formatDhakaDate(img.created_at, locale)}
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
                  </figcaption>
                </figure>
              );
            })}
          </div>
        )}
      </div>

      {/* Native Accessible Lightbox Modal */}
      <ModalDialog
        open={Boolean(activeImage)}
        onClose={() => setActiveImage(null)}
        title={
          activeImage
            ? pickLocale(locale, activeImage.caption_en, activeImage.caption_bn) || "Photo Preview"
            : "Photo Preview"
        }
        className="w-[min(94vw,56rem)]"
      >
        {activeImage ? (
          <div className="space-y-4">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-surface-subtle">
              <Image
                src={activeImage.image_url}
                alt={pickLocale(locale, activeImage.caption_en, activeImage.caption_bn) || "Community activity"}
                fill
                sizes="90vw"
                className="object-contain"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
              <div className="flex items-center gap-2 text-ink-muted">
                <Calendar className="h-4 w-4" />
                <span>{formatDhakaDate(activeImage.created_at, locale)}</span>
              </div>
              {activeProject ? (
                <Link href={`/projects/${activeProject.slug}`}>
                  <Badge variant="primary">
                    {pickLocale(locale, activeProject.title_en, activeProject.title_bn)}
                  </Badge>
                </Link>
              ) : null}
            </div>
          </div>
        ) : null}
      </ModalDialog>
    </div>
  );
}
