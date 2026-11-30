import { ApiError } from "../api/client";
import type { Messages } from "../i18n/en";

export type ErrorText = { message: string; requestId: string | null };

// The API answers with a stable code; the words shown come from the dictionary.
export function describeError(error: unknown, t: Messages): ErrorText {
  if (!(error instanceof ApiError)) {
    return { message: t.errors.unknown, requestId: null };
  }
  return { message: messageForCode(error.code, error.retryAfterSeconds, t), requestId: error.requestId };
}

export function messageForCode(code: string, retryAfterSeconds: number | null, t: Messages): string {
  if (code === "rate_limited") {
    return t.errors.rate_limited(retryAfterSeconds);
  }
  const known = t.errors as Record<string, unknown>;
  const message = known[code];
  return typeof message === "string" ? message : t.errors.unknown;
}
