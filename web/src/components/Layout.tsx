import { useQueryClient } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { Link, NavLink } from "react-router";
import { API_URL } from "../api/client";
import { useMe } from "../api/queries";
import { locales, useI18n, type Locale } from "../i18n";
import { formatDateTime } from "../lib/format";
import { endSession, useSession } from "../lib/session";
import styles from "./Layout.module.css";
import { Button } from "./ui";

const SOURCE_URL = "https://github.com/MatheusBorgesDev/wallety";

function LanguageSelect() {
  const { locale, setLocale, t } = useI18n();
  return (
    <label>
      <span className={styles.languageLabel}>{t.language}</span>
      <select className={styles.language} value={locale} onChange={(event) => setLocale(event.target.value as Locale)}>
        {Object.entries(locales).map(([code, messages]) => (
          <option key={code} value={code} lang={code}>
            {messages.languageName}
          </option>
        ))}
      </select>
    </label>
  );
}

// Says how long what the visitor sees will exist: 24 hours for a demo, 30 idle days otherwise.
function SessionBanner() {
  const { t, locale } = useI18n();
  const me = useMe();
  if (!me.data) {
    return null;
  }
  const { user, sandbox } = me.data;
  return (
    <aside className={styles.session} aria-label={t.session.label} data-testid="session-banner">
      <span className={styles.who}>{t.session.signedInAs(user.displayName)}</span>
      <span>
        {sandbox.kind === "DEMO" && sandbox.expiresAt
          ? t.session.demo(formatDateTime(sandbox.expiresAt, locale))
          : t.session.registered}
      </span>
    </aside>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const session = useSession();
  const queryClient = useQueryClient();

  const signOut = () => {
    endSession("signed-out");
    queryClient.clear();
  };

  return (
    <>
      <a className={styles.skip} href="#content">
        {t.skipToContent}
      </a>
      <div className={styles.shell}>
        <header className={styles.top}>
          <Link className={styles.brand} to="/">
            <span className={styles.brandMark} aria-hidden="true">
              W
            </span>
            Wallety
          </Link>
          <div className={styles.tools}>
            <LanguageSelect />
            {session && (
              <Button variant="ghost" onClick={signOut}>
                {t.nav.signOut}
              </Button>
            )}
          </div>
        </header>
        {session && (
          <>
            <nav className={styles.nav} aria-label={t.nav.label}>
              <NavLink className={styles.navLink} to="/accounts">
                {t.nav.accounts}
              </NavLink>
              <NavLink className={styles.navLink} to="/transfer">
                {t.nav.transfer}
              </NavLink>
              <NavLink className={styles.navLink} to="/statement">
                {t.nav.statement}
              </NavLink>
              <NavLink className={styles.navLink} to="/webhooks">
                {t.nav.webhooks}
              </NavLink>
            </nav>
            <SessionBanner />
          </>
        )}
        <main className={styles.main} id="content" tabIndex={-1}>
          {children}
        </main>
        <footer className={styles.footer}>
          <span>{t.brandTagline}</span>
          <a href={`${API_URL}/docs`}>{t.signIn.docs}</a>
          <a href={SOURCE_URL}>{t.signIn.source}</a>
        </footer>
      </div>
    </>
  );
}
