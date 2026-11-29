import { expect, test } from "@playwright/test";
import { assertNoFaults, signInAsStaff, signOutStaff, staffCredentials, watchForFaults } from "../helpers";

/**
 * Who is who in the admin: the header says who is signed in and as what, on a phone too, and the Staff page lists
 * every member of staff with their role and what each role can do. The CI staff login is an owner
 * (scripts/seed-e2e.mts), so it sees the page; sales are sent back to the admin's front page.
 */
test.afterAll(async () => {
  await signOutStaff();
});

test("on a phone, the owner sees their own role in the header and every member of staff on the Staff page", async ({ page }) => {
  test.skip(!staffCredentials(), "E2E_STAFF_EMAIL and E2E_STAFF_PASSWORD not set");
  const faults = watchForFaults(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await signInAsStaff(page);

  await expect(page.locator("header").getByText("Owner", { exact: true }), "the phone header does not say the signed-in role").toBeVisible();

  await page.goto("/admin/staff");
  await expect(page.getByRole("heading", { name: "Staff", level: 1 })).toBeVisible();
  await expect(page.getByText(/You are signed in as .+, Owner\./), "the page does not say who you are").toBeVisible();
  const me = page.getByRole("listitem").filter({ hasText: "(you)" });
  await expect(me, "the signed-in owner is not in the list").toHaveCount(1);
  await expect(me).toContainText("Owner");
  for (const role of ["Owner", "Manager", "Sales"]) await expect(page.getByRole("term").filter({ hasText: role })).toBeVisible();
  assertNoFaults(faults);
});
