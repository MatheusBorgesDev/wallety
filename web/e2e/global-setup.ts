import { randomUUID } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { request } from "@playwright/test";
import { API_URL, REGISTERED_FILE } from "./registered";

// One registered user for the whole run, created once: sign-up is rate limited per address,
// and a worker that restarts after a failure must not sign up again.
export default async function globalSetup() {
  const context = await request.newContext();
  const email = `e2e-${randomUUID()}@example.com`;
  const password = `e2e-${randomUUID()}`;
  const response = await context.post(`${API_URL}/v1/auth/register`, {
    data: { email, password, displayName: "E2E user" },
  });
  if (response.status() !== 201) {
    throw new Error(`Could not register the test user: ${response.status()} ${await response.text()}`);
  }
  const { accessToken, expiresAt } = (await response.json()) as { accessToken: string; expiresAt: string };
  await context.dispose();
  mkdirSync(dirname(REGISTERED_FILE), { recursive: true });
  writeFileSync(REGISTERED_FILE, JSON.stringify({ email, password, session: { accessToken, expiresAt } }));
}
