import type { Metadata } from "next";
import { getPublicSettings } from "@/lib/data/public";
import { AboutClient } from "@/components/home/about-client";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about ACC Community's mission, vision, core values, and commitment to transparent student-led social welfare in Bangladesh.",
};

export const revalidate = 60;

export default async function AboutPage() {
  const settings = await getPublicSettings();
  return <AboutClient org={settings.organization} />;
}
