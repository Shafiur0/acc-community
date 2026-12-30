import React from "react";
import { getPublicSettings } from "@/lib/data/public";
import { FooterClient } from "@/components/layout/footer-client";

export async function Footer() {
  const settings = await getPublicSettings();
  return <FooterClient contact={settings.contact} />;
}
