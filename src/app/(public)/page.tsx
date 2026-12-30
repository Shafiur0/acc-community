import React from "react";
import { getHomePageData } from "@/lib/data/public";
import { HomeShowcase } from "@/components/home/home-showcase";

export const revalidate = 60;

export default async function HomePage() {
  const data = await getHomePageData();
  return <HomeShowcase data={data} />;
}
