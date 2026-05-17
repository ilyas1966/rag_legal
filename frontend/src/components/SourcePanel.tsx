import { useEffect } from "react";
import type { Language, Source } from "../types";
import { t } from "../i18n";

type Props = {
  source: Source | null;
  open: boolean;
  onClose: () => void;
  lang: Language;
};

export function SourcePanel({ source, open, onClose, lang }: Props) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <aside
      className={`flex h-full w-full flex-col border-s border-zinc-200 bg-white text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 ${
        open ? "" : "hidden"
      }`}
    >
      <header className="flex items-center justify-between border-b border-zinc-200 px-5 py-3.5 dark:border-zinc-800">
        <div className="flex items-center gap-2">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="h-4 w-4 text-teal-600 dark:text-teal-400"
          >
            <path d="M5.625 1.5c-1.036 0-1.875.84-1.875 1.875v17.25c0 1.035.84 1.875 1.875 1.875h12.75c1.035 0 1.875-.84 1.875-1.875V12.75A3.75 3.75 0 0 0 16.5 9h-1.875a1.875 1.875 0 0 1-1.875-1.875V5.25A3.75 3.75 0 0 0 9 1.5H5.625Z" />
            <path d="M12.971 1.816A5.23 5.23 0 0 1 14.25 5.25v1.875c0 .207.168.375.375.375H16.5a5.23 5.23 0 0 1 3.434 1.279 9.768 9.768 0 0 0-6.963-6.963Z" />
          </svg>
          <h2 className="text-sm font-semibold">
            {t(lang, "sourcePanelTitle")}
          </h2>
        </div>
        <button
          onClick={onClose}
          aria-label={t(lang, "closeSource")}
          className="grid h-8 w-8 place-items-center rounded-md text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="h-4 w-4"
          >
            <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
          </svg>
        </button>
      </header>

      {source === null ? (
        <div className="flex flex-1 items-center justify-center px-6 text-center text-sm text-zinc-500 dark:text-zinc-400">
          {t(lang, "sourcePanelEmpty")}
        </div>
      ) : (
        <div className="custom-scrollbar flex-1 overflow-y-auto px-5 py-4">
          {/* Metadata block */}
          <dl className="mb-5 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
            <dt className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-500">
              {t(lang, "file")}
            </dt>
            <dd className="break-words font-medium text-zinc-800 dark:text-zinc-200">
              {source.file ?? "—"}
            </dd>

            {source.page != null && (
              <>
                <dt className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                  {t(lang, "page")}
                </dt>
                <dd className="text-zinc-800 dark:text-zinc-200">
                  {source.page}
                </dd>
              </>
            )}
          </dl>

          {/* Full text block */}
          <div className="mb-2 text-xs font-medium uppercase tracking-wider text-zinc-500">
            {t(lang, "fullText")}
          </div>
          <div className="source-chunk rounded-lg bg-zinc-50 p-4 text-base leading-loose text-zinc-700 ring-1 ring-zinc-200 dark:bg-zinc-950 dark:text-zinc-300 dark:ring-zinc-800">
            <p dir="auto" className="whitespace-pre-wrap">{source.chunk_text}</p>
          </div>
        </div>
      )}
    </aside>
  );
}
