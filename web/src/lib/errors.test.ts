import { describe, expect, it } from "vitest";
import { ApiError } from "../api/client";
import { en } from "../i18n/en";
import { ptBR } from "../i18n/pt-BR";
import { describeError } from "./errors";

describe("describeError", () => {
  it("translates a known code", () => {
    const error = new ApiError(422, "insufficient_funds", "req-1", null);
    expect(describeError(error, en)).toEqual({ message: "Insufficient funds.", requestId: "req-1" });
    expect(describeError(error, ptBR).message).toBe("Saldo insuficiente.");
  });

  it("says how long to wait when the API said so", () => {
    const error = new ApiError(429, "rate_limited", null, 840);
    expect(describeError(error, en).message).toBe("Too many attempts. Try again in 14 min.");
  });

  it("falls back to a generic message for a code it does not know", () => {
    expect(describeError(new ApiError(500, "internal_error", null, null), en).message).toBe(en.errors.unknown);
    expect(describeError(new Error("boom"), en).message).toBe(en.errors.unknown);
  });

  it("never shows a dictionary function as text", () => {
    expect(describeError(new ApiError(400, "requestId", null, null), en).message).toBe(en.errors.unknown);
  });
});
