import createClient from "openapi-fetch";
import { endSession, getSession } from "../lib/session";
import type { components, paths } from "./schema";

export type Account = components["schemas"]["Account"];
export type LedgerEntry = components["schemas"]["LedgerEntry"];
export type WebhookEvent = components["schemas"]["WebhookEvent"];

export const API_URL: string = import.meta.env.VITE_API_URL;

export const api = createClient<paths>({ baseUrl: API_URL });

api.use({
  onRequest({ request }) {
    const session = getSession();
    if (session) {
      request.headers.set("Authorization", `Bearer ${session.accessToken}`);
    }
    return request;
  },
  onResponse({ request, response }) {
    // A refused token ends the session. A refused password does not: it carried no token.
    if (response.status === 401 && request.headers.has("Authorization")) {
      endSession("expired");
    }
    return response;
  },
});

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    readonly requestId: string | null,
    readonly retryAfterSeconds: number | null,
  ) {
    super(code);
    this.name = "ApiError";
  }
}

type ErrorBody = { error?: { code?: unknown; requestId?: unknown } };

export function toApiError(body: unknown, response: Response): ApiError {
  const error = (body as ErrorBody | undefined)?.error;
  const retryAfter = Number(response.headers.get("Retry-After"));
  return new ApiError(
    response.status,
    typeof error?.code === "string" ? error.code : "unknown",
    typeof error?.requestId === "string" ? error.requestId : null,
    Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : null,
  );
}

type Result<T> = { data?: T; error?: unknown; response: Response };

// The body of a successful answer, or an ApiError carrying the error code of the API.
export async function unwrap<T>(call: Promise<Result<T>>): Promise<T> {
  let result: Result<T>;
  try {
    result = await call;
  } catch {
    throw new ApiError(0, "network", null, null);
  }
  if (result.error !== undefined || result.data === undefined) {
    throw toApiError(result.error, result.response);
  }
  return result.data;
}
