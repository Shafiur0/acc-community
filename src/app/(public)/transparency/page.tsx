import type { Metadata } from "next";
import { getTransparencyDashboardData } from "@/lib/data/public";
import { TransparencyClient } from "@/components/finance/transparency-client";

export const metadata: Metadata = {
  title: "Financial Transparency",
  description:
    "Live auditable financial dashboard for ACC Community: verified donations, expenses, available balance, project-wise spending, append-only ledger, and downloadable PDF reports.",
};

export const revalidate = 60;

export default async function TransparencyPage() {
  const data = await getTransparencyDashboardData();
  return <TransparencyClient data={data} />;
}
