import keycloak from "../auth/keycloak";
import { enterGuestMode } from "../auth/guest";
import { t } from "../i18n";

function enterAsGuest() {
  enterGuestMode();
  window.location.reload();
}
import type { Language, Theme } from "../types";
import { ThemeToggle } from "./ThemeToggle";

type Props = {
  lang: Language;
  onLangChange: (lang: Language) => void;
  theme: Theme;
  onToggleTheme: () => void;
};

/* ------------------------------------------------------------------ */
/* Inline icon set — matches the heroicons style used elsewhere       */
/* ------------------------------------------------------------------ */
function IconBilingual() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-6 w-6"
    >
      <path d="M9 2.25a.75.75 0 0 1 .75.75v.75h3a.75.75 0 0 1 0 1.5h-.687c-.34 1.92-1.158 3.66-2.331 5.105a10.5 10.5 0 0 0 2.273 1.523.75.75 0 0 1-.61 1.371 12 12 0 0 1-2.602-1.738 12 12 0 0 1-3.788 2.165.75.75 0 0 1-.5-1.414A10.5 10.5 0 0 0 7.882 11.1 11.96 11.96 0 0 1 5.81 7.5h-.06a.75.75 0 0 1 0-1.5h3.5V5.25H6.75a.75.75 0 0 1 0-1.5h1.5V3a.75.75 0 0 1 .75-.75ZM9 6.75c.355 1.305.94 2.512 1.71 3.553A8.5 8.5 0 0 0 12.07 6.75H9ZM15.75 11.25a.75.75 0 0 1 .686.443l4.5 9.75a.75.75 0 0 1-1.372.628l-1.27-2.752h-5.087l-1.272 2.752a.75.75 0 0 1-1.372-.628l4.5-9.75a.75.75 0 0 1 .687-.443Zm-1.852 6.569h3.704l-1.852-4.012-1.852 4.012Z" />
    </svg>
  );
}

function IconGrounded() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-6 w-6"
    >
      <path
        fillRule="evenodd"
        d="M11.484 2.17a.75.75 0 0 1 1.032 0 11.21 11.21 0 0 0 7.877 3.08.75.75 0 0 1 .722.515 12.74 12.74 0 0 1 .615 3.916c0 5.667-3.864 10.43-9.105 11.79a.75.75 0 0 1-.39 0C7 20.111 3.135 15.348 3.135 9.681c0-1.377.219-2.704.625-3.948a.75.75 0 0 1 .722-.515 11.21 11.21 0 0 0 7.877-3.08l-.875-.967ZM15.75 9.75a.75.75 0 0 0-1.5 0v3.75a.75.75 0 0 0 1.5 0V9.75Zm-3-.75a.75.75 0 0 1 .75.75v6a.75.75 0 0 1-1.5 0v-6a.75.75 0 0 1 .75-.75Zm-2.25 3a.75.75 0 0 0-1.5 0v3a.75.75 0 0 0 1.5 0v-3Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function IconCitation() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-6 w-6"
    >
      <path d="M4.5 4.5a3 3 0 0 0-3 3v9a3 3 0 0 0 3 3h8.25a3 3 0 0 0 3-3v-9a3 3 0 0 0-3-3H4.5ZM19.94 18.75l-2.69-2.69V7.94l2.69-2.69c.945-.945 2.56-.276 2.56 1.06v11.38c0 1.336-1.615 2.005-2.56 1.06ZM7 8.5a.75.75 0 0 0 0 1.5h3a.75.75 0 0 0 0-1.5H7Zm0 3.5a.75.75 0 0 0 0 1.5h6a.75.75 0 0 0 0-1.5H7Zm0 3.5a.75.75 0 0 0 0 1.5h4a.75.75 0 0 0 0-1.5H7Z" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Reusable bits                                                       */
/* ------------------------------------------------------------------ */
function LanguageToggle({
  lang,
  onLangChange,
}: {
  lang: Language;
  onLangChange: (l: Language) => void;
}) {
  return (
    <div className="inline-flex rounded-full bg-zinc-100 p-1 text-xs font-medium dark:bg-zinc-800">
      <button
        onClick={() => onLangChange("ar")}
        className={`rounded-full px-3 py-1.5 transition ${
          lang === "ar"
            ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-700 dark:text-zinc-50"
            : "text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
        }`}
      >
        العربية
      </button>
      <button
        onClick={() => onLangChange("fr")}
        className={`rounded-full px-3 py-1.5 transition ${
          lang === "fr"
            ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-700 dark:text-zinc-50"
            : "text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
        }`}
      >
        Français
      </button>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl bg-white p-6 ring-1 ring-zinc-200 transition hover:ring-zinc-300 dark:bg-zinc-900 dark:ring-zinc-800 dark:hover:ring-zinc-700">
      <div className="mb-4 grid h-11 w-11 place-items-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-950/50 dark:text-teal-400">
        {icon}
      </div>
      <h3 className="mb-2 text-base font-semibold text-zinc-900 dark:text-zinc-50">
        {title}
      </h3>
      <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
        {description}
      </p>
    </div>
  );
}

