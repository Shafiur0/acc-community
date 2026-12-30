import type { Metadata } from "next";
import { getServerDictionary } from "@/i18n/server";
import { AccAiAssistant } from "@/components/chatbot/acc-ai-assistant";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "ACC AI Assistant",
  description:
    "Ask the ACC AI Assistant questions grounded strictly in verified ACC Community projects, finances, and governance records.",
};

export default async function AssistantPage() {
  const { dict } = await getServerDictionary();

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-6">
        <Badge variant="primary">{dict.nav.assistant}</Badge>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-forest dark:text-white">
          {dict.chatbot.name}
        </h1>
        <p className="mt-2 text-sm text-ink-secondary">{dict.chatbot.disclaimer}</p>
      </div>
      <AccAiAssistant embedded />
    </div>
  );
}
