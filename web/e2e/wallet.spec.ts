import { expect, signInAs, test } from "./support";

test("a demo visitor sends a transfer twice and gets one transfer, one debit and one delivered event", async ({
  page,
  problems,
}) => {
  await page.goto("/");
  await expect(page.getByText("It is removed after 24 hours.")).toBeVisible();
  await page.getByRole("button", { name: "Enter as demo" }).click();

  await expect(page).toHaveURL(/\/accounts$/);
  await expect(page.getByTestId("session-banner")).toContainText("Demo session. Everything in it is removed on");
  await expect(page.getByTestId("balance")).toHaveText("R$1,000.00");

  await page.getByRole("link", { name: "Transfer", exact: true }).click();
  await page.getByLabel("Amount").fill("10.50");
  await page.getByLabel("Send it twice at once, with the same key").check();
  await page.getByRole("button", { name: "Send transfer" }).click();

  await expect(page.getByTestId("transfer-summary")).toHaveText("2 requests sent, 1 transfer posted.");
  const attempts = page.getByTestId("attempt");
  await expect(attempts).toHaveCount(2);
  // Which of the two wins the race is not fixed; that exactly one of them posts is.
  await expect(attempts.filter({ hasText: "201 Created" })).toHaveCount(1);
  await expect(attempts.filter({ hasText: "Idempotent-Replayed: true" })).toHaveCount(1);

  await page.getByRole("link", { name: "See the statement" }).click();
  const entries = page.getByTestId("entry");
  await expect(entries).toHaveCount(2);
  await expect(entries.nth(0)).toContainText("To Sample recipient");
  await expect(entries.nth(0)).toContainText("-R$10.50");
  await expect(entries.nth(1)).toContainText("Opening balance, from the system account");
  await expect(entries.nth(1)).toContainText("+R$1,000.00");
  await expect(page.getByText("Balance: R$989.50")).toBeVisible();

  await page.getByRole("link", { name: "Webhooks", exact: true }).click();
  const events = page.getByTestId("webhook-event");
  // One event for the opening balance, one for the transfer; none for the repeated request.
  await expect(events).toHaveCount(2);
  await expect(events.nth(0)).toHaveAttribute("data-status", "DELIVERED");
  await expect(events.nth(0)).toContainText("Receiver checked the signature and accepted attempt 1.");

  expect(problems).toEqual([]);
});

test("with the receiver set to fail, the screen shows the refused attempts and then the delivery", async ({
  page,
  registered,
  problems,
}) => {
  await signInAs(page, registered.session);
  await page.goto("/webhooks");
  await expect(page.getByTestId("session-banner")).toContainText("not signed in to for 30 days is removed");

  const events = page.getByTestId("webhook-event");
  // Earlier transfers of this user posted events too, the opening balance among them. Once
  // every one of them is delivered, the failures below can only be spent on the transfer
  // of this test.
  await expect(events.first()).toBeVisible();
  await expect(page.locator('[data-testid="webhook-event"]:not([data-status="DELIVERED"])')).toHaveCount(0);
  const before = await events.count();

  await page.getByLabel("Deliveries to refuse").selectOption("2");
  await page.getByRole("button", { name: "Fail the next deliveries" }).click();
  await expect(page.getByText("The receiver will refuse the next 2 deliveries.")).toBeVisible();

  await page.getByRole("link", { name: "Transfer", exact: true }).click();
  await page.getByLabel("Amount").fill("5");
  await page.getByRole("button", { name: "Send transfer" }).click();
  await expect(page.getByTestId("transfer-summary")).toHaveText("1 request sent, 1 transfer posted.");

  await page.getByRole("link", { name: "See the webhook event" }).click();
  await expect(events).toHaveCount(before + 1);
  const latest = events.nth(0);
  await expect(latest).toHaveAttribute("data-status", "RETRYING");
  await expect(latest).toContainText("Last failure");
  await expect(latest).toContainText("Next attempt at");

  await expect(latest).toHaveAttribute("data-status", "DELIVERED", { timeout: 20_000 });
  await expect(latest.getByTestId("attempts")).toContainText("3 attempts");
  await expect(latest).toContainText("Receiver checked the signature and accepted attempt 3.");

  expect(problems).toEqual([]);
});

test("an account is created through the form, signed out of and signed in to again", async ({ page, problems }) => {
  const email = `e2e-form-${Date.now()}@example.com`;
  const password = "a-long-enough-password";

  await page.goto("/");
  await page.getByRole("button", { name: "Create account" }).first().click();
  await expect(page.getByText("removed after 30 days without a sign-in")).toBeVisible();
  await page.getByLabel("Name").fill("Form user");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.locator("form").getByRole("button", { name: "Create account" }).click();
  await expect(page.getByTestId("session-banner")).toContainText("Signed in as Form user");

  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/$/);

  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill("not-the-password");
  await page.locator("form").getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("alert")).toContainText("Wrong email or password.");

  await page.getByLabel("Password").fill(password);
  await page.locator("form").getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByTestId("balance")).toHaveText("R$1,000.00");

  // The refused sign-in is the one console error this flow is expected to cause.
  expect(problems.filter((problem) => !problem.includes("401"))).toEqual([]);
});

test("the language selector switches the whole screen to Brazilian Portuguese and remembers it", async ({
  page,
  registered,
}) => {
  await signInAs(page, registered.session);
  await page.goto("/accounts");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Accounts");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");

  await page.getByLabel("Language").selectOption("pt-BR");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Contas");
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
  await expect(page.getByTestId("balance").first()).toContainText("R$");
  await expect(page.getByTestId("session-banner")).toContainText("30 dias sem login");
});

test("a visitor without a session is sent to the entrance", async ({ page }) => {
  await page.goto("/transfer");
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("button", { name: "Enter as demo" })).toBeVisible();
});
