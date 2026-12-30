import type { Metadata } from "next";
import { getServerDictionary } from "@/i18n/server";
import { VolunteerForm } from "@/components/home/volunteer-form";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Become a Volunteer",
  description:
    "Apply to volunteer with ACC Community and support transparent student-led social welfare initiatives in Bangladesh.",
};

export default async function VolunteerPage() {
  const { dict } = await getServerDictionary();

  return (
    <div>
      <section className="border-b border-line bg-surface py-14">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Badge variant="primary">{dict.nav.volunteerCta}</Badge>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-forest dark:text-white sm:text-4xl">
            {dict.volunteer.title}
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-ink-secondary sm:text-base">
            {dict.volunteer.subtitle}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <VolunteerForm />
      </section>
    </div>
  );
}
