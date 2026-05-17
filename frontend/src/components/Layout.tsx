import type { ReactNode } from "react";

type Props = {
  sidebar: ReactNode;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  /** Optional right-side drawer (e.g. SourcePanel). Rendered as a 3rd
   *  column on desktop and an end-side overlay on mobile. */
  rightPanel?: ReactNode;
  rightPanelOpen?: boolean;
  onCloseRightPanel?: () => void;
  children: ReactNode;
};

export function Layout({
  sidebar,
  sidebarOpen,
  onToggleSidebar,
  rightPanel,
  rightPanelOpen = false,
  onCloseRightPanel,
  children,
}: Props) {
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-zinc-50 dark:bg-zinc-950">
      {/* Left sidebar — mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 md:hidden"
          onClick={onToggleSidebar}
        />
      )}

      {/* Left sidebar — mobile drawer */}
      <div
        className={`fixed inset-y-0 start-0 z-40 w-72 transform transition-transform duration-200 ease-in-out md:hidden ${
          sidebarOpen
            ? "translate-x-0 rtl:-translate-x-0"
            : "-translate-x-full rtl:translate-x-full"
        }`}
      >
        {sidebar}
      </div>

      {/* Left sidebar — desktop fixed column */}
      <div className="hidden h-full w-72 shrink-0 md:block">{sidebar}</div>

      {/* Main content */}
      <main className="flex h-full flex-1 flex-col overflow-hidden">
        {/* Mobile header with hamburger */}
        <div className="flex items-center gap-3 border-b border-zinc-200 bg-white px-4 py-2.5 md:hidden dark:border-zinc-800 dark:bg-zinc-900">
          <button
            onClick={onToggleSidebar}
            className="grid h-9 w-9 place-items-center rounded-lg text-zinc-600 transition hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
            aria-label="Toggle sidebar"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="h-5 w-5"
            >
              <path
                fillRule="evenodd"
                d="M3 6.75A.75.75 0 0 1 3.75 6h16.5a.75.75 0 0 1 0 1.5H3.75A.75.75 0 0 1 3 6.75ZM3 12a.75.75 0 0 1 .75-.75h16.5a.75.75 0 0 1 0 1.5H3.75A.75.75 0 0 1 3 12Zm0 5.25a.75.75 0 0 1 .75-.75h16.5a.75.75 0 0 1 0 1.5H3.75a.75.75 0 0 1-.75-.75Z"
                clipRule="evenodd"
              />
            </svg>
          </button>
          <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
            RAG Legall
          </span>
        </div>

        {children}
      </main>

      {/* Right panel — mobile backdrop */}
      {rightPanel && rightPanelOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={onCloseRightPanel}
        />
      )}

      {/* Right panel — mobile drawer */}
      {rightPanel && (
        <div
          className={`fixed inset-y-0 end-0 z-40 w-full max-w-md transform transition-transform duration-200 ease-in-out lg:hidden ${
            rightPanelOpen
              ? "translate-x-0 rtl:-translate-x-0"
              : "translate-x-full rtl:-translate-x-full"
          }`}
        >
          {rightPanel}
        </div>
      )}

      {/* Right panel — desktop fixed column (only when open) */}
      {rightPanel && rightPanelOpen && (
        <div className="hidden h-full w-96 shrink-0 lg:block">
          {rightPanel}
        </div>
      )}
    </div>
  );
}
