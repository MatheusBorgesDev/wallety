import { useMutation } from "@tanstack/react-query";
import { useEffect, useState, type FormEvent } from "react";
import { api, unwrap } from "../api/client";
import { Button, Card, ErrorNotice, Notice, TextField } from "../components/ui";
import { useI18n } from "../i18n";
import { sessionExpired, startSession } from "../lib/session";
import styles from "./pages.module.css";

type Mode = "sign-in" | "register";

export function SignInPage() {
  const { t } = useI18n();
  const [mode, setMode] = useState<Mode>("sign-in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");

  useEffect(() => {
    document.title = "Wallety";
  }, []);

  const demo = useMutation({
    mutationFn: () => unwrap(api.POST("/v1/auth/demo")),
    onSuccess: startSession,
  });

  const account = useMutation({
    mutationFn: () =>
      mode === "sign-in"
        ? unwrap(api.POST("/v1/auth/login", { body: { email, password } }))
        : unwrap(api.POST("/v1/auth/register", { body: { email, password, displayName } })),
    onSuccess: startSession,
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    account.mutate();
  };

  const choose = (next: Mode) => {
    setMode(next);
    account.reset();
  };

  const busy = demo.isPending || account.isPending;

  return (
    <>
      <div className={styles.hero}>
        <h1>{t.signIn.title}</h1>
        <p className={styles.heroLead}>{t.signIn.lead}</p>
      </div>

      {sessionExpired() && <Notice tone="warning">{t.signIn.expired}</Notice>}

      <Card>
        <h2>{t.signIn.demoTitle}</h2>
        <p>{t.signIn.demoBody}</p>
        <Button wide onClick={() => demo.mutate()} disabled={busy}>
          {t.signIn.demoButton}
        </Button>
        <ErrorNotice error={demo.error} />
      </Card>

      <p className={styles.divider}>{t.signIn.or}</p>

      <Card>
        <div className={styles.segmented} role="group" aria-label={t.signIn.tabsLabel}>
          <button type="button" className={styles.segment} aria-pressed={mode === "sign-in"} onClick={() => choose("sign-in")}>
            {t.signIn.tabSignIn}
          </button>
          <button type="button" className={styles.segment} aria-pressed={mode === "register"} onClick={() => choose("register")}>
            {t.signIn.tabRegister}
          </button>
        </div>
        <form className={styles.form} onSubmit={submit}>
          {mode === "register" && (
            <TextField
              label={t.signIn.displayName}
              name="displayName"
              autoComplete="name"
              required
              maxLength={80}
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
            />
          )}
          <TextField
            label={t.signIn.email}
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <TextField
            label={t.signIn.password}
            name="password"
            type="password"
            autoComplete={mode === "register" ? "new-password" : "current-password"}
            required
            minLength={mode === "register" ? 10 : 1}
            maxLength={128}
            hint={mode === "register" ? t.signIn.passwordHint : undefined}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          {mode === "register" && <p className={styles.muted}>{t.signIn.registerNote}</p>}
          <ErrorNotice error={account.error} />
          <Button type="submit" variant="secondary" wide disabled={busy}>
            {mode === "sign-in" ? t.signIn.submitSignIn : t.signIn.submitRegister}
          </Button>
        </form>
      </Card>
    </>
  );
}
