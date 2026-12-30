import React from "react";
import { requireAdminContext } from "@/lib/auth/session";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { SettingsManager } from "@/components/admin/settings-manager";

export default async function AdminSettingsPage() {
  await requireAdminContext("settings:write");
  const supabase = await createServerSupabaseClient();
  const { data } = supabase
    ? await supabase.from("website_settings").select("key, value").order("key")
    : { data: [] };

  return (
    <SettingsManager
      settings={
        (data ?? []) as Array<{ key: string; value: Record<string, unknown> }>
      }
    />
  );
}
