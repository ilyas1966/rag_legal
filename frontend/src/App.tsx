import { useCallback, useEffect, useRef, useState } from "react";
import keycloak from "./auth/keycloak";
import { isGuest, exitGuestMode } from "./auth/guest";
import {
  askInDiscussionStream,
  createDiscussion,
  deleteDiscussion,
  getHistory,
  listDiscussions,
} from "./api/discussions";
import { Layout } from "./components/Layout";
import { Sidebar } from "./components/Sidebar";
import { ChatWindow } from "./components/ChatWindow";
import { MessageInput } from "./components/MessageInput";
import { ToastContainer, type ToastItem } from "./components/Toast";
import { AdminPanel } from "./components/AdminPanel";
import { LandingPage } from "./components/LandingPage";
import { SourcePanel } from "./components/SourcePanel";
import { useLanguage } from "./hooks/useLanguage";
import { useTheme } from "./hooks/useTheme";
import type { ChatMessage, DiscussionSummary, Source } from "./types";
import { t } from "./i18n";

type TokenClaims = {
  preferred_username?: string;
  email?: string;
  realm_access?: {
    roles?: string[];
  };
  resource_access?: Record<string, { roles?: string[] }>;
};

/* ------------------------------------------------------------------ */
/* Keycloak Error Screen                                              */
/* ------------------------------------------------------------------ */
function KeycloakErrorScreen({ lang }: { lang: "ar" | "fr" }) {
  return (
    <main className="grid h-screen place-items-center bg-zinc-50 p-6 dark:bg-zinc-950">
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-zinc-200 dark:bg-zinc-900 dark:ring-zinc-800">
        <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-full bg-red-50 text-red-500 dark:bg-red-950/40 dark:text-red-400">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="h-6 w-6"
          >
            <path
              fillRule="evenodd"
              d="M9.401 3.003c1.155-2 4.043-2 5.197 0l7.355 12.748c1.154 2-.29 4.5-2.599 4.5H4.645c-2.309 0-3.752-2.5-2.598-4.5L9.4 3.003ZM12 8.25a.75.75 0 0 1 .75.75v3.75a.75.75 0 0 1-1.5 0V9a.75.75 0 0 1 .75-.75Zm0 8.25a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Z"
              clipRule="evenodd"
            />
          </svg>
        </div>
        <h1 className="mb-2 text-xl font-semibold text-zinc-900 dark:text-zinc-50">
          {t(lang, "appName")}
        </h1>
        <p className="mb-6 text-sm text-zinc-500 dark:text-zinc-400">
          {t(lang, "errorKeycloak")}
        </p>
        <button
          onClick={() => window.location.reload()}
          className="w-full rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-700 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          {t(lang, "retryConnection")}
        </button>
      </div>
    </main>
  );
}

/* ------------------------------------------------------------------ */
/* App                                                                */
/* ------------------------------------------------------------------ */
let toastIdCounter = 0;

