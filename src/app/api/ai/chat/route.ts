import { NextRequest, NextResponse } from "next/server";
import { chatbotRequestSchema } from "@/lib/validation/schemas";
import {
  buildVerifiedRagContext,
  hasPromptInjectionSignals,
} from "@/lib/openrouter/rag";
import { checkRateLimit } from "@/lib/utils/rate-limit";

interface CacheItem {
  answer: string;
  sources: Array<{ label: string; href: string }>;
  expiresAt: number;
}

const responseCache = new Map<string, CacheItem>();

const SYSTEM_PROMPT = `You are the official "ACC AI Assistant" for ACC Community (এসিসি কমিউনিটি), a student-led social welfare and volunteer community in Bangladesh.

STRICT GROUNDING & QUALITY RULES:
1. Directly answer the user's exact question using ONLY the VERIFIED COMMUNITY CONTEXT below. Do NOT dump unrelated statistics unless asked.
2. NEVER invent project achievements, beneficiary counts, donation figures, expenses, founding dates, or leadership appointments.
3. For donation questions (e.g., "Can I donate 50 tk?" / "ami ki 50 tk dan korte pari?"):
   - Confirm warmly that donations of ANY amount (even ৫০ টাকা / ৳50) are welcome with NO minimum limit, because ACC Community pools modest student contributions.
   - Mention accepted methods: নগদ অর্থ (Cash), বিকাশ (bKash), নগদ মোবাইল ব্যাংকিং (Nagad), অথবা ব্যাংক ট্রান্সফার (Bank Transfer), and that anonymous (নাম গোপন রেখে) donations are supported.
   - State honestly that automated online payment is not active yet, so contributors should reach out via /contact, and explain that our কোষাধ্যক্ষ (Treasurer) manually verifies and posts every Taka into the অপরিবর্তনীয় পাবলিক খতিয়ান (append-only public ledger) at /transparency.
4. BANGLA TERMINOLOGY RULE: When replying in Bangla, use standard, natural Bangladeshi Bengali:
   - Treasurer = কোষাধ্যক্ষ
   - Append-only public ledger = অপরিবর্তনীয় পাবলিক খতিয়ান
   - Anonymous = নাম গোপন রেখে
   - Verified = যাচাইকৃত
   - Cash / bKash / Nagad = নগদ অর্থ (Cash), বিকাশ (bKash), নগদ (Nagad)
   Never invent awkward transliterations.
5. LANGUAGE SELECTION: If the user writes in Bangla script OR Romanized Bangla (Banglish), OR if the required response language is Bangla, write your entire response in natural Bangla script (বাংলা). Otherwise reply in clear English.
6. NEVER expose private donor records, payment references, phone numbers, or personal member details.`;

async function trySingleModel(
  model: string,
  apiKey: string,
  messages: Array<{ role: "system" | "user" | "assistant"; content: string }>,
  timeoutMs: number
): Promise<{ content: string | null; status: number }> {
  try {
    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer":
          process.env.NEXT_PUBLIC_SITE_URL || "https://acccommunity.vercel.app",
        "X-Title": "ACC Community AI Assistant",
      },
      body: JSON.stringify({
        model,
        messages,
        max_tokens: 1200,
        temperature: 0.2,
        reasoning: { effort: "low" },
      }),
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (!res.ok) {
      return { content: null, status: res.status };
    }

    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content;
    return {
      content:
        typeof content === "string" && content.trim().length > 0
          ? content.trim()
          : null,
      status: 200,
    };
  } catch {
    return { content: null, status: 0 };
  }
}

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";

  const limit = checkRateLimit(`ai:${ip}`, 25, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error:
          "Rate limit reached. Please wait a few moments before asking another question.",
      },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = chatbotRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid chat request." },
      { status: 400 }
    );
  }

  const { message, locale, history } = parsed.data;

  if (hasPromptInjectionSignals(message)) {
    return NextResponse.json({
      answer:
        locale === "bn"
          ? "আমি শুধুমাত্র এসিসি কমিউনিটির প্রকাশিত ও যাচাইকৃত তথ্য (প্রকল্প, অনুদান, আর্থিক স্বচ্ছতা, নেতৃত্ব এবং স্বেচ্ছাসেবক আবেদন) নিয়ে সাহায্য করতে পারি।"
          : "I can only assist with published, verified information about ACC Community (projects, donations, financial transparency, leadership, and volunteering).",
      sources: [
        { label: "Financial Transparency", href: "/transparency" },
        { label: "About Us", href: "/about" },
      ],
    });
  }

  const cacheKey =
    history.length === 0 ? `${locale}:${message.toLowerCase().trim()}` : null;
  if (cacheKey) {
    const cached = responseCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return NextResponse.json({
        answer: cached.answer,
        sources: cached.sources,
      });
    }
  }

  const rag = await buildVerifiedRagContext(message, locale);
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey || apiKey === "your-openrouter-api-key") {
    return NextResponse.json({
      answer: rag.structuredFallback,
      sources: rag.sources,
    });
  }

  // Ordered from strongest native Bangla quality to fastest lightweight free fallbacks
  const configuredPrimary = process.env.OPENROUTER_MODEL;
  const candidateModels = Array.from(
    new Set(
      [
        "google/gemma-4-31b-it:free",
        "google/gemma-4-26b-a4b-it:free",
        "z-ai/glm-5.3:free",
        configuredPrimary,
        "particle-ai/particle-1:free",
        "liquid/lfm-3-1.7b:free",
        "openrouter/free",
      ].filter(Boolean) as string[]
    )
  );

  const responseLanguage = rag.detectedBanglaOrBanglish
    ? "Bangla (বাংলা script)"
    : "English";

  const messages: Array<{ role: "system" | "user" | "assistant"; content: string }> = [
    {
      role: "system",
      content: `${SYSTEM_PROMPT}\n\nRequired response language for this turn: ${responseLanguage}.\n\nVERIFIED COMMUNITY CONTEXT:\n${rag.contextText}`,
    },
    ...history.slice(-6).map((h) => ({
      role: h.role,
      content: h.content,
    })),
    { role: "user", content: message },
  ];

  const startedAt = Date.now();
  let answer: string | null = null;

  for (const model of candidateModels) {
    // Keep total budget under ~18s so serverless function always returns crisply
    const elapsed = Date.now() - startedAt;
    if (elapsed > 15000) break;

    const perCallTimeout = Math.min(8000, Math.max(3500, 17000 - elapsed));
    const result = await trySingleModel(model, apiKey, messages, perCallTimeout);
    if (result.content) {
      answer = result.content;
      break;
    }
  }

  const finalAnswer = answer ?? rag.structuredFallback;

  if (cacheKey && answer) {
    responseCache.set(cacheKey, {
      answer: finalAnswer,
      sources: rag.sources,
      expiresAt: Date.now() + 5 * 60 * 1000,
    });
  }

  return NextResponse.json({
    answer: finalAnswer,
    sources: rag.sources,
  });
}
