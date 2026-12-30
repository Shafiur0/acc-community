import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { getPublicGallery } from "@/lib/data/public";
import { getServerDictionary } from "@/i18n/server";
import { GalleryClient } from "@/components/gallery/gallery-client";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "Approved photographs from ACC Community's social welfare activities, organized by project and year.",
};

export const revalidate = 60;

export default async function GalleryPage() {
  const [{ locale, dict }, data] = await Promise.all([
    getServerDictionary(),
    getPublicGallery(),
  ]);

  return (
    <div>
      <section className="border-b border-line bg-surface py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Badge variant="primary">{dict.nav.gallery}</Badge>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-forest dark:text-white sm:text-4xl">
            {locale === "bn" ? "কমিউনিটি ফটো গ্যালারি" : "Community Photo Gallery"}
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-ink-secondary sm:text-base">
            {locale === "bn"
              ? "শুধুমাত্র অনুমোদিত এবং মানুষের মর্যাদা ও গোপনীয়তা রক্ষা করে ধারণকৃত ছবি এখানে প্রকাশিত হয়।"
              : "Only approved community photographs are displayed here, upholding the privacy and dignity of everyone receiving assistance."}
          </p>
          <div className="mt-4 inline-flex items-center gap-2 text-xs text-ink-muted">
            <ShieldCheck className="h-4 w-4 text-success" />
            <span>
              {locale === "bn"
                ? "সম্মতি ও মর্যাদা যাচাইকৃত প্রকাশনা"
                : "Dignity-first publication policy enforced"}
            </span>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <GalleryClient
          albums={data.albums}
          images={data.images}
          projects={data.projects}
        />
      </section>
    </div>
  );
}
