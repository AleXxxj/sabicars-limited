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

  // The owner's controls: nobody pauses or demotes themselves; alerts can be switched, and the change is saved.
  await expect(me.getByRole("button", { name: "Pause access" }), "the owner could pause their own access").toBeDisabled();
  await expect(me.getByRole("combobox"), "the owner could change their own role").toBeDisabled();
  // The CI login starts with alerts off (scripts/seed-e2e.mts); on, then back off, leaves it as it was.
  await expect(me).toContainText("Enquiry alerts off");
  await me.getByRole("button", { name: "Turn alerts on" }).click();
  await expect(me, "turning alerts on was not saved").toContainText("Enquiry alerts on");
  await me.getByRole("button", { name: "Turn alerts off" }).click();
  await expect(me, "turning alerts off was not saved").toContainText("Enquiry alerts off");
  assertNoFaults(faults);
});
