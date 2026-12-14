import { defineFlow, expect } from "builtwright";

export default defineFlow({
  title: "Share and save a lamp",
  description: "The copied design link reconstructs the lamp and Save PNG exports the rendered scene.",
  run: async ({ page, check }) => {
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.getByRole("button", { name: "Alien Garden", exact: true }).click();
    await page.getByRole("slider", { name: "Speed" }).fill("95");
    const message = page.getByRole("textbox", { name: "Lava text" });
    await check("A short pattern can replace the fluid characters", async () => {
      await expect(message).toBeVisible();
      await message.fill("GLOW&+%#");
      await expect(message).toHaveValue("GLOW&+%#");
    });
    await page.getByRole("button", { name: "Copy design link" }).click();
    await expect(page.getByRole("status", { name: "Studio feedback" })).toHaveText("Link copied");
    const link = await page.evaluate(() => navigator.clipboard.readText());
    await page.evaluate(() => localStorage.clear());
    await page.goto("about:blank");
    await page.goto(link);
    await check("A copied link restores the lamp with an empty saved design", async () => {
      await expect(page.getByRole("heading", { name: "Custom blend" })).toBeVisible();
      await expect(page.getByRole("button", { name: "Hourglass" })).toHaveAttribute("aria-pressed", "true");
      await expect(page.getByRole("button", { name: "Ion", exact: true })).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      await expect(page.getByRole("button", { name: "Acid Green" })).toHaveAttribute("aria-pressed", "true");
      await expect(page.getByRole("button", { name: "Alien spores", exact: true })).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      await expect(page.getByRole("slider", { name: "Speed" })).toHaveValue("95");
      await expect(message).toHaveValue("GLOW&+%#");
    });
    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: "Save PNG" }).click();
    await check("Save PNG downloads an image of the preview", async () => {
      const image = await download;
      expect(image.suggestedFilename()).toBe("meltform-lamp.png");
      expect(await image.failure()).toBeNull();
    });
  },
});
