import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, signInAs, test } from "./support";

const locales = ["en", "pt-BR"] as const;

const screens = [
  { name: "accounts", path: "/accounts", ready: (page: Page) => page.getByTestId("balance").first() },
  { name: "transfer", path: "/transfer", ready: (page: Page) => page.locator("select[name=to]") },
  { name: "statement", path: "/statement", ready: (page: Page) => page.getByTestId("entry").first() },
  { name: "webhooks", path: "/webhooks", ready: (page: Page) => page.getByTestId("webhook-event").first() },
];

async function expectAccessible(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target).join(", ")}`)).toEqual([]);
}

// Nothing may be wider than the narrowest phone still in use.
async function expectNoSidewaysScroll(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBe(0);
}

for (const locale of locales) {
  test.describe(`in ${locale}`, () => {
    test("the entrance has no accessibility violations and fits 320 px", async ({ page }) => {
      await page.addInitScript((stored) => localStorage.setItem("wallety.locale", stored), locale);
      await page.goto("/");
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expectAccessible(page);
      // The registration form is the taller of the two.
      await page.locator("[aria-pressed=false]").click();
      await expectAccessible(page);
      await page.setViewportSize({ width: 320, height: 640 });
      await expectNoSidewaysScroll(page);
    });

    for (const screen of screens) {
      test(`${screen.name} has no accessibility violations and fits 320 px`, async ({ page, registered }) => {
        await signInAs(page, registered.session, locale);
        await page.goto(screen.path);
        await expect(screen.ready(page)).toBeVisible();
        await expectAccessible(page);
        await page.setViewportSize({ width: 320, height: 640 });
        await expectNoSidewaysScroll(page);
        await expectAccessible(page);
      });
    }

    test("the result of a transfer has no accessibility violations and fits 320 px", async ({ page, registered }) => {
      await signInAs(page, registered.session, locale);
      await page.setViewportSize({ width: 320, height: 640 });
      await page.goto("/transfer");
      await page.locator("input[name=amount]").fill("1");
      await page.locator("input[type=checkbox]").check();
      await page.locator("button[type=submit]").click();
      await expect(page.getByTestId("transfer-summary")).toBeVisible();
      await expectAccessible(page);
      await expectNoSidewaysScroll(page);
    });
  });
}
