import type { Metadata } from "next";
import { VolunteerForm } from "@/components/home/volunteer-form";
import { PageMasthead } from "@/components/layout/page-masthead";

export const metadata: Metadata = {
  title: "Become a Volunteer",
  description:
    "Apply to volunteer with ACC Community and support transparent student-led social welfare initiatives in Bangladesh.",
};

export default function VolunteerPage() {
  return (
    <div>
      <PageMasthead
        eyebrowEn="Student Volunteer Onboarding"
        eyebrowBn="স্বেচ্ছাসেবক নিবন্ধন"
        titleEn="Become a Volunteer"
        titleBn="স্বেচ্ছাসেবক হিসেবে যুক্ত হোন"
        subtitleEn="Join a student-led community making measurable, transparent social impact across Bangladesh."
        subtitleBn="স্বচ্ছ ও মানবিক সমাজকল্যাণমূলক কার্যক্রমে অংশ নিতে আমাদের শিক্ষার্থী কমিউনিটিতে যোগ দিন।"
      />

      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <VolunteerForm />
      </section>
    </div>
  );
}
