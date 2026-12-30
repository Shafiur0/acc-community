import type { Metadata } from "next";
import { getPublicVideos } from "@/lib/data/public";
import { getServerDictionary } from "@/i18n/server";
import { VideosClient } from "@/components/gallery/videos-client";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Videos",
  description:
    "Watch ACC Community field updates, Ramadan campaigns, and community stories hosted on YouTube.",
};

export const revalidate = 60;

export default async function VideosPage() {
  const [{ locale, dict }, data] = await Promise.all([
    getServerDictionary(),
    getPublicVideos(),
  ]);

  return (
    <div>
      <section className="border-b border-line bg-surface py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Badge variant="primary">{dict.nav.videos}</Badge>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-forest dark:text-white sm:text-4xl">
            {locale === "bn" ? "কমিউনিটি ভিডিও সংগ্রহ" : "Community Videos"}
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-ink-secondary sm:text-base">
            {locale === "bn"
              ? "ইউটিউবে সংরক্ষিত আমাদের সকল প্রামাণ্যচিত্র ও মাঠপর্যায়ের ভিডিও দেখুন।"
              : "Privacy-enhanced YouTube videos showcasing our community projects and volunteer stories."}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <VideosClient videos={data.videos} projects={data.projects} />
      </section>
    </div>
  );
}
