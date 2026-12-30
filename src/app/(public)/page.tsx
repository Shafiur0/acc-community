import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  FolderKanban,
  Users,
  Wallet,
  TrendingDown,
  HeartHandshake,
  ShieldCheck,
  Calendar,
  MapPin,
  Camera,
  PlayCircle,
  Megaphone,
  CheckCircle2,
} from "lucide-react";
import { getHomePageData } from "@/lib/data/public";
import { getServerDictionary } from "@/i18n/server";
import { formatBDT, formatDhakaDate, pickLocale } from "@/lib/utils/format";
import { PROJECT_CATEGORIES, PROJECT_STATUS_LABELS } from "@/config/site";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";

export const revalidate = 60;

export default async function HomePage() {
  const [{ locale, dict }, data] = await Promise.all([
    getServerDictionary(),
    getHomePageData(),
  ]);

  const { stats, featuredProjects, recentImages, recentVideos, announcements, settings, heroPhoto } =
    data;

  const statItems = [
    {
      label: dict.stats.totalProjects,
      value: stats.totalProjects > 0 ? stats.totalProjects.toLocaleString() : "0",
      hasData: stats.totalProjects > 0,
      icon: FolderKanban,
    },
    {
      label: dict.stats.peopleHelped,
      value:
        stats.verifiedBeneficiaries > 0
          ? stats.verifiedBeneficiaries.toLocaleString()
          : "0",
      hasData: stats.verifiedBeneficiaries > 0,
      icon: Users,
    },
    {
      label: dict.stats.totalDonations,
      value: formatBDT(stats.financial.totalDonationsBdt, locale),
      hasData: stats.financial.totalDonationsBdt > 0,
      icon: Wallet,
    },
    {
      label: dict.stats.totalExpenditure,
      value: formatBDT(stats.financial.totalExpensesBdt, locale),
      hasData: stats.financial.totalExpensesBdt > 0,
      icon: TrendingDown,
    },
    {
      label: dict.stats.activeVolunteers,
      value: stats.activeVolunteers > 0 ? stats.activeVolunteers.toLocaleString() : "0",
      hasData: stats.activeVolunteers > 0,
      icon: HeartHandshake,
    },
  ];

  return (
    <div>
      {/* Featured Announcements Strip (only if published announcements exist) */}
      {announcements.length > 0 ? (
        <div className="border-b border-line bg-surface-tint/70">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-sm sm:px-6 lg:px-8">
            <div className="flex items-center gap-2 text-forest">
              <Megaphone className="h-4 w-4 shrink-0 text-primary" />
              <span className="font-semibold">
                {pickLocale(locale, announcements[0].title_en, announcements[0].title_bn)}
              </span>
              <span className="hidden text-ink-secondary md:inline">
                — {pickLocale(locale, announcements[0].description_en, announcements[0].description_bn).slice(0, 120)}
              </span>
            </div>
            <span className="text-xs text-ink-muted">
              {formatDhakaDate(announcements[0].publish_date, locale)}
            </span>
          </div>
        </div>
      ) : null}

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-line bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <Badge variant="primary" className="mb-5">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>{dict.hero.badge}</span>
              </Badge>
              <h1 className="max-w-2xl text-4xl font-extrabold tracking-tight text-forest dark:text-white sm:text-5xl lg:text-[3.25rem] lg:leading-[1.12]">
                {dict.hero.headline}
              </h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-ink-secondary sm:text-lg">
                {dict.hero.subtext}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Button asChild size="lg" variant="primary">
                  <Link href="/projects">
                    {dict.hero.primaryCta}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href="/volunteer">{dict.hero.secondaryCta}</Link>
                </Button>
              </div>

              <div className="mt-8 flex items-start gap-2.5 text-xs text-ink-muted">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                <span>{dict.hero.verifiedNote}</span>
              </div>
            </div>

            {/* Authentic Hero Media Frame */}
            <div className="lg:col-span-5">
              {heroPhoto ? (
                <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-line bg-surface-subtle shadow-lg">
                  <Image
                    src={heroPhoto.image_url}
                    alt={pickLocale(locale, heroPhoto.caption_en, heroPhoto.caption_bn) || "ACC Community activity"}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="object-cover"
                  />
                  {heroPhoto.caption_en ? (
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-forest/90 via-forest/50 to-transparent p-5 text-white">
                      <p className="text-sm font-medium">
                        {pickLocale(locale, heroPhoto.caption_en, heroPhoto.caption_bn)}
                      </p>
                    </div>
                  ) : null}
                </div>
              ) : (
                <div className="relative overflow-hidden rounded-3xl border border-line bg-forest p-8 text-white shadow-lg">
                  <div className="flex items-center justify-between border-b border-white/15 pb-4">
                    <span className="text-xs font-semibold text-gold">
                      ACC Community · Bangladesh
                    </span>
                    <Badge variant="gold">
                      {locale === "bn" ? "যাচাইকৃত প্ল্যাটফর্ম" : "Verified Platform"}
                    </Badge>
                  </div>
                  <div className="mt-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-gold">
                    <Camera className="h-6 w-6" />
                  </div>
                  <h2 className="mt-4 text-xl font-bold">{dict.hero.photoEmptyTitle}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-mint/85">
                    {dict.hero.photoEmptyDesc}
                  </p>
                  <div className="mt-6 grid grid-cols-2 gap-3 border-t border-white/15 pt-5 text-xs">
                    <div className="rounded-xl bg-white/8 p-3">
                      <div className="text-mint/75">{dict.home.availableBalance}</div>
                      <div className="mt-1 text-base font-bold text-gold">
                        {formatBDT(stats.financial.availableBalanceBdt, locale)}
                      </div>
                    </div>
                    <div className="rounded-xl bg-white/8 p-3">
                      <div className="text-mint/75">{dict.stats.totalProjects}</div>
                      <div className="mt-1 text-base font-bold text-white">
                        {stats.totalProjects}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Impact Statistics */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              {dict.stats.sectionTitle}
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-ink-muted">
              {dict.stats.sectionSubtitle}
            </p>
          </div>
          <Link
            href="/transparency"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-forest"
          >
            {dict.home.openDashboard}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {statItems.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.label} className="p-5">
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-tint text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="h-2 w-2 rounded-full bg-gold" aria-hidden="true" />
                </div>
                <div className="mt-4 text-2xl font-extrabold tracking-tight text-ink">
                  {item.value}
                </div>
                <div className="mt-1 text-sm font-medium text-ink-secondary">
                  {item.label}
                </div>
                <div className="mt-2 text-[11px] text-ink-muted">
                  {item.hasData ? dict.stats.verifiedOnly : dict.stats.noRecords}
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* About ACC Community */}
      <section className="border-y border-line bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <Badge variant="primary">{dict.home.aboutEyebrow}</Badge>
              <h2 className="mt-4 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                {dict.home.aboutTitle}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
                {pickLocale(
                  locale,
                  settings.organization.story_en,
                  settings.organization.story_bn
                )}
              </p>
              <div className="mt-6">
                <Button asChild variant="secondary">
                  <Link href="/about">
                    {dict.home.readMoreAbout}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              <Card className="bg-page p-6">
                <h3 className="text-base font-bold text-forest dark:text-mint">
                  {dict.about.mission}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
                  {pickLocale(
                    locale,
                    settings.organization.mission_en,
                    settings.organization.mission_bn
                  )}
                </p>
              </Card>
              <Card className="bg-page p-6">
                <h3 className="text-base font-bold text-forest dark:text-mint">
                  {dict.about.vision}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
                  {pickLocale(
                    locale,
                    settings.organization.vision_en,
                    settings.organization.vision_bn
                  )}
                </p>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Projects */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              {dict.home.featuredProjectsTitle}
            </h2>
            <p className="mt-2 text-sm text-ink-muted">
              {dict.home.featuredProjectsSubtitle}
            </p>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/projects">{dict.home.viewAllProjects}</Link>
          </Button>
        </div>

        <div className="mt-8">
          {featuredProjects.length === 0 ? (
            <EmptyState
              icon={FolderKanban}
              title={dict.stats.noRecords}
              description={dict.home.emptyProjects}
              action={
                <Button asChild variant="secondary" size="sm">
                  <Link href="/volunteer">{dict.nav.volunteerCta}</Link>
                </Button>
              }
            />
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featuredProjects.map((project) => (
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
                            : "default"
                        }
                      >
                        {PROJECT_STATUS_LABELS[project.status][locale]}
                      </Badge>
                    </div>
                  </div>
                  <CardContent className="flex flex-1 flex-col pt-5">
                    <div className="text-xs font-medium text-primary">
                      {PROJECT_CATEGORIES[project.category][locale]}
                    </div>
                    <h3 className="mt-1.5 text-lg font-bold text-ink">
                      {pickLocale(locale, project.title_en, project.title_bn)}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-sm text-ink-secondary">
                      {pickLocale(locale, project.summary_en, project.summary_bn)}
                    </p>
                    <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-ink-muted">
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
      </section>

      {/* Financial Transparency Preview */}
      <section className="bg-forest py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <Badge variant="gold" className="bg-gold/20 text-gold border-gold/40">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>{locale === "bn" ? "নিরীক্ষাযোগ্য খতিয়ান" : "Auditable Ledger"}</span>
              </Badge>
              <h2 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
                {dict.home.transparencyTitle}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-mint/85">
                {dict.home.transparencySubtitle}
              </p>
              <div className="mt-6">
                <Button asChild variant="gold">
                  <Link href="/transparency">
                    {dict.home.openDashboard}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              <div className="rounded-2xl border border-white/15 bg-white/8 p-5">
                <div className="text-xs font-medium text-mint/80">
                  {dict.home.totalCollected}
                </div>
                <div className="mt-2 text-2xl font-extrabold text-white">
                  {formatBDT(stats.financial.totalDonationsBdt, locale)}
                </div>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/8 p-5">
                <div className="text-xs font-medium text-mint/80">
                  {dict.home.totalSpent}
                </div>
                <div className="mt-2 text-2xl font-extrabold text-white">
                  {formatBDT(stats.financial.totalExpensesBdt, locale)}
                </div>
              </div>
              <div className="rounded-2xl border border-gold/35 bg-gold/10 p-5">
                <div className="text-xs font-medium text-gold">
                  {dict.home.availableBalance}
                </div>
                <div className="mt-2 text-2xl font-extrabold text-gold">
                  {formatBDT(stats.financial.availableBalanceBdt, locale)}
                </div>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/8 p-5">
                <div className="text-xs font-medium text-mint/80">
                  {dict.home.contributors}
                </div>
                <div className="mt-2 text-2xl font-extrabold text-white">
                  {stats.financial.contributorCount}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Activities Gallery Preview */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              {dict.home.recentActivitiesTitle}
            </h2>
            <p className="mt-2 text-sm text-ink-muted">
              {dict.home.recentActivitiesSubtitle}
            </p>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/gallery">{dict.home.exploreGallery}</Link>
          </Button>
        </div>

        <div className="mt-8">
          {recentImages.length === 0 ? (
            <EmptyState
              icon={Camera}
              title={dict.stats.noRecords}
              description={dict.home.emptyGallery}
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {recentImages.map((img) => (
                <Link
                  key={img.id}
                  href="/gallery"
                  className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-line bg-surface-subtle"
                >
                  <Image
                    src={img.thumbnail_url || img.image_url}
                    alt={pickLocale(locale, img.caption_en, img.caption_bn) || "ACC Community activity"}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  {img.caption_en ? (
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-forest/85 to-transparent p-4 text-xs font-medium text-white">
                      {pickLocale(locale, img.caption_en, img.caption_bn)}
                    </div>
                  ) : null}
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Community YouTube Videos */}
      <section className="border-t border-line bg-surface py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                {dict.home.videoTitle}
              </h2>
              <p className="mt-2 text-sm text-ink-muted">{dict.home.videoSubtitle}</p>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link href="/videos">{dict.home.viewAllVideos}</Link>
            </Button>
          </div>

          <div className="mt-8">
            {recentVideos.length === 0 ? (
              <EmptyState
                icon={PlayCircle}
                title={dict.stats.noRecords}
                description={dict.home.emptyVideos}
              />
            ) : (
              <div className="grid gap-6 md:grid-cols-3">
                {recentVideos.map((vid) => (
                  <Card key={vid.id} className="overflow-hidden">
                    <div className="relative aspect-video bg-forest">
                      <iframe
                        src={`https://www.youtube-nocookie.com/embed/${vid.youtube_video_id}`}
                        title={pickLocale(locale, vid.title_en, vid.title_bn)}
                        loading="lazy"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="h-full w-full border-0"
                      />
                    </div>
                    <CardContent className="pt-4">
                      <h3 className="font-semibold text-ink">
                        {pickLocale(locale, vid.title_en, vid.title_bn)}
                      </h3>
                      <p className="mt-1 text-xs text-ink-muted">
                        {formatDhakaDate(vid.published_date, locale)}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Volunteer CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-primary/20 bg-surface-tint px-6 py-12 text-center sm:px-12">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-forest text-gold">
            <HeartHandshake className="h-6 w-6" />
          </div>
          <h2 className="mt-5 text-2xl font-bold tracking-tight text-forest dark:text-white sm:text-3xl">
            {dict.home.volunteerTitle}
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-ink-secondary sm:text-base">
            {dict.home.volunteerDesc}
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" variant="primary">
              <Link href="/volunteer">
                {dict.home.volunteerButton}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/contact">{dict.nav.contact}</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
