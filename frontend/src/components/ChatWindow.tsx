import { useEffect, useRef, useState } from "react";
import type { ChatMessage, Language, Source } from "../types";
import { MessageBubble } from "./MessageBubble";
import { t } from "../i18n";

type Props = {
  messages: ChatMessage[];
  loading: boolean;
  loadingHistory: boolean;
  lang: Language;
  empty: boolean;
  title?: string | null;
  onSendExample: (text: string) => void;
  onOpenSource: (source: Source) => void;
};

export function ChatWindow({
  messages,
  loading,
  loadingHistory,
  lang,
  empty,
  title,
  onSendExample,
  onOpenSource,
}: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const [showScrollBtn, setShowScrollBtn] = useState(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, loading]);

  const handleScroll = () => {
    const el = containerRef.current;
    if (!el) return;
    const distanceFromBottom =
      el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBtn(distanceFromBottom > 200);
  };

  const scrollToBottom = () => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  /* ---------- Title bar (always shown) ---------- */
  const titleBar = (
    <div className="hidden h-12 shrink-0 items-center border-b border-zinc-200 bg-white px-6 md:flex dark:border-zinc-800 dark:bg-zinc-900">
      <span
        className="truncate text-sm font-medium text-zinc-700 dark:text-zinc-200"
        title={title ?? undefined}
      >
        {title ?? t(lang, "newConversation")}
      </span>
    </div>
  );

  /* ---------- Empty state with example questions ---------- */
  if (empty && !loadingHistory) {
    const examples: ("example1" | "example2" | "example3" | "example4")[] = [
      "example1",
      "example2",
      "example3",
      "example4",
    ];

    return (
      <>
        {titleBar}
        <div className="custom-scrollbar flex-1 overflow-y-auto">
          <div className="mx-auto flex min-h-full max-w-2xl flex-col items-center justify-center px-6 py-10 text-center">
            <div className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-teal-50 text-teal-600 dark:bg-teal-950/50 dark:text-teal-400">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-6 w-6"
              >
                <path d="M12 1.5a.75.75 0 0 1 .75.75V4.5a.75.75 0 0 1-1.5 0V2.25A.75.75 0 0 1 12 1.5ZM5.636 4.136a.75.75 0 0 1 1.06 0l1.592 1.591a.75.75 0 0 1-1.061 1.06l-1.591-1.59a.75.75 0 0 1 0-1.061ZM4.5 10.5a.75.75 0 0 1 0 1.5H2.25a.75.75 0 0 1 0-1.5H4.5Zm14.25 0a.75.75 0 0 1 .75.75v.001a.75.75 0 0 1-.75.749H21.75a.75.75 0 0 1 0-1.5h-3Zm-1.652-3.713a.75.75 0 0 1-1.061 0L14.443 5.197a.75.75 0 1 1 1.06-1.06l1.591 1.59a.75.75 0 0 1 0 1.06ZM12 7.5a4.5 4.5 0 0 0-4.5 4.5c0 1.49.722 2.81 1.836 3.638a3 3 0 0 1 1.04 1.886l.007.07a1.5 1.5 0 0 0 1.494 1.406h.246a1.5 1.5 0 0 0 1.494-1.406l.008-.07a3 3 0 0 1 1.04-1.886A4.493 4.493 0 0 0 16.5 12 4.5 4.5 0 0 0 12 7.5ZM10.5 21.75a.75.75 0 0 1 .75-.75h1.5a.75.75 0 0 1 0 1.5h-1.5a.75.75 0 0 1-.75-.75Z" />
              </svg>
            </div>
            <h2 className="mb-2 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              {t(lang, "welcomeTitle")}
            </h2>
            <p className="mb-8 max-w-md text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
              {t(lang, "welcomeSubtitle")}
            </p>

            <div className="w-full">
              <div className="mb-3 text-start text-xs font-medium uppercase tracking-wider text-zinc-500">
                {t(lang, "examplesTitle")}
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {examples.map((key) => (
                  <button
                    key={key}
                    onClick={() => onSendExample(t(lang, key))}
                    className="group flex items-start gap-3 rounded-xl bg-white p-4 text-start text-sm text-zinc-700 ring-1 ring-zinc-200 transition hover:bg-zinc-50 hover:ring-zinc-300 dark:bg-zinc-900 dark:text-zinc-200 dark:ring-zinc-800 dark:hover:bg-zinc-800/60 dark:hover:ring-zinc-700"
                  >
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-zinc-100 text-zinc-500 transition group-hover:bg-teal-50 group-hover:text-teal-600 dark:bg-zinc-800 dark:text-zinc-400 dark:group-hover:bg-teal-950/50 dark:group-hover:text-teal-400">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                        className="h-3 w-3"
                      >
                        <path
                          fillRule="evenodd"
                          d="M3 10a.75.75 0 0 1 .75-.75h10.638L10.23 5.29a.75.75 0 1 1 1.04-1.08l5.5 5.25a.75.75 0 0 1 0 1.08l-5.5 5.25a.75.75 0 1 1-1.04-1.08l4.158-3.96H3.75A.75.75 0 0 1 3 10Z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </span>
                    <span className="leading-relaxed">{t(lang, key)}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  /* ---------- Loading history ---------- */
  if (loadingHistory) {
    return (
      <>
        {titleBar}
        <div className="flex flex-1 items-center justify-center text-zinc-400 dark:text-zinc-500">
          <div className="flex items-center gap-2">
            <svg
              className="h-5 w-5 animate-spin text-zinc-400 dark:text-zinc-500"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 0 1 8-8V0C5.373 0 0 5.373 0 12h4Z"
              />
            </svg>
            <span className="text-sm">{t(lang, "loadingHistory")}</span>
          </div>
        </div>
      </>
    );
  }

  /* ---------- Conversation ---------- */
  return (
    <>
      {titleBar}
      <div className="relative flex-1 overflow-hidden">
        <div
          ref={containerRef}
          onScroll={handleScroll}
          className="custom-scrollbar h-full overflow-y-auto px-6 py-6"
        >
          <div className="mx-auto flex max-w-3xl flex-col gap-6">
            {messages.map((m, i) => {
              const isLast = i === messages.length - 1;
              const isPending =
                loading && isLast && m.role === "assistant" && !m.content;
              return (
                <MessageBubble
                  key={i}
                  message={m}
                  lang={lang}
                  onOpenSource={onOpenSource}
                  pending={isPending}
                />
              );
            })}
            <div ref={bottomRef} />
          </div>
        </div>

        {showScrollBtn && (
          <button
            onClick={scrollToBottom}
            className="absolute bottom-4 start-1/2 -translate-x-1/2 rounded-full bg-zinc-800 p-2 text-white shadow-lg transition hover:bg-zinc-700 dark:bg-zinc-700 dark:hover:bg-zinc-600"
            aria-label={t(lang, "scrollToBottom")}
            title={t(lang, "scrollToBottom")}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="h-5 w-5"
            >
              <path
                fillRule="evenodd"
                d="M10 3a.75.75 0 0 1 .75.75v10.638l3.96-4.158a.75.75 0 1 1 1.08 1.04l-5.25 5.5a.75.75 0 0 1-1.08 0l-5.25-5.5a.75.75 0 1 1 1.08-1.04l3.96 4.158V3.75A.75.75 0 0 1 10 3Z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        )}
      </div>
    </>
  );
}
