"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  Menu,
  X,
  Images,
  PlayCircle,
  Moon,
  Sun,
  HeartHandshake,
  ShieldCheck,
  ArrowUpRight,
} from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/i18n/client";
import { cn } from "@/lib/utils/format";

export function Header() {
  const pathname = usePathname();
  const { locale, dict, setLocale } = useLocale();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activitiesOpen, setActivitiesOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const current = document.documentElement.getAttribute("data-theme");
    if (current === "dark") setTheme("dark");
  }, []);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setActivitiesOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActivitiesOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) meta.setAttribute("content", next);
    try {
      localStorage.setItem("acc_theme", next);
    } catch {
      // ignore storage restrictions
    }
  };

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const activitiesActive =
    pathname.startsWith("/gallery") ||
    pathname.startsWith("/videos") ||
    pathname.startsWith("/members");

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-surface/90 backdrop-blur-xl">
      {/* Subtle Top Institutional Trust Ribbon */}
      <div className="hidden border-b border-line/60 bg-forest-deep text-[11px] text-mint/85 sm:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald animate-pulse" />
            <span>
              {locale === "bn"
                ? "শিক্ষার্থী-নেতৃত্বাধীন সমাজকল্যাণ প্ল্যাটফর্ম · বাংলাদেশ · অপরিবর্তনীয় খতিয়ান (৳)"
                : "Student-Led Social Welfare Initiative · Bangladesh · Append-Only Verified Ledger (৳)"}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/transparency"
              className="inline-flex items-center gap-1 font-medium text-gold hover:underline"
            >
              {locale === "bn" ? "লাইভ আর্থিক অডিট" : "Live Financial Audit"}
              <ArrowUpRight className="h-3 w-3" />
            </Link>
            <Link href="/admin/dashboard" className="text-mint/75 hover:text-white">
              {dict.nav.adminPortal}
            </Link>
          </div>
        </div>
      </div>

      <div className="mx-auto flex h-17 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" prefetch className="shrink-0" aria-label="ACC Community Home">
          <BrandLogo />
        </Link>

        {/* Desktop Navigation */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-0.5 rounded-full border border-line bg-page/75 p-1 lg:flex"
        >
          {[
            { href: "/", label: dict.nav.home },
            { href: "/about", label: dict.nav.about },
            { href: "/projects", label: dict.nav.projects },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              prefetch
              className={cn(
                "rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-all",
                isActive(item.href)
                  ? "bg-forest text-white shadow-xs"
                  : "text-ink-secondary hover:text-ink"
              )}
            >
              {item.label}
            </Link>
          ))}

          {/* Activities Dropdown */}
          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              aria-expanded={activitiesOpen}
              aria-haspopup="menu"
              onClick={() => setActivitiesOpen((v) => !v)}
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-all cursor-pointer",
                activitiesActive
                  ? "bg-forest text-white shadow-xs"
                  : "text-ink-secondary hover:text-ink"
              )}
            >
              {dict.nav.activities}
              <ChevronDown
                className={cn(
                  "h-3.5 w-3.5 transition-transform",
                  activitiesOpen && "rotate-180"
                )}
              />
            </button>
            {activitiesOpen ? (
              <div
                role="menu"
                className="absolute left-0 mt-2.5 w-64 rounded-2xl border border-line bg-surface p-2 shadow-xl"
              >
                <Link
                  href="/gallery"
                  prefetch
                  role="menuitem"
                  onClick={() => setActivitiesOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-ink transition-colors hover:bg-surface-subtle"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-tint text-primary">
                    <Images className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="font-semibold">{dict.nav.gallery}</div>
                    <div className="text-xs text-ink-muted">
                      {locale === "bn" ? "অনুমোদিত ফটো অ্যালবাম" : "Approved field albums"}
                    </div>
                  </div>
                </Link>
                <Link
                  href="/videos"
                  prefetch
                  role="menuitem"
                  onClick={() => setActivitiesOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-ink transition-colors hover:bg-surface-subtle"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-tint text-primary">
                    <PlayCircle className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="font-semibold">{dict.nav.videos}</div>
                    <div className="text-xs text-ink-muted">
                      {locale === "bn" ? "ইউটিউব প্রামাণ্যচিত্র" : "YouTube documentaries"}
                    </div>
                  </div>
                </Link>
                <Link
                  href="/members"
                  prefetch
                  role="menuitem"
                  onClick={() => setActivitiesOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-ink transition-colors hover:bg-surface-subtle"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-tint text-primary">
                    <HeartHandshake className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="font-semibold">{dict.nav.members}</div>
                    <div className="text-xs text-ink-muted">
                      {locale === "bn" ? "সদস্য ডিরেক্টরি" : "Verified member directory"}
                    </div>
                  </div>
                </Link>
              </div>
            ) : null}
          </div>

          <Link
            href="/leadership"
            prefetch
            className={cn(
              "rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-all",
              isActive("/leadership")
                ? "bg-forest text-white shadow-xs"
                : "text-ink-secondary hover:text-ink"
            )}
          >
            {dict.nav.leadership}
          </Link>
          <Link
            href="/transparency"
            prefetch
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-all",
              isActive("/transparency")
                ? "bg-forest text-white shadow-xs"
                : "text-ink-secondary hover:text-ink"
            )}
          >
            <ShieldCheck className="h-3.5 w-3.5 text-emerald" />
            {dict.nav.transparency}
          </Link>
          <Link
            href="/contact"
            prefetch
            className={cn(
              "rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-all",
              isActive("/contact")
                ? "bg-forest text-white shadow-xs"
                : "text-ink-secondary hover:text-ink"
            )}
          >
            {dict.nav.contact}
          </Link>
        </nav>

        {/* Controls & CTA */}
        <div className="hidden items-center gap-2 lg:flex">
          <div
            role="group"
            aria-label="Language switcher"
            className="inline-flex items-center rounded-full border border-line bg-page p-0.5 text-xs font-semibold"
          >
            <button
              type="button"
              onClick={() => setLocale("en")}
              aria-pressed={locale === "en"}
              className={cn(
                "rounded-full px-2.5 py-1 transition-colors cursor-pointer",
                locale === "en"
                  ? "bg-forest text-white shadow-xs"
                  : "text-ink-muted hover:text-ink"
              )}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLocale("bn")}
              aria-pressed={locale === "bn"}
              className={cn(
                "rounded-full px-2.5 py-1 transition-colors cursor-pointer",
                locale === "bn"
                  ? "bg-forest text-white shadow-xs"
                  : "text-ink-muted hover:text-ink"
              )}
            >
              বাংলা
            </button>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface text-ink-secondary transition-colors hover:bg-surface-subtle hover:text-ink cursor-pointer"
          >
            {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>

          <Button asChild size="sm" variant="primary" className="rounded-full px-4">
            <Link href="/volunteer" prefetch>
              {dict.nav.volunteerCta}
            </Link>
          </Button>
        </div>

        {/* Mobile triggers */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={() => setLocale(locale === "en" ? "bn" : "en")}
            className="rounded-full border border-line bg-surface-subtle px-3 py-1.5 text-xs font-semibold text-ink cursor-pointer"
          >
            {locale === "en" ? "বাংলা" : "EN"}
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface text-ink-secondary cursor-pointer"
          >
            {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>
          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
            onClick={() => setMobileOpen((v) => !v)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface text-ink cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen ? (
        <div className="border-t border-line bg-surface px-4 pb-6 pt-3 shadow-xl lg:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {[
              { href: "/", label: dict.nav.home },
              { href: "/about", label: dict.nav.about },
              { href: "/projects", label: dict.nav.projects },
              { href: "/gallery", label: dict.nav.gallery },
              { href: "/videos", label: dict.nav.videos },
              { href: "/leadership", label: dict.nav.leadership },
              { href: "/members", label: dict.nav.members },
              { href: "/transparency", label: dict.nav.transparency },
              { href: "/assistant", label: dict.nav.assistant },
              { href: "/contact", label: dict.nav.contact },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "rounded-xl px-3.5 py-2.5 text-sm font-semibold",
                  isActive(item.href)
                    ? "bg-surface-tint text-forest"
                    : "text-ink-secondary hover:bg-surface-subtle hover:text-ink"
                )}
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-3 flex flex-col gap-2 border-t border-line pt-3">
              <Button asChild variant="primary" className="w-full">
                <Link href="/volunteer" onClick={() => setMobileOpen(false)}>
                  {dict.nav.volunteerCta}
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full">
                <Link href="/admin/dashboard" onClick={() => setMobileOpen(false)}>
                  {dict.nav.adminPortal}
                </Link>
              </Button>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
