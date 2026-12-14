import { defineFlow, expect } from "builtwright";

export default defineFlow({
  title: "Use Lava Lab on a narrow screen",
  description: "The lamp, part picker, presets and ASCII mode stay within reach on a phone.",
  run: async ({ page, check }) => {
    const button = (name: string) => page.getByRole("button", { name, exact: true });
    const lamp = page.getByLabel("Animated interactive lava lamp");
    await page.setViewportSize({ width: 320, height: 740 });
    await button("Ghost Glass").click();
    await check("The preview and customizer fit a 320-pixel screen", async () => {
      await expect(page.getByRole("heading", { name: "Ghost Glass", exact: true })).toBeVisible();
      await expect(button("Copy design link")).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await expect(lamp).toBeInViewport({ ratio: 1 });
      const bounds = (await lamp.boundingBox())!;
      expect(bounds.y + bounds.height).toBeLessThanOrEqual((await button("Stir").boundingBox())!.y);
    });
    await check("Copy, PNG and Share keep separate touch targets on small phones", async () => {
      const copy = (await button("Copy ASCII").boundingBox())!;
      const png = (await button("Save PNG").boundingBox())!;
      const share = (await button("Copy design link").boundingBox())!;
      expect(png.x - (copy.x + copy.width)).toBeGreaterThanOrEqual(4);
      expect(share.x - (png.x + png.width)).toBeGreaterThanOrEqual(4);
      expect(share.x + share.width).toBeLessThanOrEqual(320);
    });
    await check("Changing the base and fluid keeps the lamp in view, even in landscape", async () => {
      await button("Base").click();
      await button("Copper").click();
      await expect(button("Copper")).toHaveAttribute("aria-pressed", "true");
      await page.setViewportSize({ width: 844, height: 390 });
      await button("Fluid").click();
      await button("Electric plasma").click();
      await expect(button("Electric plasma")).toHaveAttribute("aria-pressed", "true");
      await expect(lamp).toBeInViewport({ ratio: 1 });
      expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(390);
    });
    await page.setViewportSize({ width: 320, height: 740 });
    await button("Original ASCII").click();
    await check("The original ASCII lamp is still available", async () => {
      await expect(page.getByRole("heading", { name: /LET IT.*flow/i })).toBeVisible();
      await expect(button("Disturb the peace")).toBeVisible();
    });
  },
});
