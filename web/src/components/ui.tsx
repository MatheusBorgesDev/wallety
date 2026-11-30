import {
  useEffect,
  useId,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
} from "react";
import { useI18n } from "../i18n";
import { describeError } from "../lib/errors";
import styles from "./ui.module.css";

const cx = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(" ");

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
  wide?: boolean;
};

export function Button({ variant = "primary", wide, className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={cx(styles.button, styles[variant], wide && styles.wide, className)} {...props} />;
}

type FieldShell = { label: string; hint?: string; error?: string | null };

function useField({ hint, error }: FieldShell) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  return {
    id,
    hintId,
    errorId,
    control: {
      id,
      "aria-describedby": [hintId, errorId].filter(Boolean).join(" ") || undefined,
      "aria-invalid": error ? (true as const) : undefined,
    },
  };
}

function FieldFrame(props: FieldShell & { ids: ReturnType<typeof useField>; children: ReactNode }) {
  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={props.ids.id}>
        {props.label}
      </label>
      {props.children}
      {props.hint && (
        <span className={styles.hint} id={props.ids.hintId}>
          {props.hint}
        </span>
      )}
      {props.error && (
        <span className={styles.fieldError} id={props.ids.errorId}>
          {props.error}
        </span>
      )}
    </div>
  );
}

export function TextField({ label, hint, error, ...input }: FieldShell & InputHTMLAttributes<HTMLInputElement>) {
  const ids = useField({ label, hint, error });
  return (
    <FieldFrame label={label} hint={hint} error={error} ids={ids}>
      <input className={styles.control} {...ids.control} {...input} />
    </FieldFrame>
  );
}

export function SelectField({ label, hint, error, children, ...select }: FieldShell & SelectHTMLAttributes<HTMLSelectElement>) {
  const ids = useField({ label, hint, error });
  return (
    <FieldFrame label={label} hint={hint} error={error} ids={ids}>
      <select className={styles.control} {...ids.control} {...select}>
        {children}
      </select>
    </FieldFrame>
  );
}

type NoticeProps = { tone?: "info" | "success" | "warning" | "error"; children: ReactNode };

// Errors interrupt (role="alert"); everything else is announced when the reader is idle.
export function Notice({ tone = "info", children }: NoticeProps) {
  return (
    <div className={cx(styles.notice, styles[tone])} role={tone === "error" ? "alert" : "status"}>
      {children}
    </div>
  );
}

export function ErrorNotice({ error }: { error: unknown }) {
  const { t } = useI18n();
  if (!error) {
    return null;
  }
  const { message, requestId } = describeError(error, t);
  return (
    <Notice tone="error">
      {message}
      {requestId && <span className={styles.requestId}>{t.errors.requestId(requestId)}</span>}
    </Notice>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <section className={cx(styles.card, styles.stack, className)}>{children}</section>;
}

export function Stack({ children }: { children: ReactNode }) {
  return <div className={styles.stack}>{children}</div>;
}

export function PageHeader({ title, lead }: { title: string; lead: string }) {
  useEffect(() => {
    document.title = `${title} · Wallety`;
  }, [title]);
  return (
    <header className={styles.pageHeader}>
      <h1>{title}</h1>
      <p className={styles.lead}>{lead}</p>
    </header>
  );
}

export function Mono({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cx(styles.mono, className)}>{children}</span>;
}

export function Loading() {
  const { t } = useI18n();
  return <p role="status">{t.loading}</p>;
}
