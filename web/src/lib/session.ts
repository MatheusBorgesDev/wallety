import { useSyncExternalStore } from "react";

// The access token lives in sessionStorage: it survives a reload and dies with the tab.
// There is no cookie, so there is nothing for another site to send on the visitor's behalf.
export type Session = { accessToken: string; expiresAt: string };

const STORAGE_KEY = "wallety.session";
const listeners = new Set<() => void>();

let current: Session | null = read();
// Set when the API refused the token, so the sign-in screen can say why it is showing.
let expired = false;

function read(): Session | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as Partial<Session>;
    if (typeof parsed.accessToken !== "string" || typeof parsed.expiresAt !== "string") {
      return null;
    }
    return new Date(parsed.expiresAt).getTime() > Date.now()
      ? { accessToken: parsed.accessToken, expiresAt: parsed.expiresAt }
      : null;
  } catch {
    return null;
  }
}

function write(session: Session | null) {
  current = session;
  try {
    if (session) {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    } else {
      sessionStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Without storage the session lasts until the page is reloaded.
  }
  for (const listener of listeners) {
    listener();
  }
}

export function getSession(): Session | null {
  return current;
}

export function startSession(session: Session) {
  expired = false;
  write({ accessToken: session.accessToken, expiresAt: session.expiresAt });
}

export function endSession(reason: "signed-out" | "expired") {
  expired = reason === "expired";
  write(null);
}

export function sessionExpired(): boolean {
  return expired;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useSession(): Session | null {
  return useSyncExternalStore(subscribe, getSession);
}
