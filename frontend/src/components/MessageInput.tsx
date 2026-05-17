import { useRef, useState, type KeyboardEvent } from "react";
import type { Language } from "../types";
import { t } from "../i18n";

type Props = {
  disabled: boolean;
  onSend: (text: string) => void;
  lang: Language;
};

export function MessageInput({ disabled, onSend, lang }: Props) {
  const [value, setValue] = useState("");
  const wrapRef = useRef<HTMLDivElement>(null);

  const submit = () => {
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setValue("");
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <div className="border-t border-zinc-200 bg-white px-6 py-4 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="mx-auto flex max-w-3xl items-end gap-2 rounded-2xl bg-zinc-50 p-2 ring-1 ring-zinc-200 focus-within:ring-zinc-400 dark:bg-zinc-800 dark:ring-zinc-700 dark:focus-within:ring-zinc-500">
        <div
          ref={wrapRef}
          className="auto-grow-wrap flex-1"
          data-replicated-value={value}
        >
          <textarea
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder={t(lang, "placeholder")}
            disabled={disabled}
            rows={1}
            className="max-h-40 min-h-[2.5rem] w-full bg-transparent px-3 py-2 text-sm leading-relaxed text-zinc-900 placeholder:text-zinc-400 focus:outline-none disabled:opacity-60 dark:text-zinc-100 dark:placeholder:text-zinc-500"
          />
        </div>
        <button
          onClick={submit}
          disabled={disabled || value.trim() === ""}
          aria-label={t(lang, "send")}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-zinc-900 text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:bg-zinc-300 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200 dark:disabled:bg-zinc-700 dark:disabled:text-zinc-500"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="h-5 w-5 rtl:scale-x-[-1]"
            aria-hidden="true"
          >
            <path d="M3.4 20.4 21.85 12.92a1 1 0 0 0 0-1.84L3.4 3.6a1 1 0 0 0-1.36 1.18L4.5 11.5l9.5.5-9.5.5-2.46 6.72a1 1 0 0 0 1.36 1.18Z" />
          </svg>
        </button>
      </div>
    </div>
  );
}
