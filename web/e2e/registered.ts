import { fileURLToPath } from "node:url";

export const API_URL = process.env.E2E_API_URL ?? "http://localhost:3000";

export const REGISTERED_FILE = fileURLToPath(new URL("../test-results/.registered.json", import.meta.url));

export type Session = { accessToken: string; expiresAt: string };
export type Registered = { email: string; password: string; session: Session };
