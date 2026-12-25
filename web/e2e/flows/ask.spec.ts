import { expect, test, type Locator } from "@playwright/test";
import { assertNoFaults, assertServerReadsSeed, db, E2E, watchForFaults, type Db } from "../helpers";

/**
 * A question Sabi cannot answer is never lost.
 *
 * The server this suite runs against has no AI key, which is one of the ways
 * Sabi fails (an empty account, or a provider that is down, end the same way
 * for the buyer). The question must be saved, wait for a person, and the
 * buyer must be told so, once, with a way to leave a number. Where a key is
 * set and Sabi answers, there is nothing to prove and the test skips itself.
 */

let sql: Db;
const chats: string[] = [];

/** A button is on the page before the code behind it is awake: a tap in between would be lost. */
const tap = async (button: Locator) => {
  await expect.poll(() => button.evaluate((el) => Object.keys(el).some((k) => k.startsWith("__reactFiber")))).toBe(true);
  await button.click();
};

test.beforeAll(async () => {
  sql = db();
  await assertServerReadsSeed(test.info().project.use.baseURL ?? "http://localhost:3000");
});

test.afterAll(async () => {
  if (!sql) return;
  await sql`delete from assistant_messages where conversation_id = any(${chats}::uuid[])`;
  await sql`delete from assistant_conversations where id = any(${chats}::uuid[])`;
  await sql.end();
});

test("a question Sabi cannot answer is saved and goes to the team", async ({ page }) => {
  const faults = watchForFaults(page);
  let asked = 0;
  page.on("request", (r) => {
    if (r.method() === "POST" && new URL(r.url()).pathname === "/api/assistant") asked++;
  });
  await page.goto("/");
  const launcher = page.getByRole("button", { name: "Ask Sabicars a question" });
  await tap(launcher);
  const chat = page.locator("#ask-sabicars");
  const question = "Which Hummer buses are in stock today?";
  await chat.getByLabel("Your message").fill(question);
  await chat.getByRole("button", { name: "Send" }).click();

  const note = chat.getByText("Your question has gone to the team");
  const answer = page.waitForFunction(() => {
    const log: { role: string; sid?: string }[] = JSON.parse(sessionStorage.getItem("sc_ask_messages") ?? "[]");
    return log.some((m) => m.role === "assistant" && m.sid);
  });
  const answered = await Promise.race([note.waitFor({ timeout: 45_000 }).then(() => false), answer.then(() => true).catch(() => false)]);
  const id = await page.evaluate(() => JSON.parse(sessionStorage.getItem("sc_ask_conversation") ?? "null") as string);
  chats.push(id);
  test.skip(answered, "Sabi answered: this server has a working AI key");

  await expect(chat, "the chat did not become a room with the team").toHaveAttribute("aria-label", "Sabicars team");
  await expect(chat.getByPlaceholder("Phone number"), "the buyer is offered no way to leave a number").toBeVisible();
  const [room] = await sql`select mode, awaiting_since, needs_human, message_count from assistant_conversations where id = ${id}`;
  expect({ ...room, awaiting_since: room.awaiting_since !== null }, "the question is not waiting for a person").toEqual({
    mode: "seller",
    awaiting_since: true,
    needs_human: true,
    message_count: 1,
  });
  const lines = await sql`select role from assistant_messages where conversation_id = ${id}`;
  expect(lines.map((l) => l.role), "the buyer's question was not saved").toEqual(["user"]);

  // The window looks at the room every two seconds: Sabi, who has just failed, must not be asked each time.
  await page.waitForTimeout(5_000);
  expect(asked, "the window keeps asking Sabi").toBe(1);

  await page.reload();
  await tap(launcher);
  await expect(chat.getByText(question), "the question is not there once after a reload").toHaveCount(1);
  await expect(note, "the note is not there once after a reload").toHaveCount(1);

  // The reply was promised in this chat, so the chat buttons on a car's page must not swap it for an empty one.
  const car = E2E.vehicles.hummer.slug;
  await page.goto(`/vehicles/${car}`);
  await tap(page.getByRole("button", { name: /chat with (the )?seller/i }).first());
  await expect(chat.getByText(question), "a car's chat button threw away the chat where a reply was promised").toHaveCount(1);
  await chat.getByLabel("Your message").fill("Can I see this one today?");
  await chat.getByRole("button", { name: "Send" }).click();
  await expect(chat.getByText("Sent to the team. A person will reply here")).toBeVisible();
  const [after] = await sql`
    select c.message_count, c.awaiting_since is not null as waiting, v.slug
    from assistant_conversations c left join vehicles v on v.id = c.vehicle_id where c.id = ${id}`;
  expect({ ...after }, "the team is not told which car 'this one' is").toEqual({ message_count: 2, waiting: true, slug: car });
  assertNoFaults(faults);
});
