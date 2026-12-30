"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  MessageSquare,
  X,
  Send,
  Trash2,
  Sparkles,
  ExternalLink,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { useLocale } from "@/i18n/client";
import { cn } from "@/lib/utils/format";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: Array<{ label: string; href: string }>;
}

export function AccAiAssistant({ embedded = false }: { embedded?: boolean }) {
  const { locale, dict } = useLocale();
  const [open, setOpen] = useState(embedded);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content: dict.chatbot.welcome,
    },
  ]);

  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages((prev) =>
      prev.length === 1 && prev[0].id === "welcome"
        ? [{ id: "welcome", role: "assistant", content: dict.chatbot.welcome }]
        : prev
    );
  }, [dict.chatbot.welcome]);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, loading, open]);

  const sendMessage = async (textOverride?: string) => {
    const content = (textOverride ?? input).trim();
    if (!content || loading) return;

    setError(null);
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content,
    };
    const nextHistory = [...messages.filter((m) => m.id !== "welcome"), userMsg].slice(-8);
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: content,
          locale,
          history: nextHistory.slice(0, -1).map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to reach ACC AI Assistant right now.");
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: data.answer,
          sources: data.sources ?? [],
        },
      ]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setError(null);
    setMessages([{ id: "welcome", role: "assistant", content: dict.chatbot.welcome }]);
  };

  const chatPanel = (
    <div
      className={cn(
        "flex flex-col overflow-hidden border border-line bg-surface shadow-2xl",
        embedded
          ? "h-[640px] w-full rounded-2xl"
          : "fixed inset-0 z-50 sm:inset-auto sm:bottom-24 sm:right-6 sm:h-[580px] sm:w-[400px] sm:rounded-2xl"
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3 bg-forest px-4 py-3.5 text-white">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/12 text-gold">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-semibold">{dict.chatbot.name}</div>
            <div className="text-[11px] text-mint/85">{dict.chatbot.subtitle}</div>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={clearChat}
            title={dict.chatbot.clear}
            aria-label={dict.chatbot.clear}
            className="rounded-lg p-1.5 text-mint/85 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
          </button>
          {!embedded ? (
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close ACC AI Assistant"
              className="rounded-lg p-1.5 text-mint/85 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          ) : null}
        </div>
      </div>

      {/* Messages */}
      <div ref={listRef} className="flex-1 space-y-4 overflow-y-auto bg-page p-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={cn(
              "flex flex-col gap-1.5",
              msg.role === "user" ? "items-end" : "items-start"
            )}
          >
            <div
              className={cn(
                "max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap",
                msg.role === "user"
                  ? "rounded-br-sm bg-primary text-white"
                  : "rounded-bl-sm border border-line bg-surface text-ink"
              )}
            >
              {msg.content}
            </div>
            {msg.sources && msg.sources.length > 0 ? (
              <div className="flex flex-wrap gap-1.5 pl-1">
                {msg.sources.map((src) => (
                  <Link
                    key={`${msg.id}-${src.href}`}
                    href={src.href}
                    className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-2.5 py-0.5 text-[11px] font-medium text-primary hover:bg-surface-tint"
                  >
                    {src.label}
                    <ExternalLink className="h-3 w-3" />
                  </Link>
                ))}
              </div>
            ) : null}
          </div>
        ))}

        {/* Suggested questions on initial state */}
        {messages.length <= 1 && !loading ? (
          <div className="space-y-1.5 pt-2">
            {dict.chatbot.suggested.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendMessage(q)}
                className="block w-full rounded-xl border border-line bg-surface px-3 py-2 text-left text-xs font-medium text-ink-secondary transition-colors hover:border-primary/40 hover:bg-surface-tint/60 hover:text-forest cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>
        ) : null}

        {loading ? (
          <div className="flex items-center gap-2 text-xs text-ink-muted">
            <Loader2 className="h-4 w-4 animate-spin text-primary" />
            <span>
              {locale === "bn"
                ? "যাচাইকৃত তথ্য অনুসন্ধান করা হচ্ছে..."
                : "Checking verified community records..."}
            </span>
          </div>
        ) : null}

        {error ? (
          <div className="rounded-xl border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">
            {error}
          </div>
        ) : null}
      </div>

      {/* Input */}
      <div className="border-t border-line bg-surface p-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={dict.chatbot.placeholder}
            maxLength={600}
            aria-label={dict.chatbot.placeholder}
            className="h-10 flex-1 rounded-xl border border-line-strong bg-page px-3.5 text-sm text-ink placeholder:text-ink-muted focus-visible:border-primary focus-visible:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label={dict.chatbot.send}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-white transition-colors hover:bg-forest disabled:opacity-50 cursor-pointer"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
        <p className="mt-2 flex items-center gap-1.5 text-[10px] text-ink-muted">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-primary" />
          <span>{dict.chatbot.disclaimer}</span>
        </p>
      </div>
    </div>
  );

  if (embedded) return chatPanel;

  return (
    <>
      {open ? chatPanel : null}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close ACC AI Assistant" : "Open ACC AI Assistant"}
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 rounded-full border border-gold/40 bg-forest px-4 py-3 text-sm font-semibold text-white shadow-xl transition-transform hover:scale-[1.02] hover:bg-primary cursor-pointer"
      >
        {open ? (
          <X className="h-5 w-5 text-gold" />
        ) : (
          <MessageSquare className="h-5 w-5 text-gold" />
        )}
        <span className="hidden sm:inline">{dict.chatbot.name}</span>
      </button>
    </>
  );
}