function StepCard({
  number,
  title,
  description,
}: {
  number: number;
  title: string;
  description: string;
}) {
  return (
    <div className="relative">
      <div className="mb-4 inline-flex h-9 w-9 items-center justify-center rounded-full bg-zinc-900 text-sm font-semibold text-white dark:bg-zinc-50 dark:text-zinc-900">
        {number}
      </div>
      <h3 className="mb-2 text-base font-semibold text-zinc-900 dark:text-zinc-50">
        {title}
      </h3>
      <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
        {description}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* LandingPage                                                         */
/* ------------------------------------------------------------------ */
export function LandingPage({
  lang,
  onLangChange,
  theme,
  onToggleTheme,
}: Props) {
  const year = new Date().getFullYear();

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      {/* ---------- Top navigation ---------- */}
      <header className="sticky top-0 z-30 border-b border-zinc-200/70 bg-white/80 backdrop-blur dark:border-zinc-800/70 dark:bg-zinc-950/80">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3.5">
          <div className="flex items-center gap-2">
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-zinc-900 text-sm font-bold text-white dark:bg-zinc-50 dark:text-zinc-900">
              R
            </div>
            <span className="text-base font-semibold tracking-tight">
              {t(lang, "appName")}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageToggle lang={lang} onLangChange={onLangChange} />
            <ThemeToggle
              theme={theme}
              onToggle={onToggleTheme}
              lang={lang}
            />
            <button
              onClick={() => keycloak.login()}
              className="hidden rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 sm:inline-block dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              {t(lang, "signInButton")}
            </button>
          </div>
        </div>
      </header>

      {/* ---------- Hero ---------- */}
      <section className="relative overflow-hidden">
        {/* Subtle decorative background */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[480px] bg-gradient-to-b from-teal-50/60 to-transparent dark:from-teal-950/30"
        />

        <div className="mx-auto max-w-4xl px-6 pt-20 pb-16 text-center sm:pt-28 sm:pb-24">
          <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-medium text-zinc-600 ring-1 ring-zinc-200 dark:bg-zinc-900 dark:text-zinc-300 dark:ring-zinc-800">
            <span className="h-1.5 w-1.5 rounded-full bg-teal-500" />
            {t(lang, "landingTagline")}
          </span>

          <h1 className="mt-6 text-4xl font-semibold tracking-tight text-zinc-900 sm:text-5xl md:text-6xl dark:text-zinc-50">
            {t(lang, "landingHeadline")}
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-zinc-600 sm:text-lg dark:text-zinc-400">
            {t(lang, "landingSubhead")}
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button
              onClick={enterAsGuest}
              className="w-full rounded-lg bg-zinc-900 px-6 py-3 text-sm font-medium text-white shadow-sm transition hover:bg-zinc-700 sm:w-auto dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              {t(lang, "landingCtaPrimary")}
            </button>
            <a
              href="#features"
              className="w-full rounded-lg bg-white px-6 py-3 text-sm font-medium text-zinc-700 ring-1 ring-zinc-200 transition hover:bg-zinc-50 sm:w-auto dark:bg-zinc-900 dark:text-zinc-200 dark:ring-zinc-800 dark:hover:bg-zinc-800"
            >
              {t(lang, "landingCtaSecondary")}
            </a>
          </div>
        </div>
      </section>

      {/* ---------- Features ---------- */}
      <section
        id="features"
        className="border-t border-zinc-200/70 bg-white dark:border-zinc-800/70 dark:bg-zinc-900"
      >
        <div className="mx-auto max-w-6xl px-6 py-20 sm:py-24">
          <h2 className="mb-12 text-center text-2xl font-semibold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-50">
            {t(lang, "landingFeaturesTitle")}
          </h2>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <FeatureCard
              icon={<IconBilingual />}
              title={t(lang, "featureBilingualTitle")}
              description={t(lang, "featureBilingualDesc")}
            />
            <FeatureCard
              icon={<IconGrounded />}
              title={t(lang, "featureGroundedTitle")}
              description={t(lang, "featureGroundedDesc")}
            />
            <FeatureCard
              icon={<IconCitation />}
              title={t(lang, "featureCitationsTitle")}
              description={t(lang, "featureCitationsDesc")}
            />
          </div>
        </div>
      </section>

      {/* ---------- How it works ---------- */}
      <section className="border-t border-zinc-200/70 bg-zinc-50 dark:border-zinc-800/70 dark:bg-zinc-950">
        <div className="mx-auto max-w-6xl px-6 py-20 sm:py-24">
          <h2 className="mb-12 text-center text-2xl font-semibold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-50">
            {t(lang, "landingHowItWorksTitle")}
          </h2>

          <div className="grid gap-10 sm:grid-cols-3">
            <StepCard
              number={1}
              title={t(lang, "step1Title")}
              description={t(lang, "step1Desc")}
            />
            <StepCard
              number={2}
              title={t(lang, "step2Title")}
              description={t(lang, "step2Desc")}
            />
            <StepCard
              number={3}
              title={t(lang, "step3Title")}
              description={t(lang, "step3Desc")}
            />
          </div>

          <div className="mt-16 flex justify-center">
            <button
              onClick={enterAsGuest}
              className="rounded-lg bg-zinc-900 px-6 py-3 text-sm font-medium text-white shadow-sm transition hover:bg-zinc-700 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              {t(lang, "landingCtaPrimary")}
            </button>
          </div>
        </div>
      </section>

      {/* ---------- Footer ---------- */}
      <footer className="border-t border-zinc-200/70 bg-white dark:border-zinc-800/70 dark:bg-zinc-900">
        <div className="mx-auto max-w-6xl px-6 py-10">
          <p className="text-center text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
            {t(lang, "landingDisclaimer")}
          </p>
          <p className="mt-3 text-center text-xs text-zinc-400 dark:text-zinc-500">
            © {year} {t(lang, "appName")} · {t(lang, "landingFooterRights")}
          </p>
        </div>
      </footer>
    </div>
  );
}
