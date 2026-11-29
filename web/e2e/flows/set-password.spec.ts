import { expect, test } from "@playwright/test";
import { assertNoFaults, watchForFaults } from "../helpers";

/**
 * The page a new member of staff chooses their password on, from the link in their welcome email
 * (scripts/invite-staff.mts). A real link needs a real login, so these cover everything short of one: the page opens
 * without a session (the proxy must not send it to sign-in), a cut-short link is explained instead of offering a
 * form that can only fail, the password rules answer in plain words before the link is spent, and a code Supabase
 * does not know ends in "ask for a new one". No secret, and no account: the code is made up.
 */
const alertWith = (page: import("@playwright/test").Page, text: string | RegExp) =>
  // Next.js keeps an empty role="alert" route announcer on every page; the form's message is the one with text.
  page.getByRole("alert").filter({ hasText: text });

test("a link with no code is explained, with the way to sign in", async ({ page }) => {
  const faults = watchForFaults(page);
  await page.goto("/admin/set-password");
  expect(new URL(page.url()).pathname, "the page sent a visitor with no session away").toBe("/admin/set-password");
  await expect(page.getByRole("heading", { name: "Set your password" })).toBeVisible();
  await expect(alertWith(page, "This link is not complete."), "a link with no code did not say so").toBeVisible();
  await expect(page.getByRole("link", { name: "Sign in here" })).toHaveAttribute("href", "/admin/login");
  await expect(page.locator('input[name="password"]'), "a form was offered that can only fail").toHaveCount(0);
  assertNoFaults(faults);
});

test("the password rules answer first, and a code Supabase does not know asks for a new link", async ({ page }) => {
  test.skip(
    !process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    "Supabase is not configured for this run",
  );
  const faults = watchForFaults(page);
  await page.goto("/admin/set-password?token_hash=e2e-not-a-real-code&type=invite");
  const password = page.locator('input[name="password"]');
  const again = page.locator('input[name="again"]');
  const save = page.getByRole("button", { name: "Save password and sign in" });

  await password.fill("too-short");
  await again.fill("too-short");
  await save.click();
  await expect(alertWith(page, "Use at least 12 characters."), "a short password was not refused").toBeVisible();

  await password.fill("e2e-long-enough-one");
  await again.fill("e2e-long-enough-two");
  await save.click();
  await expect(alertWith(page, "The two passwords are not the same."), "two different passwords were not refused").toBeVisible();

  await password.fill("e2e-long-enough-one");
  await again.fill("e2e-long-enough-one");
  await save.click();
  await expect(alertWith(page, "This link has expired or has already been used."), "an unknown code was not refused").toBeVisible();
  await expect(password, "the form stayed after the link was refused").toHaveCount(0);
  expect(new URL(page.url()).pathname, "a refused link left the page").toBe("/admin/set-password");
  assertNoFaults(faults);
});
