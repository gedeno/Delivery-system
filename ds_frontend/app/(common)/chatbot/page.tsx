
"use client";

import { useState } from "react";
import {
  Bot,
  ChevronDown,
  FileText,
  Send,
  Sparkles,
  Store,
  Tag,
  User,
  Utensils
} from "lucide-react";

import api from "../../lib/api";

type Source = {
  text: string;
  score: number;
};

type Message = {
  role: "user" | "assistant";
  content: string;
  sources?: Source[];
};

/* ---------- Send question to backend AI ---------- */
const askAI = async (
  question: string,
  conversationId: string | null
) => {
  const formData = new FormData();

  formData.append("question", question);

  if (conversationId) {
    formData.append("conversation_id", conversationId);
  }

  const res = await api.post("/rag/ask/", formData);

  return res.data;
};

export default function ChatbotPage() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);

  // Conversation memory ID
  const [conversationId, setConversationId] = useState<string | null>(null);

  const addMessage = (m: Message) => {
    setMessages((prev) => [...prev, m]);
  };

  /* ---------- Send message ---------- */
  async function sendMessage() {
    const q = question.trim();

    if (!q || loading) return;

    addMessage({
      role: "user",
      content: q
    });

    setQuestion("");
    setLoading(true);

    try {
      const data = await askAI(q, conversationId);

      // Save conversation ID returned by backend
      setConversationId(data.conversation_id);

      addMessage({
        role: "assistant",
        content: data.answer,
        sources: data.sources || []
      });

    } catch (error: any) {
      addMessage({
        role: "assistant",
        content:
          error.response?.data?.error ||
          "Sorry, I couldn't connect to the AI server."
      });

    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] w-full bg-[#faf8f3] text-[#1b2b24] transition-colors dark:bg-neutral-950 dark:text-white">
      <style>{`
        @keyframes cb-rise{from{opacity:0;transform:translateY(14px) scale(.98)}to{opacity:1;transform:none}}
        @keyframes cb-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
        .cb-rise{animation:cb-rise .45s cubic-bezier(.2,.7,.2,1) both}
        .cb-float{animation:cb-float 4s ease-in-out infinite}
        @media (prefers-reduced-motion:reduce){.cb-rise,.cb-float{animation:none}}
      `}</style>

      <div className="flex min-h-[75vh] w-full flex-col px-4 pb-4 pt-6 sm:px-8 lg:px-12 xl:px-16">

        {/* Header */}
        <header className="cb-rise relative mb-6 overflow-hidden rounded-3xl bg-gradient-to-br from-[#237a57] via-[#1d6849] to-[#164d38] p-5 text-white shadow-lg sm:p-7 dark:from-emerald-900 dark:via-emerald-950 dark:to-neutral-900 dark:shadow-none dark:ring-1 dark:ring-emerald-400/10">

          <span aria-hidden className="pointer-events-none absolute -right-10 -top-14 size-48 rounded-full bg-white/10 blur-2xl dark:bg-emerald-400/10" />

          <span aria-hidden className="pointer-events-none absolute -bottom-16 left-1/3 size-48 rounded-full bg-[#f2a900]/20 blur-3xl motion-safe:animate-pulse dark:bg-amber-400/10" />

          <div className="relative flex items-center gap-4">

            <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white/15 backdrop-blur-sm dark:bg-white/5 dark:ring-1 dark:ring-white/10">
              <Bot size={28} aria-hidden />
            </span>

            <div className="min-w-0">

              <div className="flex flex-wrap items-center gap-3">

                <h1 className="text-[22px] font-bold tracking-tight sm:text-[28px]">
                  Restaurant AI Assistant
                </h1>

                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold backdrop-blur-sm">

                  <span className="relative flex size-2">
                    <span className="absolute inline-flex size-full rounded-full bg-emerald-300 opacity-70 motion-safe:animate-ping" />
                    <span className="relative inline-flex size-2 rounded-full bg-emerald-300" />
                  </span>

                  Online

                </span>

              </div>

              <p className="mt-1 text-[13px] text-white/80 sm:text-[14px]">
                Ask me about restaurants, menus, prices, and available food.
              </p>

            </div>
          </div>
        </header>

        {/* Chat messages */}
        <div className="flex-1 space-y-5">

          {messages.length === 0 && (
            <div className="cb-rise rounded-3xl border border-neutral-200 bg-white p-6 text-center shadow-sm transition-all duration-300 hover:shadow-md sm:p-10 dark:border-neutral-800 dark:bg-neutral-900 dark:shadow-none dark:hover:border-emerald-500/30">

              <span className="cb-float mx-auto grid size-16 place-items-center rounded-2xl bg-[#e3efe4] text-[#237a57] dark:bg-emerald-400/10 dark:text-emerald-400">
                <Sparkles size={30} aria-hidden />
              </span>

              <p className="mt-5 text-[22px] font-bold tracking-tight">
                Hello! 👋
              </p>

              <p className="mt-2 text-[15px] text-neutral-600 dark:text-neutral-300">
                How can I help you today?
              </p>

              <div className="mx-auto mt-6 grid max-w-xl gap-3 sm:grid-cols-3">

                {[
                  [Store, "Restaurants"],
                  [Utensils, "Menus"],
                  [Tag, "Prices"],
                ].map(([Icon, label]: any) => (

                  <div
                    key={label}
                    className="group flex items-center justify-center gap-2 rounded-2xl border border-neutral-200 bg-[#faf8f3] px-4 py-3 text-[13px] font-semibold transition-all duration-300 hover:-translate-y-1 hover:border-[#237a57]/50 hover:shadow-md dark:border-neutral-800 dark:bg-neutral-950 dark:hover:border-emerald-400/50"
                  >

                    <Icon
                      size={16}
                      aria-hidden
                      className="text-[#237a57] transition-transform group-hover:scale-125 dark:text-emerald-400"
                    />

                    {label}

                  </div>

                ))}

              </div>

              <p className="mx-auto mt-6 inline-block rounded-full bg-[#fdeee6] px-4 py-2 text-[12px] text-[#d4472f] dark:bg-[#d4472f]/15 dark:text-[#ff8a73]">
                Try asking: <b>Which restaurants sell Kitfo?</b>
              </p>

            </div>
          )}

          {messages.map((message, index) => {

            const isUser = message.role === "user";

            return (

              <div
                key={index}
                className={`cb-rise flex items-end gap-3 ${isUser ? "flex-row-reverse" : ""}`}
              >

                {/* Avatar */}
                <span
                  className={`grid size-9 shrink-0 place-items-center rounded-full text-white shadow-md ${
                    isUser
                      ? "bg-gradient-to-br from-[#d4472f] to-[#e2603f]"
                      : "bg-gradient-to-br from-[#237a57] to-[#2fae7b]"
                  }`}
                >
                  {isUser ? (
                    <User size={16} aria-hidden />
                  ) : (
                    <Bot size={18} aria-hidden />
                  )}
                </span>

                {/* Message bubble */}
                <div
                  className={`max-w-[85%] rounded-2xl p-4 shadow-sm lg:max-w-[70%] transition-shadow hover:shadow-md ${
                    isUser
                      ? "rounded-br-md bg-gradient-to-br from-[#237a57] to-[#1d6849] text-white dark:from-emerald-500 dark:to-emerald-600 dark:text-neutral-950"
                      : "rounded-bl-md border border-neutral-200 bg-white text-neutral-900 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100"
                  }`}
                >

                  <p className="whitespace-pre-wrap text-[14px] leading-relaxed sm:text-[15px]">
                    {message.content}
                  </p>

                  {/* Sources */}
                  {message.sources && message.sources.length > 0 && (

                    <details className="group mt-3 border-t border-neutral-200 pt-3 dark:border-neutral-800">

                      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-[13px] font-semibold text-[#237a57] transition-colors hover:text-[#1b6a49] dark:text-emerald-400 dark:hover:text-emerald-300 [&::-webkit-details-marker]:hidden">

                        <span className="flex items-center gap-2">
                          <FileText size={14} aria-hidden />
                          Sources ({message.sources.length})
                        </span>

                        <ChevronDown
                          size={16}
                          aria-hidden
                          className="transition-transform duration-300 group-open:rotate-180"
                        />

                      </summary>

                      {message.sources.map((source, i) => (

                        <div
                          key={i}
                          className="cb-rise mt-3 rounded-xl border border-neutral-200 bg-[#faf8f3] p-3 text-sm transition-colors hover:border-[#237a57]/40 dark:border-neutral-800 dark:bg-neutral-950 dark:hover:border-emerald-400/40"
                        >

                          <p className="whitespace-pre-wrap text-[13px] leading-relaxed text-neutral-700 dark:text-neutral-300">
                            {source.text.slice(0, 300)}
                            {source.text.length > 300 ? "..." : ""}
                          </p>

                          <div className="mt-3 flex items-center gap-3">

                            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">

                              <div
                                style={{
                                  width: `${Math.min(100, Math.max(0, source.score * 100))}%`
                                }}
                                className="h-full rounded-full bg-gradient-to-r from-[#237a57] to-[#2fae7b]"
                              />

                            </div>

                            <p className="shrink-0 text-[11px] text-neutral-500 dark:text-neutral-400">
                              Similarity: {source.score.toFixed(3)}
                            </p>

                          </div>

                        </div>

                      ))}

                    </details>

                  )}

                </div>

              </div>

            );

          })}

          {/* Loading */}
          {loading && (

            <div className="cb-rise flex items-end gap-3" role="status" aria-live="polite">

              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#237a57] to-[#2fae7b] text-white shadow-md">
                <Bot size={18} aria-hidden />
              </span>

              <div className="flex items-center gap-3 rounded-2xl rounded-bl-md border border-neutral-200 bg-white px-4 py-3.5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">

                <span className="flex gap-1" aria-hidden>

                  {[0, 1, 2].map((i) => (

                    <span
                      key={i}
                      style={{ animationDelay: `${i * 150}ms` }}
                      className="size-2 rounded-full bg-[#237a57] motion-safe:animate-bounce dark:bg-emerald-400"
                    />

                  ))}

                </span>

                <p className="text-[13px] text-neutral-500 dark:text-neutral-400">
                  AI is thinking...
                </p>

              </div>

            </div>

          )}

        </div>

        {/* Message input */}
        <div className="sticky bottom-0 -mx-4 mt-6 bg-gradient-to-t from-[#faf8f3] via-[#faf8f3] to-transparent px-4 pb-2 pt-6 sm:-mx-8 sm:px-8 lg:-mx-12 lg:px-12 xl:-mx-16 xl:px-16 dark:from-neutral-950 dark:via-neutral-950">

          <div className="flex items-center gap-2 rounded-2xl border border-neutral-200 bg-white p-2 shadow-xl shadow-[#1b2b24]/5 transition-all duration-300 focus-within:border-[#237a57] focus-within:ring-2 focus-within:ring-[#237a57]/30 hover:border-[#237a57]/50 dark:border-neutral-800 dark:bg-neutral-900 dark:shadow-none dark:focus-within:border-emerald-400 dark:focus-within:ring-emerald-400/30 dark:hover:border-emerald-400/50">

            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") sendMessage();
              }}
              placeholder="Ask about restaurants or food..."
              disabled={loading}
              className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-[15px] text-neutral-900 outline-none placeholder:text-neutral-400 disabled:opacity-60 dark:text-neutral-100 dark:placeholder:text-neutral-500"
            />

            <button
              onClick={sendMessage}
              disabled={loading || !question.trim()}
              className="group relative inline-flex items-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-[#d4472f] to-[#e2603f] px-4 py-3 text-[14px] font-semibold text-white shadow-md shadow-[#d4472f]/25 transition-all enabled:hover:-translate-y-0.5 enabled:hover:shadow-lg enabled:active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 sm:px-6"
            >

              <span aria-hidden className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/4 skew-x-12 bg-white/25 transition-transform duration-700 group-enabled:group-hover:translate-x-[600%]" />

              <span className="hidden sm:inline">Send</span>

              <Send
                size={16}
                aria-hidden
                className="transition-transform duration-200 group-enabled:group-hover:translate-x-0.5 group-enabled:group-hover:-translate-y-0.5"
              />

            </button>

          </div>

          <p className="mt-2 text-center text-[11px] text-neutral-500 dark:text-neutral-400">
            Press Enter to send · AI answers can be wrong, check the sources
          </p>

        </div>

      </div>
    </div>
  );
}
