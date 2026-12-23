"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  Bot,
  Loader2,
  MessageCircle,
  RefreshCw,
  Send,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api, ApiError } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { AiChatHistoryEntry, AiChatResponse } from "@/types";

interface ChatMessage {
  id: number;
  role: "user" | "assistant";
  text: string;
}

const STARTER_PROMPTS = [
  "How is plastic recycled?",
  "Which category fits old electronics?",
  "How does pickup pricing work?",
  "What happens after I request a pickup?",
] as const;

const WELCOME_MESSAGE =
  "Hi! I'm Eco AI, your recycling assistant. Ask me how to sort a tricky item, which waste category it belongs to, or how EcoCollect pickup pricing works.";

const MAX_MESSAGE_LENGTH = 1000;
const MAX_HISTORY = 20;
const MAX_HISTORY_TEXT = 4000;

function toHistory(messages: ChatMessage[]): AiChatHistoryEntry[] {
  return messages.slice(-MAX_HISTORY).map((message) => ({
    role: message.role === "assistant" ? "model" : "user",
    text: message.text.slice(0, MAX_HISTORY_TEXT),
  }));
}

function errorCopy(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.isNetworkError) {
      return "We couldn't reach the EcoCollect server. Check your connection and try again.";
    }
    return error.message || "The assistant couldn't answer that right now.";
  }
  return "The assistant couldn't answer that right now. Please try again in a moment.";
}

/**
 * Floating Gemini-powered waste assistant.
 *
 * Mounted once at the app root. It is available to visitors on public pages
 * and to signed-in customers, and stays hidden inside operator/admin
 * workspaces.
 */
