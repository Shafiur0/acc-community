import type { Metadata } from "next";
import { getPublicVideos } from "@/lib/data/public";
import { VideosClient } from "@/components/gallery/videos-client";
import { PageMasthead } from "@/components/layout/page-masthead";

export const metadata: Metadata = {
  title: "Videos",
  description:
    "Watch ACC Community field updates, Ramadan campaigns, and community stories hosted on YouTube.",
};

export const revalidate = 60;

export default async function VideosPage() {
  const data = await getPublicVideos();

  return (
    <div>
      <PageMasthead
        eyebrowEn="YouTube Field Documentaries"
        eyebrowBn="ইউটিউব ভিডিও সংগ্রহ"
        titleEn="Community Videos"
        titleBn="কমিউনিটি ভিডিও"
        subtitleEn="Privacy-enhanced YouTube videos documenting our student-led field distributions and campaign stories."
        subtitleBn="ইউটিউবে সংরক্ষিত আমাদের সকল প্রামাণ্যচিত্র ও মাঠপর্যায়ের ভিডিও দেখুন।"
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <VideosClient videos={data.videos} projects={data.projects} />
      </section>
    </div>
  );
}
