import { defineFlow, expect } from "builtwright";

export default defineFlow({
  title: "Play with the ASCII background",
  description:
    "The moving background shares the lamp palette, responds to touch and can fill the page on its own.",
  run: async ({ page, check }) => {
    const button = (name: string) => page.getByRole("button", { name, exact: true });
    const sky = page.getByLabel("Interactive ASCII background");
    const lamp = page.getByLabel("Animated interactive lava lamp");
    const opened = await page.evaluate(() => performance.timeOrigin);
    const frame = () =>
      sky.evaluate((canvas: HTMLCanvasElement) => {
        const context = canvas.getContext("2d")!;
        const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
        let red = 0,
          blue = 0;
        for (let i = 0; i < pixels.length; i += 64) {
          red += pixels[i];
          blue += pixels[i + 2];
        }
        return red - blue;
      });
    await check("The ASCII field moves behind the lamp and follows its color", async () => {
      await expect(sky).toBeVisible();
      await expect(lamp).toBeVisible();
      const start = await frame();
      await expect.poll(frame).not.toBe(start);
      await button("Pause").click();
      const warm = await frame();
      await button("Deep Current").click();
      await expect.poll(frame).toBeLessThan(warm);
    });
    await check("ASCII mode reacts to a tap and Disturb the peace on the same page", async () => {
      await button("Original ASCII").click();
      await expect(page).toHaveURL(/view=ascii/);
      await expect(lamp).toBeHidden();
      await expect(sky).toBeVisible();
      await expect(button("Resume")).toBeVisible();
      const still = await frame();
      await sky.click({ position: { x: 520, y: 140 } });
      await expect.poll(frame).not.toBe(still);
      const wave = await frame();
      await button("Disturb the peace").click();
      await expect.poll(frame).not.toBe(wave);
      expect(await page.evaluate(() => performance.timeOrigin)).toBe(opened);
    });
    await check("Returning to Lava Lab keeps the selected lamp and playback state", async () => {
      await button("Lava Lab").click();
      await expect(lamp).toBeVisible();
      await expect(button("Deep Current")).toHaveAttribute("aria-pressed", "true");
      await expect(button("Resume")).toBeVisible();
      expect(await page.evaluate(() => performance.timeOrigin)).toBe(opened);
    });
    await check("Old ASCII bookmarks open the integrated visualizer", async () => {
      await page.goto("/ambient.html");
      await expect(page).toHaveURL(/\/#view=ascii$/);
      await expect(button("Original ASCII")).toHaveAttribute("aria-pressed", "true");
      await expect(sky).toBeVisible();
      await expect(lamp).toBeHidden();
    });
  },
});
