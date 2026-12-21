// Local example for the paused “Chat filter test” save. Only the isolated
// browser's favorite list changes. This script never loads or writes a save.
import { verifyLocal } from "./verify-local.mjs";

await verifyLocal(
  "/?view=chats",
  async ({ page, width, expect, capture, state }) => {
    expect(state.clock.speed, "Pause the test world first").toBe(0);
    expect(state.player?.id, "Use the chat test world while playing Lee").toBe(
      "lee",
    );
    const list = page.getByRole("complementary", { name: "Chats list" });
    const filters = list.getByRole("radiogroup", { name: "Filter chats" });
    const rows = list.getByRole("listitem");
    const snapshot = async (name) => {
      const update = page.getByRole("listitem", {
        name: /^New World .* is out/,
      });
      if (await update.isVisible()) {
        await update.getByRole("button", { name: "Dismiss" }).click();
        await update.waitFor({ state: "hidden" });
      }
      await capture(name);
    };
    const show = async (tab, names) => {
      const radio = filters.getByRole("radio", { name: tab, exact: true });
      await radio.click();
      await expect(radio).toBeChecked();
      await expect(rows).toHaveCount(names.length, { timeout: 20000 });
      for (const name of names)
        await expect(list.getByText(name, { exact: true })).toBeVisible();
    };

    await expect(rows).toHaveCount(5, { timeout: 45000 });
    await expect(filters.getByRole("radio")).toHaveText([
      "All",
      "DMs",
      "Group Chats",
      "Favorites",
    ]);
    expect(
      await filters.evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true);
    await snapshot("all");
    await show("DMs", ["Mina", "Kai & Ren", "ARONA"]);
    await snapshot("dms");
    await show("Group Chats", ["Book Club", "Art Club"]);
    await snapshot("groups");
    const search = list.getByRole("searchbox");
    await search.fill("book");
    await expect(rows).toHaveCount(1);
    await expect(list.getByText("Book Club", { exact: true })).toBeVisible();
    await search.fill("Kai & Ren");
    await expect(rows).toHaveCount(0);
    await expect(list.getByText("No chats match “Kai & Ren”.")).toBeVisible();
    await search.clear();

    await page.goto("/?view=world", { waitUntil: "domcontentloaded" });
    if (width < 768)
      await page.getByRole("radio", { name: "Who's where" }).click();
    await page
      .getByRole("region", { name: "The Bindery" })
      .getByText("Mina", { exact: true })
      .click();
    await page.getByRole("button", { name: "More for Mina" }).click();
    await page.getByRole("menuitem", { name: "Favorite", exact: true }).click();
    await page
      .getByRole("menuitem", { name: "Favorite", exact: true })
      .waitFor({ state: "hidden" });
    await page.goto("/?view=chats", { waitUntil: "domcontentloaded" });
    await show("Favorites", ["Mina", "Art Club"]);
    await snapshot("favorites");
  },
);