function App({ keycloakError }: { keycloakError: boolean }) {
  const [lang, setLang] = useLanguage();
  const { theme, toggle: toggleTheme } = useTheme();
  const guest = isGuest();
  const authed = guest || (keycloak.authenticated ?? false);

  const [discussions, setDiscussions] = useState<DiscussionSummary[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [thinking, setThinking] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [activeSource, setActiveSource] = useState<Source | null>(null);
  const [sourcePanelOpen, setSourcePanelOpen] = useState(false);
  // Discussions whose first ask is currently streaming — skip the history
  // fetch for these so it doesn't overwrite the live message list.
  const skipHistoryFor = useRef<Set<string>>(new Set());

  const openSource = useCallback((source: Source) => {
    setActiveSource(source);
    setSourcePanelOpen(true);
  }, []);

  const closeSourcePanel = useCallback(() => {
    setSourcePanelOpen(false);
  }, []);

  /* Toast helpers */
  const addToast = useCallback(
    (message: string, type: ToastItem["type"] = "error") => {
      setToasts((prev) => [
        ...prev,
        { id: ++toastIdCounter, message, type },
      ]);
    },
    []
  );

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  /* Data fetching */
  const refreshDiscussions = useCallback(async () => {
    try {
      const items = await listDiscussions();
      setDiscussions(items);
    } catch {
      addToast(t(lang, "errorGeneric"));
    }
  }, [addToast, lang]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (authed) void refreshDiscussions();
  }, [authed, refreshDiscussions]);

  /* Load history when switching discussions */
  useEffect(() => {
    if (!selectedId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setMessages([]);
      return;
    }
    if (skipHistoryFor.current.has(selectedId)) {
      skipHistoryFor.current.delete(selectedId);
      return;
    }
    let cancelled = false;
    setLoadingHistory(true);

    getHistory(selectedId)
      .then((msgs) => {
        if (!cancelled) setMessages(msgs);
      })
      .catch(() => {
        if (!cancelled) addToast(t(lang, "errorGeneric"));
      })
      .finally(() => {
        if (!cancelled) setLoadingHistory(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedId, addToast, lang]);

  /* Actions */
  const handleNewDiscussion = async () => {
    try {
      const id = await createDiscussion();
      skipHistoryFor.current.add(id);
      setSelectedId(id);
      setMessages([]);
      await refreshDiscussions();
    } catch {
      addToast(t(lang, "errorGeneric"));
    }
  };

  const handleDeleteDiscussion = async (id: string) => {
    try {
      await deleteDiscussion(id);
      if (selectedId === id) {
        setSelectedId(null);
        setMessages([]);
      }
      await refreshDiscussions();
    } catch {
      addToast(t(lang, "errorGeneric"));
    }
  };

  const handleSend = async (text: string) => {
    let discussionId = selectedId;
    if (!discussionId) {
      try {
        discussionId = await createDiscussion();
        skipHistoryFor.current.add(discussionId);
        setSelectedId(discussionId);
      } catch {
        addToast(t(lang, "errorGeneric"));
        return;
      }
    }

    setMessages((prev) => [
      ...prev,
      { role: "user", content: text },
      { role: "assistant", content: "" },
    ]);
    setThinking(true);

    const updateLastAssistant = (mut: (m: ChatMessage) => ChatMessage) => {
      setMessages((prev) => {
        if (prev.length === 0) return prev;
        const last = prev[prev.length - 1];
        if (last.role !== "assistant") return prev;
        const next = prev.slice();
        next[next.length - 1] = mut(last);
        return next;
      });
    };

    // Typewriter pacing: Gemini's stream=True often emits 2-3 large chunks per
    // answer, so we buffer received text and reveal one word at every tick so
    // the UI feels word-by-word regardless of upstream chunking.
    const buffer = { text: "" };
    let streamDone = false;
    const WORD_DELAY_MS = 35;
    const sleep = (ms: number) =>
      new Promise<void>((resolve) => setTimeout(resolve, ms));

    const revealLoop = async () => {
      while (true) {
        if (buffer.text.length === 0) {
          if (streamDone) return;
          await sleep(20);
          continue;
        }
        const match = buffer.text.match(/^\s*\S+/);
        const piece = match ? match[0] : buffer.text;
        buffer.text = buffer.text.slice(piece.length);
        updateLastAssistant((m) => ({ ...m, content: m.content + piece }));
        await sleep(WORD_DELAY_MS);
      }
    };

    let gotAnswer = false;
    const revealPromise = revealLoop();

    try {
      await askInDiscussionStream(discussionId, text, lang, {
        onSources: (sources) => {
          updateLastAssistant((m) => ({ ...m, sources }));
        },
        onToken: (piece) => {
          setThinking(false);
          buffer.text += piece;
        },
        onDone: () => {
          gotAnswer = true;
        },
        onError: () => {
          // handled below
        },
      });

      streamDone = true;
      await revealPromise;

      if (!gotAnswer) {
        updateLastAssistant((m) => ({
          ...m,
          content: m.content || t(lang, "errorAnswer"),
        }));
        addToast(t(lang, "errorAnswer"));
      } else {
        void refreshDiscussions();
      }
    } catch {
      streamDone = true;
      await revealPromise.catch(() => undefined);
      addToast(t(lang, "errorAnswer"));
      updateLastAssistant((m) => ({ ...m, content: t(lang, "errorAnswer") }));
    } finally {
      setThinking(false);
    }
  };

  /* Render gates */
  if (keycloakError) return <KeycloakErrorScreen lang={lang} />;
  if (!authed)
    return (
      <LandingPage
        lang={lang}
        onLangChange={setLang}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
    );

  const claims = guest
    ? undefined
    : (keycloak.tokenParsed as TokenClaims | undefined);
  const email = guest
    ? t(lang, "guestUser")
    : claims?.email ?? claims?.preferred_username ?? "";
  const realmRoles = claims?.realm_access?.roles ?? [];
  const clientRoles = Object.values(claims?.resource_access ?? {}).flatMap(
    (entry) => entry.roles ?? []
  );
  const isAdmin = !guest && [...realmRoles, ...clientRoles].includes("admin");

  const handleSignOut = () => {
    if (guest) {
      exitGuestMode();
      window.location.reload();
    } else {
      keycloak.logout();
    }
  };

  const currentDiscussion =
    selectedId == null
      ? null
      : discussions.find((d) => d.discussion_id === selectedId) ?? null;

  return (
    <>
      <Layout
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((v) => !v)}
        sidebar={
          <Sidebar
            discussions={discussions}
            selectedId={selectedId}
            onSelect={setSelectedId}
            onNew={handleNewDiscussion}
            onDelete={handleDeleteDiscussion}
            userEmail={email}
            onSignOut={handleSignOut}
            lang={lang}
            onLangChange={setLang}
            theme={theme}
            onToggleTheme={toggleTheme}
            isAdmin={isAdmin}
            onOpenAdmin={() => setAdminOpen(true)}
            onCloseMobile={() => setSidebarOpen(false)}
          />
        }
        rightPanel={
          <SourcePanel
            source={activeSource}
            open={sourcePanelOpen}
            onClose={closeSourcePanel}
            lang={lang}
          />
        }
        rightPanelOpen={sourcePanelOpen}
        onCloseRightPanel={closeSourcePanel}
      >
        <ChatWindow
          messages={messages}
          loading={thinking}
          loadingHistory={loadingHistory}
          lang={lang}
          empty={!selectedId && messages.length === 0}
          title={currentDiscussion?.title}
          onSendExample={handleSend}
          onOpenSource={openSource}
        />
        <MessageInput disabled={thinking} onSend={handleSend} lang={lang} />
      </Layout>

      {isAdmin && (
        <AdminPanel
          open={adminOpen}
          onClose={() => setAdminOpen(false)}
          lang={lang}
          onNotify={addToast}
        />
      )}

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}

export default App;
