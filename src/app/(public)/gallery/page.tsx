import type { Metadata } from "next";
import { getPublicGallery } from "@/lib/data/public";
import { GalleryClient } from "@/components/gallery/gallery-client";
import { PageMasthead } from "@/components/layout/page-masthead";

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "Approved photographs from ACC Community's social welfare activities, organized by project and year.",
};

export const revalidate = 60;

export default async function GalleryPage() {
  const data = await getPublicGallery();

  return (
    <div>
      <PageMasthead
        eyebrowEn="Dignity-First Field Photography"
        eyebrowBn="মর্যাদা-সুরক্ষিত আলোকচিত্র"
        titleEn="Community Photo Gallery"
        titleBn="কমিউনিটি ফটো গ্যালারি"
        subtitleEn="Only approved community photographs are displayed here—upholding the privacy and dignity of everyone receiving assistance."
        subtitleBn="শুধুমাত্র অনুমোদিত এবং মানুষের মর্যাদা ও গোপনীয়তা রক্ষা করে ধারণকৃত ছবি এখানে প্রকাশিত হয়।"
      />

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
