import type { Metadata } from "next";
import { AccAiAssistant } from "@/components/chatbot/acc-ai-assistant";
import { PageMasthead } from "@/components/layout/page-masthead";

export const metadata: Metadata = {
  title: "ACC AI Assistant",
  description:
    "Ask the ACC AI Assistant questions grounded strictly in verified ACC Community projects, finances, and governance records.",
};

export default function AssistantPage() {
  return (
    <div>
      <PageMasthead
        eyebrowEn="Retrieval-Augmented Assistant"
        eyebrowBn="এআই সহায়ক"
        titleEn="ACC AI Assistant"
        titleBn="এসিসি এআই সহায়ক"
        subtitleEn="Answers strictly use published ACC Community database records—projects, verified ledger totals, leadership, and volunteering. Private member and donor details are never accessed."
        subtitleBn="উত্তরসমূহ শুধুমাত্র প্রকাশিত ও যাচাইকৃত রেকর্ডের উপর ভিত্তি করে তৈরি। ব্যক্তিগত তথ্য কখনো শেয়ার করা হয় না।"
      />

      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <AccAiAssistant embedded />
      </div>
    </div>
  );
}
