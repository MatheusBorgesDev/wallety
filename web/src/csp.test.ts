import { describe, expect, it } from "vitest";
import { contentSecurityPolicy } from "../csp";

describe("contentSecurityPolicy", () => {
  const policy = contentSecurityPolicy("https://api.example.com/some/path");

  it("lets the browser talk to the API origin and nothing else", () => {
    expect(policy).toContain("connect-src https://api.example.com;");
  });

  it("allows nothing inline and nothing evaluated", () => {
    expect(policy).not.toContain("unsafe");
    expect(policy).not.toContain("*");
    expect(policy).not.toContain("data:");
  });

  it("denies whatever is not listed", () => {
    expect(policy.startsWith("default-src 'none'")).toBe(true);
  });
});
