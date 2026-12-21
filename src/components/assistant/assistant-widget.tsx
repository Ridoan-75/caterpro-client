"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUp, ChefHat, RotateCcw, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api, errorMessage } from "@/lib/api";
import { bdt } from "@/lib/format";
import { cn } from "@/lib/utils";
import { ASSISTANT_EVENT } from "./assistant-events";

interface Suggestion {
  _id: string;
  name: string;
  image: string;
  category: string;
  pricePerPerson: number;
  minGuests: number;
  estimatedTotal?: number;
  withinBudget?: boolean;
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  suggestions?: Suggestion[];
  error?: boolean;
}

const STARTERS = [
  "Birthday party for 80 guests, budget 40,000 BDT",
  "Wedding for 250 guests with kacchi",
  "How does payment work?",
  "Can I cancel a booking?",
];

const GREETING: ChatMessage = {
  role: "assistant",
  content:
    "Hi! I'm CaterPro Assistant. Tell me your event type, guest count, budget and favourite dishes, and I'll suggest real packages from our catalog. I can also explain booking and payment.",
};

/** Renders **bold**, [Package Name] and simple bullet lines without pulling in a markdown library. */
function RichText({ text }: { text: string }) {
  const lines = text.split("\n").filter((l, i, arr) => l.trim() !== "" || (i > 0 && arr[i - 1].trim() !== ""));
  const renderInline = (line: string, key: number) => {
    const parts = line.split(/(\*\*[^*]+\*\*|\[[^\]]+\])/g);
    return (
      <span key={key}>
        {parts.map((part, i) =>
          /^\*\*.*\*\*$/.test(part) || /^\[.*\]$/.test(part) ? (
            <strong key={i} className="font-semibold text-ink">
              {part.replace(/^\*\*|\*\*$|^\[|\]$/g, "")}
            </strong>
          ) : (
            part
          ),
        )}
      </span>
    );
  };
  return (
    <div className="space-y-1.5">
      {lines.map((line, i) => {
        const bullet = line.match(/^\s*(?:[-*•]|\d+\.)\s+(.*)$/);
        if (bullet) {
          return (
            <div key={i} className="flex gap-2">
              <span className="mt-2 size-1.5 shrink-0 rounded-full bg-ember" />
              {renderInline(bullet[1], i)}
            </div>
          );
        }
        return line.trim() ? <p key={i}>{renderInline(line, i)}</p> : null;
      })}
    </div>
  );
}

