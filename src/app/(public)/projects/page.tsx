import type { Metadata } from "next";
import { getPublishedProjects } from "@/lib/data/public";
import { ProjectsDirectory } from "@/components/projects/projects-directory";
import { PageMasthead } from "@/components/layout/page-masthead";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Explore ACC Community's social welfare projects, Ramadan food distributions, budgets, and verified field outcomes.",
};

export const revalidate = 60;

export default async function ProjectsPage() {
  const projects = await getPublishedProjects();

  return (
    <div>
      <PageMasthead
        eyebrowEn="Initiatives & Budgets"
        eyebrowBn="প্রকল্প ও বাজেট"
        titleEn="Community Projects Directory"
        titleBn="কমিউনিটি প্রকল্পসমূহ"
        subtitleEn="Browse published student-led initiatives with transparent budgets, verified ledger expenditures, and authentic timelines."
        subtitleBn="প্রতিটি প্রকল্পের বাজেট, বাস্তব ব্যয়, কার্যক্রম এবং যাচাইকৃত ফলাফল স্বচ্ছভাবে দেখুন।"
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <ProjectsDirectory projects={projects} />
      </section>
    </div>
  );
}
