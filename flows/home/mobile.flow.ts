import { defineFlow, expect } from "builtwright";

export default defineFlow({
  title: "Use Lava Lab on a narrow screen",
  description: "A compact viewport fits and the original ASCII lamp remains one link away.",
  run: async ({ page, check }) => {
    await page.setViewportSize({ width: 320, height: 740 });
    await page.getByRole("button", { name: "Ghost Glass", exact: true }).click();
    await check("The preview and customizer fit a 320-pixel screen", async () => {
      await expect(page.getByRole("heading", { name: "Ghost Glass", exact: true })).toBeVisible();
      await expect(page.getByRole("button", { name: "Copy design link" })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    });
    await page.getByRole("link", { name: "Original ASCII" }).click();
    await check("The original ASCII lamp is still available", async () => {
      await expect(page.getByRole("heading", { name: /LET IT.*flow/i })).toBeVisible();
      await expect(page.getByRole("button", { name: "Disturb the peace" })).toBeVisible();
    });
  },
});