export function AssistantWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([GREETING]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const send = useCallback(
    async (text: string) => {
      const content = text.trim();
      if (!content || loading) return;
      const history = [...messages.filter((m) => !m.error), { role: "user" as const, content }];
      setMessages(history);
      setInput("");
      setLoading(true);
      try {
        const payload = history
          .filter((m, i) => !(i === 0 && m === GREETING))
          .slice(-20)
          .map(({ role, content }) => ({ role, content }));
        const res = await api<{ data: { reply: string; suggestions: Suggestion[] } }>("/api/ai/chat", {
          method: "POST",
          body: { messages: payload },
        });
        setMessages((prev) => [...prev, { role: "assistant", content: res.data.reply, suggestions: res.data.suggestions }]);
      } catch (error) {
        setMessages((prev) => [...prev, { role: "assistant", content: errorMessage(error, "I couldn't reach the kitchen just now. Please try again in a moment."), error: true }]);
      } finally {
        setLoading(false);
      }
    },
    [loading, messages],
  );

  useEffect(() => {
    const handler = (event: Event) => {
      const prompt = (event as CustomEvent<{ prompt?: string }>).detail?.prompt;
      setOpen(true);
      if (prompt) setInput(prompt);
      setTimeout(() => inputRef.current?.focus(), 250);
    };
    window.addEventListener(ASSISTANT_EVENT, handler);
    return () => window.removeEventListener(ASSISTANT_EVENT, handler);
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading, open]);

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.section
            role="dialog"
            aria-label="CaterPro Assistant"
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-3 bottom-3 z-[60] flex h-[min(78dvh,620px)] flex-col overflow-hidden rounded-3xl border border-line bg-paper shadow-[0_30px_80px_-30px_rgba(30,25,21,0.55)] sm:inset-x-auto sm:bottom-24 sm:right-6 sm:w-[400px]"
          >
            <header className="flex items-center justify-between gap-3 bg-forest px-5 py-4 text-cream">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-full bg-saffron text-ink">
                  <ChefHat className="size-5" />
                </span>
                <div>
                  <p className="font-display text-lg leading-tight">CaterPro Assistant</p>
                  <p className="text-xs text-[#c3c9bd]">Answers from live package data</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setMessages([GREETING])}
                  className="grid size-8 place-items-center rounded-full text-cream/80 transition hover:bg-white/10 hover:text-cream"
                  aria-label="Start a new conversation"
                >
                  <RotateCcw className="size-4" />
                </button>
                <button type="button" onClick={() => setOpen(false)} className="grid size-8 place-items-center rounded-full text-cream/80 transition hover:bg-white/10 hover:text-cream" aria-label="Close assistant">
                  <X className="size-4" />
                </button>
              </div>
            </header>

            <div ref={scrollRef} className="scrollbar-thin flex-1 space-y-4 overflow-y-auto bg-cream/60 px-4 py-5">
              {messages.map((m, i) => (
                <div key={i} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
                  <div className={cn("max-w-[88%] space-y-3")}>
                    <div
                      className={cn(
                        "rounded-2xl px-4 py-3 text-sm leading-relaxed",
                        m.role === "user" ? "rounded-br-md bg-ember text-white" : m.error ? "rounded-bl-md border border-destructive/30 bg-destructive/5 text-ink" : "rounded-bl-md border border-line bg-paper text-ink",
                      )}
                    >
                      {m.role === "assistant" ? <RichText text={m.content} /> : m.content}
                    </div>
                    {!!m.suggestions?.length && (
                      <div className="space-y-2">
                        {m.suggestions.map((s) => (
                          <Link
                            key={s._id}
                            href={`/packages/${s._id}`}
                            className="flex items-center gap-3 rounded-xl border border-line bg-paper p-2 pr-3 transition hover:border-ember/40 hover:shadow-sm"
                          >
                            <div className="relative size-14 shrink-0 overflow-hidden rounded-lg">
                              <Image src={s.image} alt={s.name} fill sizes="56px" className="object-cover" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-semibold text-ink">{s.name}</p>
                              <p className="text-xs text-cocoa">
                                {bdt(s.pricePerPerson)}/guest · min {s.minGuests}
                              </p>
                              {s.estimatedTotal !== undefined && (
                                <p className={cn("text-xs font-semibold", s.withinBudget === false ? "text-destructive" : "text-[#1f6b41]")}>
                                  Est. total {bdt(s.estimatedTotal)}
                                </p>
                              )}
                            </div>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex justify-start">
                  <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-line bg-paper px-4 py-3.5" aria-label="Assistant is typing">
                    {[0, 1, 2].map((d) => (
                      <motion.span
                        key={d}
                        className="size-2 rounded-full bg-cocoa/60"
                        animate={{ opacity: [0.3, 1, 0.3], y: [0, -3, 0] }}
                        transition={{ duration: 0.9, repeat: Infinity, delay: d * 0.15 }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {messages.length === 1 && !loading && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {STARTERS.map((s) => (
                    <button key={s} type="button" onClick={() => send(s)} className="rounded-full border border-line bg-paper px-3 py-1.5 text-xs font-medium text-ink transition hover:border-ember hover:text-ember">
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
              className="flex items-end gap-2 border-t border-line bg-paper p-3"
            >
              <label htmlFor="assistant-input" className="sr-only">
                Message CaterPro Assistant
              </label>
              <textarea
                id="assistant-input"
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value.slice(0, 1500))}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    send(input);
                  }
                }}
                rows={1}
                placeholder="e.g. Corporate lunch for 40, budget 30k"
                className="max-h-28 min-h-11 flex-1 resize-none rounded-2xl border border-input bg-cream/50 px-4 py-3 text-sm text-ink placeholder:text-cocoa/70 focus:border-ember focus:outline-none"
              />
              <Button type="submit" size="icon" disabled={loading || !input.trim()} aria-label="Send message">
                <ArrowUp />
              </Button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={() => setOpen((o) => !o)}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.97 }}
        className={cn(
          "fixed bottom-5 right-5 z-[59] flex items-center gap-2 rounded-full bg-ink py-3 pl-3 pr-5 text-sm font-semibold text-cream shadow-[0_16px_40px_-16px_rgba(30,25,21,0.7)] sm:bottom-6 sm:right-6",
          open && "max-sm:hidden",
        )}
        aria-expanded={open}
        aria-label={open ? "Close CaterPro Assistant" : "Open CaterPro Assistant"}
      >
        <span className="grid size-8 place-items-center rounded-full bg-saffron text-ink">{open ? <X className="size-4" /> : <Sparkles className="size-4" />}</span>
        {open ? "Close" : "Ask CaterPro"}
      </motion.button>
    </>
  );
}
