import React from "react";
import { requireAdminContext } from "@/lib/auth/session";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { AiKnowledgeManager } from "@/components/admin/ai-knowledge-manager";
import type { AiKnowledgeRecord } from "@/types/database";

export default async function AdminAiKnowledgePage() {
  await requireAdminContext("ai_knowledge:write");
  const supabase = await createServerSupabaseClient();
  const { data } = supabase
    ? await supabase.from("ai_knowledge").select("*").order("updated_at", { ascending: false })
    : { data: [] };

  return <AiKnowledgeManager entries={(data ?? []) as AiKnowledgeRecord[]} />;
}
