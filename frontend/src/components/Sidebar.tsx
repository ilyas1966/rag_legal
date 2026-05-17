import type { DiscussionSummary, Language, Theme } from "../types";
import { t } from "../i18n";
import { ThemeToggle } from "./ThemeToggle";

type Props = {
  discussions: DiscussionSummary[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
  onDelete: (id: string) => void;
  userEmail: string;
  onSignOut: () => void;
  lang: Language;
  onLangChange: (lang: Language) => void;
  theme: Theme;
  onToggleTheme: () => void;
  isAdmin: boolean;
  onOpenAdmin: () => void;
  onCloseMobile?: () => void;
};

type GroupKey = "today" | "yesterday" | "week" | "earlier";

const GROUP_LABEL_KEY: Record<GroupKey, "groupToday" | "groupYesterday" | "groupThisWeek" | "groupEarlier"> = {
  today: "groupToday",
  yesterday: "groupYesterday",
  week: "groupThisWeek",
  earlier: "groupEarlier",
};

const GROUP_ORDER: GroupKey[] = ["today", "yesterday", "week", "earlier"];

function classifyDate(iso: string): GroupKey {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "earlier";

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfYesterday = new Date(startOfToday.getTime() - 24 * 60 * 60 * 1000);
  const startOfWeek = new Date(startOfToday.getTime() - 7 * 24 * 60 * 60 * 1000);

  if (date >= startOfToday) return "today";
  if (date >= startOfYesterday) return "yesterday";
  if (date >= startOfWeek) return "week";
  return "earlier";
}

export function Sidebar({
  discussions,
  selectedId,
  onSelect,
  onNew,
  onDelete,
  userEmail,
  onSignOut,
  lang,
  onLangChange,
  theme,
  onToggleTheme,
  isAdmin,
  onOpenAdmin,
  onCloseMobile,
}: Props) {
  const handleSelect = (id: string) => {
    onSelect(id);
    onCloseMobile?.();
  };

  // Group discussions by recency. Discussions are already sorted newest-first
  // by the API; we preserve that order within each group.
  const groups: Record<GroupKey, DiscussionSummary[]> = {
    today: [],
    yesterday: [],
    week: [],
    earlier: [],
  };
  for (const d of discussions) {
    groups[classifyDate(d.updated_at)].push(d);
  }

  return (
    <aside className="flex h-full w-72 shrink-0 flex-col bg-zinc-900 text-zinc-200 dark:bg-zinc-950">
      {/* Brand row */}
      <div className="flex items-center gap-2 px-4 pt-4 pb-3">
        <div className="grid h-8 w-8 place-items-center rounded-lg bg-zinc-50 text-sm font-bold text-zinc-900">
          R
        </div>
        <span className="text-base font-semibold tracking-tight text-zinc-50">
          {t(lang, "appName")}
        </span>
      </div>

      {/* Action buttons */}
      <div className="px-4 pb-3">
        <button
          onClick={() => {
            onNew();
            onCloseMobile?.();
          }}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-zinc-800 px-3 py-2 text-sm font-medium text-zinc-100 ring-1 ring-zinc-700 transition hover:bg-zinc-700"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="h-4 w-4"
          >
            <path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z" />
          </svg>
          {t(lang, "newDiscussion")}
        </button>
        {isAdmin && (
          <button
            onClick={() => {
              onOpenAdmin();
              onCloseMobile?.();
            }}
            className="mt-2 w-full rounded-lg bg-teal-700 px-3 py-2 text-sm font-medium text-teal-50 ring-1 ring-teal-600 transition hover:bg-teal-600"
          >
            Admin Panel
          </button>
        )}
      </div>

      {/* Discussion list with date groupings */}
      <nav className="custom-scrollbar flex-1 overflow-y-auto px-2 pb-2">
        {discussions.length === 0 ? (
          <div className="px-3 py-2 text-sm text-zinc-500">
            {t(lang, "noDiscussions")}
          </div>
        ) : (
          GROUP_ORDER.filter((key) => groups[key].length > 0).map((key) => (
            <div key={key} className="mb-3">
              <div className="px-3 pb-1.5 pt-2 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                {t(lang, GROUP_LABEL_KEY[key])}
              </div>
              <ul className="space-y-0.5">
                {groups[key].map((d) => {
                  const active = d.discussion_id === selectedId;
                  return (
                    <li key={d.discussion_id} className="group relative">
                      <button
                        onClick={() => handleSelect(d.discussion_id)}
                        className={`block w-full truncate rounded-md px-3 py-2 text-start text-sm transition ${
                          active
                            ? "bg-zinc-700/60 text-zinc-50"
                            : "text-zinc-300 hover:bg-zinc-800/80"
                        }`}
                        title={d.title}
                      >
                        {d.title}
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (window.confirm(t(lang, "confirmDelete"))) {
                            onDelete(d.discussion_id);
                          }
                        }}
                        className="absolute end-1.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-zinc-500 opacity-0 transition hover:bg-zinc-700 hover:text-red-400 group-hover:opacity-100"
                        aria-label={t(lang, "deleteDiscussion")}
                        title={t(lang, "deleteDiscussion")}
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                          className="h-3.5 w-3.5"
                        >
                          <path
                            fillRule="evenodd"
                            d="M8.75 1A2.75 2.75 0 0 0 6 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 1 0 .23 1.482l.149-.022.841 10.518A2.75 2.75 0 0 0 7.596 19h4.807a2.75 2.75 0 0 0 2.742-2.53l.841-10.52.149.023a.75.75 0 0 0 .23-1.482A41.03 41.03 0 0 0 14 4.193V3.75A2.75 2.75 0 0 0 11.25 1h-2.5ZM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4ZM8.58 7.72a.75.75 0 0 0-1.5.06l.3 7.5a.75.75 0 1 0 1.5-.06l-.3-7.5Zm4.34.06a.75.75 0 1 0-1.5-.06l-.3 7.5a.75.75 0 1 0 1.5.06l.3-7.5Z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))
        )}
      </nav>

      {/* Footer: lang, theme, account */}
      <div className="border-t border-zinc-800 p-4 text-sm dark:border-zinc-900">
        <div className="mb-3 flex items-center gap-2">
          <span className="text-xs uppercase tracking-wider text-zinc-500">
            {t(lang, "language")}
          </span>
          <div className="ms-auto inline-flex overflow-hidden rounded-md ring-1 ring-zinc-700">
            {(["ar", "fr"] as Language[]).map((l) => (
              <button
                key={l}
                onClick={() => onLangChange(l)}
                className={`px-2 py-1 text-xs uppercase ${
                  lang === l
                    ? "bg-zinc-700 text-zinc-50"
                    : "bg-zinc-900 text-zinc-400 hover:bg-zinc-800 dark:bg-zinc-950"
                }`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-3 flex items-center gap-2">
          <span className="text-xs uppercase tracking-wider text-zinc-500">
            {t(lang, "theme")}
          </span>
          <div className="ms-auto">
            <ThemeToggle
              theme={theme}
              onToggle={onToggleTheme}
              lang={lang}
              variant="dark-surface"
            />
          </div>
        </div>

        <div className="mb-2 truncate text-xs text-zinc-400" title={userEmail}>
          {userEmail}
        </div>
        <button
          onClick={onSignOut}
          className="w-full rounded-md px-3 py-2 text-sm text-zinc-300 ring-1 ring-zinc-700 transition hover:bg-zinc-800"
        >
          {t(lang, "signOut")}
        </button>
      </div>
    </aside>
  );
}