export function AiChatbot() {
  const pathname = usePathname();
  const { user, isLoading } = useAuth();

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const messageIdRef = useRef(0);
  const requestIdRef = useRef(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const isStaffRole = user?.role === "OPERATOR" || user?.role === "ADMIN";
  const isStaffPath =
    Boolean(pathname?.startsWith("/operator")) ||
    Boolean(pathname?.startsWith("/admin"));
  const visible = !isLoading && !isStaffRole && !isStaffPath;

  // Keep the newest message / typing indicator in view.
  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;
    container.scrollTop = container.scrollHeight;
  }, [messages, isSending, error, isOpen]);

  // Move focus into the composer whenever the panel opens.
  useEffect(() => {
    if (!isOpen) return;
    const frame = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [isOpen]);

  // Close with the Escape key.
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  // Ignore late responses after unmount.
  useEffect(() => {
    return () => {
      requestIdRef.current += 1;
    };
  }, []);

  const nextMessageId = () => {
    messageIdRef.current += 1;
    return messageIdRef.current;
  };

  const requestReply = async (message: string, historySource: ChatMessage[]) => {
    const requestId = ++requestIdRef.current;
    setIsSending(true);
    setError(null);

    try {
      const response = await api.post<AiChatResponse>(
        "/api/ai/chat",
        {
          message: message.slice(0, MAX_MESSAGE_LENGTH),
          history: toHistory(historySource),
        },
        { auth: false },
      );

      if (requestId !== requestIdRef.current) return;

      const reply =
        response.reply?.trim() ||
        "I'm sorry, I couldn't put together an answer for that. Could you rephrase your question?";

      setMessages((previous) => [
        ...previous,
        { id: nextMessageId(), role: "assistant", text: reply },
      ]);
    } catch (requestError) {
      if (requestId !== requestIdRef.current) return;
      setError(errorCopy(requestError));
    } finally {
      if (requestId === requestIdRef.current) {
        setIsSending(false);
      }
    }
  };

  const handleSend = (raw: string) => {
    const text = raw.trim();
    if (!text || isSending) return;

    const historySource = messages.slice();
    setInput("");
    setError(null);
    setMessages((previous) => [
      ...previous,
      { id: nextMessageId(), role: "user", text },
    ]);
    void requestReply(text, historySource);
  };

  const handleRetry = () => {
    if (isSending || messages.length === 0) return;
    let lastUserIndex = -1;
    for (let index = messages.length - 1; index >= 0; index -= 1) {
      if (messages[index].role === "user") {
        lastUserIndex = index;
        break;
      }
    }
    if (lastUserIndex === -1) return;
    const target = messages[lastUserIndex];
    void requestReply(target.text, messages.slice(0, lastUserIndex));
  };

  const clearChat = () => {
    requestIdRef.current += 1;
    setMessages([]);
    setError(null);
    setIsSending(false);
    setInput("");
    inputRef.current?.focus();
  };

  const closeChat = () => setIsOpen(false);

  if (!visible) return null;

  const showWelcome = messages.length === 0 && !isSending && !error;
  const showTyping = isSending;
  const remainingCharacters = MAX_MESSAGE_LENGTH - input.length;
  const canSend = input.trim().length > 0 && !isSending;

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="eco-ai-panel"
            id="eco-ai-panel"
            role="dialog"
            aria-modal="false"
            aria-label="Eco AI waste assistant"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="fixed bottom-3 right-3 z-40 flex h-[min(34rem,calc(100dvh-1.5rem))] w-[min(24rem,calc(100vw-1.5rem))] origin-bottom-right flex-col overflow-hidden rounded-3xl bg-white shadow-2xl shadow-emerald-950/25 ring-1 ring-emerald-950/10 sm:bottom-6 sm:right-6"
          >
            {/* Header */}
            <div className="relative overflow-hidden bg-gradient-to-r from-emerald-800 via-emerald-700 to-emerald-600 px-4 py-3.5 text-white">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-grid-light opacity-40"
              />
              <div className="relative flex items-center gap-3">
                <span className="relative grid size-10 shrink-0 place-items-center rounded-2xl bg-white/15 ring-1 ring-white/20">
                  <Bot className="size-5" aria-hidden="true" />
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-emerald-700 bg-lime-300"
                  />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold leading-tight">
                    Eco AI Assistant
                  </p>
                  <p className="mt-0.5 text-[0.7rem] text-emerald-50/80">
                    Recycling &amp; sorting guide
                  </p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={clearChat}
                  aria-label="Clear chat"
                  title="Clear chat"
                  className="size-9 rounded-xl text-white hover:bg-white/15 hover:text-white"
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={closeChat}
                  aria-label="Close chat"
                  title="Close chat"
                  className="size-9 rounded-xl text-white hover:bg-white/15 hover:text-white"
                >
                  <X className="size-4.5" aria-hidden="true" />
                </Button>
              </div>
            </div>

            {/* Messages */}
            <div
              ref={scrollRef}
              className="flex-1 space-y-4 overflow-y-auto overscroll-contain bg-emerald-50/40 px-4 py-4"
              aria-live="polite"
            >
              {showWelcome && (
                <div className="space-y-4">
                  <div className="flex items-start gap-2.5">
                    <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-emerald-600 text-white shadow-sm shadow-emerald-600/25">
                      <Bot className="size-3.5" aria-hidden="true" />
                    </span>
                    <div className="max-w-[85%] rounded-2xl rounded-bl-md bg-white px-4 py-2.5 text-sm leading-6 text-slate-700 shadow-sm ring-1 ring-slate-900/5">
                      {WELCOME_MESSAGE}
                    </div>
                  </div>

                  <div className="pl-[2.375rem]">
                    <p className="flex items-center gap-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-emerald-700">
                      <Sparkles className="size-3.5" aria-hidden="true" />
                      Try asking
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {STARTER_PROMPTS.map((prompt) => (
                        <button
                          key={prompt}
                          type="button"
                          onClick={() => handleSend(prompt)}
                          className="rounded-full border border-emerald-200 bg-white px-3 py-1.5 text-left text-xs font-medium text-emerald-800 shadow-sm transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/30"
                        >
                          {prompt}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {messages.map((message) =>
                message.role === "user" ? (
                  <div key={message.id} className="flex justify-end">
                    <div className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-emerald-600 px-4 py-2.5 text-sm leading-6 text-white shadow-sm shadow-emerald-600/20">
                      {message.text}
                    </div>
                  </div>
                ) : (
                  <div key={message.id} className="flex items-start gap-2.5">
                    <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-emerald-600 text-white shadow-sm shadow-emerald-600/25">
                      <Bot className="size-3.5" aria-hidden="true" />
                    </span>
                    <div className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-bl-md bg-white px-4 py-2.5 text-sm leading-6 text-slate-700 shadow-sm ring-1 ring-slate-900/5">
                      {message.text}
                    </div>
                  </div>
                ),
              )}

              {showTyping && (
                <div className="flex items-start gap-2.5">
                  <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-emerald-600 text-white shadow-sm shadow-emerald-600/25">
                    <Bot className="size-3.5" aria-hidden="true" />
                  </span>
                  <div className="flex items-center gap-2 rounded-2xl rounded-bl-md bg-white px-4 py-3 shadow-sm ring-1 ring-slate-900/5">
                    <span className="flex items-center gap-1" aria-hidden="true">
                      <span className="size-1.5 animate-bounce rounded-full bg-emerald-500 [animation-delay:-0.3s]" />
                      <span className="size-1.5 animate-bounce rounded-full bg-emerald-500 [animation-delay:-0.15s]" />
                      <span className="size-1.5 animate-bounce rounded-full bg-emerald-500" />
                    </span>
                    <span className="sr-only">Eco AI is typing…</span>
                  </div>
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="rounded-2xl border border-rose-200/80 bg-rose-50/90 p-3.5 text-rose-800"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertCircle
                      className="mt-0.5 size-4 shrink-0 text-rose-500"
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold">
                        The assistant couldn&apos;t reply
                      </p>
                      <p className="mt-1 text-xs leading-5 text-rose-700">
                        {error}
                      </p>
                      <button
                        type="button"
                        onClick={handleRetry}
                        disabled={isSending}
                        className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 text-[0.7rem] font-semibold text-rose-700 ring-1 ring-rose-200 transition-colors hover:bg-rose-100 disabled:opacity-60"
                      >
                        <RefreshCw className="size-3" aria-hidden="true" />
                        Try again
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Composer */}
            <div className="border-t border-emerald-950/5 bg-white p-3">
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  handleSend(input);
                }}
                className="flex items-center gap-2"
              >
                <label htmlFor="eco-ai-input" className="sr-only">
                  Ask the Eco AI assistant
                </label>
                <Input
                  ref={inputRef}
                  id="eco-ai-input"
                  type="text"
                  value={input}
                  onChange={(event) =>
                    setInput(event.target.value.slice(0, MAX_MESSAGE_LENGTH))
                  }
                  placeholder="Ask about sorting, pricing or pickups…"
                  maxLength={MAX_MESSAGE_LENGTH}
                  autoComplete="off"
                  disabled={!visible}
                  className="h-11 flex-1 rounded-xl border-emerald-200 bg-white px-3.5 text-sm shadow-sm focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20"
                />
                <Button
                  type="submit"
                  size="icon"
                  disabled={!canSend}
                  aria-label="Send message"
                  className="size-11 shrink-0 rounded-xl bg-emerald-600 text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-700 disabled:opacity-50"
                >
                  {isSending ? (
                    <Loader2 className="size-4.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Send className="size-4.5" aria-hidden="true" />
                  )}
                </Button>
              </form>
              <p className="mt-2 flex items-center justify-between gap-2 px-0.5 text-[0.64rem] leading-4 text-slate-400">
                <span>Eco AI can make mistakes — verify important details.</span>
                {input.length > MAX_MESSAGE_LENGTH - 150 && (
                  <span
                    className={cn(
                      "shrink-0 tabular-nums",
                      remainingCharacters < 20 ? "text-rose-500" : "text-slate-400",
                    )}
                  >
                    {remainingCharacters}
                  </span>
                )}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Launcher */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            key="eco-ai-launcher"
            type="button"
            onClick={() => setIsOpen(true)}
            aria-label="Open Eco AI waste assistant"
            aria-expanded={isOpen}
            aria-controls="eco-ai-panel"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="group fixed bottom-4 right-4 z-40 inline-flex h-14 items-center gap-2 rounded-full bg-emerald-600 pl-4 pr-4 text-sm font-semibold text-white shadow-2xl shadow-emerald-950/30 ring-1 ring-emerald-500/40 transition-all hover:-translate-y-0.5 hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-emerald-500/40 sm:bottom-6 sm:right-6 sm:pr-5"
          >
            <span className="relative grid size-9 shrink-0 place-items-center rounded-full bg-white/15">
              <MessageCircle className="size-5" aria-hidden="true" />
              <span
                aria-hidden="true"
                className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full bg-lime-300 ring-2 ring-emerald-600"
              />
            </span>
            <span className="hidden sm:inline">Ask Eco AI</span>
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
