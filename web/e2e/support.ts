import { readFileSync } from "node:fs";
import { expect, test as base, type Page } from "@playwright/test";
import { REGISTERED_FILE, type Registered, type Session } from "./registered";

export const test = base.extend<{ problems: string[]; registered: Registered }>({
  // The user that global-setup.ts registered.
  // oxlint-disable-next-line no-empty-pattern -- Playwright reads the fixture names from this pattern.
  registered: async ({}, use) => {
    await use(JSON.parse(readFileSync(REGISTERED_FILE, "utf8")) as Registered);
  },

  // Console errors and uncaught exceptions: a Content-Security-Policy violation lands here.
  problems: [
    async ({ page }, use) => {
      const problems: string[] = [];
      page.on("console", (message) => {
        if (message.type() === "error") {
          problems.push(message.text());
        }
      });
      page.on("pageerror", (error) => problems.push(String(error)));
      await use(problems);
    },
    { auto: true },
  ],
});

export { expect };

// Opens the app already signed in, the way a reload inside a session does.
export async function signInAs(page: Page, session: Session, locale: "en" | "pt-BR" = "en") {
  await page.addInitScript(
    ([storedSession, storedLocale]) => {
      sessionStorage.setItem("wallety.session", storedSession);
      localStorage.setItem("wallety.locale", storedLocale);
    },
    [JSON.stringify(session), locale] as const,
  );
}
