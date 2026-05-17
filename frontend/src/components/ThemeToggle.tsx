import type { Language, Theme } from "../types";
import { t } from "../i18n";

type Props = {
  theme: Theme;
  onToggle: () => void;
  lang: Language;
  variant?: "light-surface" | "dark-surface";
};

/**
 * Theme toggle button. Uses a sun icon in dark mode (click to switch
 * back to light) and a moon icon in light mode. The `variant` controls
 * the styling so it sits well on either a light or a dark background.
 */
export function ThemeToggle({
  theme,
  onToggle,
  lang,
  variant = "light-surface",
}: Props) {
  const label = t(lang, "toggleTheme");

  const base =
    "grid h-9 w-9 place-items-center rounded-lg transition focus:outline-none focus-visible:ring-2";
  const styles =
    variant === "dark-surface"
      ? "text-zinc-300 ring-1 ring-zinc-700 hover:bg-zinc-800 focus-visible:ring-zinc-500"
      : "text-zinc-600 ring-1 ring-zinc-200 hover:bg-zinc-100 dark:text-zinc-300 dark:ring-zinc-700 dark:hover:bg-zinc-800 focus-visible:ring-zinc-400";

  return (
    <button
      onClick={onToggle}
      aria-label={label}
      title={label}
      className={`${base} ${styles}`}
    >
      {theme === "dark" ? (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="h-4.5 w-4.5"
          width={18}
          height={18}
        >
          <path d="M12 2.25a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-1.5 0V3a.75.75 0 0 1 .75-.75ZM7.5 12a4.5 4.5 0 1 1 9 0 4.5 4.5 0 0 1-9 0ZM18.894 6.166a.75.75 0 0 0-1.06-1.06l-1.06 1.06a.75.75 0 1 0 1.06 1.06l1.06-1.06ZM21.75 12a.75.75 0 0 1-.75.75h-1.5a.75.75 0 0 1 0-1.5H21a.75.75 0 0 1 .75.75ZM17.834 18.894a.75.75 0 0 0 1.06-1.06l-1.06-1.06a.75.75 0 1 0-1.06 1.06l1.06 1.06ZM12 18a.75.75 0 0 1 .75.75V21a.75.75 0 0 1-1.5 0v-2.25A.75.75 0 0 1 12 18ZM7.226 17.834a.75.75 0 0 0-1.06-1.06l-1.06 1.06a.75.75 0 0 0 1.06 1.06l1.06-1.06ZM4.5 12a.75.75 0 0 1-.75.75H2.25a.75.75 0 0 1 0-1.5h1.5A.75.75 0 0 1 4.5 12ZM6.166 5.106a.75.75 0 0 0-1.06 1.06l1.06 1.06a.75.75 0 0 0 1.06-1.06l-1.06-1.06Z" />
        </svg>
      ) : (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="h-4.5 w-4.5"
          width={18}
          height={18}
        >
          <path
            fillRule="evenodd"
            d="M9.528 1.718a.75.75 0 0 1 .162.819A8.97 8.97 0 0 0 9 6a9 9 0 0 0 9 9 8.97 8.97 0 0 0 3.463-.69.75.75 0 0 1 .981.98 10.503 10.503 0 0 1-9.694 6.46c-5.799 0-10.5-4.7-10.5-10.5 0-4.368 2.667-8.112 6.46-9.694a.75.75 0 0 1 .818.162Z"
            clipRule="evenodd"
          />
        </svg>
      )}
    </button>
  );
}
