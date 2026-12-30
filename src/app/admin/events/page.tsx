import React from "react";
import { requireAdminContext } from "@/lib/auth/session";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { EventsManager } from "@/components/admin/events-manager";
import type { EventRecord } from "@/types/database";

export default async function AdminEventsPage() {
  await requireAdminContext("events:write");
  const supabase = await createServerSupabaseClient();
  const { data } = supabase
    ? await supabase.from("events").select("*").order("event_date", { ascending: false })
    : { data: [] };

  return <EventsManager events={(data ?? []) as EventRecord[]} />;
}
