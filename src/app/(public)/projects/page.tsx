import type { Metadata } from "next";
import { getPublishedProjects } from "@/lib/data/public";
import { getServerDictionary } from "@/i18n/server";
import { ProjectsDirectory } from "@/components/projects/projects-directory";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Explore ACC Community's social welfare projects, Ramadan food distributions, budgets, and verified field outcomes.",
};

export const revalidate = 60;

export default async function ProjectsPage() {
  const [{ locale, dict }, projects] = await Promise.all([
    getServerDictionary(),
    getPublishedProjects(),
  ]);

  return (
    <div>
      <section className="border-b border-line bg-surface py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Badge variant="primary">{dict.nav.projects}</Badge>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-forest dark:text-white sm:text-4xl">
            {locale === "bn" ? "কমিউনিটি প্রকল্পসমূহ" : "Community Projects Directory"}
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-ink-secondary sm:text-base">
            {locale === "bn"
              ? "প্রতিটি প্রকল্পের বাজেট, বাস্তব ব্যয়, কার্যক্রম এবং যাচাইকৃত ফলাফল স্বচ্ছভাবে দেখুন।"
              : "Browse published initiatives with transparent budgets, verified ledger expenses, and authentic project timelines."}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <ProjectsDirectory projects={projects} />
      </section>
    </div>
  );
}
