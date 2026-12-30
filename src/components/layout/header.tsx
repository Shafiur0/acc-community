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

  const activitiesActive = pathname.startsWith("/gallery") || pathname.startsWith("/videos");

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="shrink-0" aria-label="ACC Community Home">
          <BrandLogo />
        </Link>

        {/* Desktop Navigation */}
        <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
          <Link
            href="/"
            className={cn(
              "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              isActive("/")
                ? "bg-surface-tint text-forest"
                : "text-ink-secondary hover:bg-surface-subtle hover:text-ink"
            )}
          >
            {dict.nav.home}
          </Link>
          <Link
            href="/about"
            className={cn(
              "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              isActive("/about")
                ? "bg-surface-tint text-forest"
                : "text-ink-secondary hover:bg-surface-subtle hover:text-ink"
            )}
          >
            {dict.nav.about}
          </Link>
          <Link
            href="/projects"
            className={cn(
              "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              isActive("/projects")
                ? "bg-surface-tint text-forest"
                : "text-ink-secondary hover:bg-surface-subtle hover:text-ink"
            )}
          >
            {dict.nav.projects}
          </Link>

          {/* Activities Dropdown (Gallery + Videos) */}
          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              aria-expanded={activitiesOpen}
              aria-haspopup="menu"
              onClick={() => setActivitiesOpen((v) => !v)}
              className={cn(
                "inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors cursor-pointer",
                activitiesActive
                  ? "bg-surface-tint text-forest"
                  : "text-ink-secondary hover:bg-surface-subtle hover:text-ink"
              )}
            >
              {dict.nav.activities}
              <ChevronDown
                className={cn(
                  "h-4 w-4 transition-transform",
                  activitiesOpen && "rotate-180"
                )}
              />
            </button>
            {activitiesOpen ? (
              <div
                role="menu"
                className="absolute left-0 mt-2 w-56 rounded-xl border border-line bg-surface p-1.5 shadow-lg"
              >
                <Link
                  href="/gallery"
                  role="menuitem"
                  onClick={() => setActivitiesOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-ink transition-colors hover:bg-surface-subtle"
                >
                  <Images className="h-4 w-4 text-primary" />
                  <div>
                    <div className="font-medium">{dict.nav.gallery}</div>
                    <div className="text-xs text-ink-muted">
                      {locale === "bn" ? "অনুমোদিত ফটো অ্যালবাম" : "Approved photo albums"}
                    </div>
                  </div>
                </Link>
                <Link
                  href="/videos"
                  role="menuitem"
                  onClick={() => setActivitiesOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-ink transition-colors hover:bg-surface-subtle"
                >
                  <PlayCircle className="h-4 w-4 text-primary" />
                  <div>
                    <div className="font-medium">{dict.nav.videos}</div>
                    <div className="text-xs text-ink-muted">
                      {locale === "bn" ? "ইউটিউব ভিডিও সংগ্রহ" : "YouTube field stories"}
                    </div>
                  </div>
                </Link>
                <Link
                  href="/members"
                  role="menuitem"
                  onClick={() => setActivitiesOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-ink transition-colors hover:bg-surface-subtle"
                >
                  <HeartHandshake className="h-4 w-4 text-primary" />
                  <div>
                    <div className="font-medium">{dict.nav.members}</div>
                    <div className="text-xs text-ink-muted">
                      {locale === "bn" ? "সদস্য তালিকা" : "Member directory"}
                    </div>
                  </div>
                </Link>
              </div>
            ) : null}
          </div>

          <Link
            href="/leadership"
            className={cn(
              "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              isActive("/leadership")
                ? "bg-surface-tint text-forest"
                : "text-ink-secondary hover:bg-surface-subtle hover:text-ink"
            )}
          >
            {dict.nav.leadership}
          </Link>
          <Link
            href="/transparency"
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              isActive("/transparency")
                ? "bg-surface-tint text-forest"
                : "text-ink-secondary hover:bg-surface-subtle hover:text-ink"
            )}
          >
            <ShieldCheck className="h-4 w-4 text-primary" />
            {dict.nav.transparency}
          </Link>
          <Link
            href="/contact"
            className={cn(
              "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              isActive("/contact")
                ? "bg-surface-tint text-forest"
                : "text-ink-secondary hover:bg-surface-subtle hover:text-ink"
            )}
          >
            {dict.nav.contact}
          </Link>
        </nav>

        {/* Controls & CTA */}
        <div className="hidden items-center gap-2 lg:flex">
          {/* Language Switcher EN / বাংলা */}
          <div
            role="group"
            aria-label="Language switcher"
            className="inline-flex items-center rounded-lg border border-line bg-surface-subtle p-0.5 text-xs font-semibold"
          >
            <button
              type="button"
              onClick={() => setLocale("en")}
              aria-pressed={locale === "en"}
              className={cn(
                "rounded-md px-2.5 py-1 transition-colors cursor-pointer",
                locale === "en"
                  ? "bg-surface text-forest shadow-xs"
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
                "rounded-md px-2.5 py-1 transition-colors cursor-pointer",
                locale === "bn"
                  ? "bg-surface text-forest shadow-xs"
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
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface text-ink-secondary transition-colors hover:bg-surface-subtle hover:text-ink cursor-pointer"
          >
            {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>

          <Button asChild size="sm" variant="primary">
            <Link href="/volunteer">{dict.nav.volunteerCta}</Link>
          </Button>
        </div>

        {/* Mobile triggers */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={() => setLocale(locale === "en" ? "bn" : "en")}
            className="rounded-lg border border-line bg-surface-subtle px-2.5 py-1.5 text-xs font-semibold text-ink cursor-pointer"
          >
            {locale === "en" ? "বাংলা" : "EN"}
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface text-ink-secondary cursor-pointer"
          >
            {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>
          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
            onClick={() => setMobileOpen((v) => !v)}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface text-ink cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen ? (
        <div className="border-t border-line bg-surface px-4 pb-6 pt-3 lg:hidden">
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
                  "rounded-lg px-3.5 py-2.5 text-sm font-medium",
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
