import { defineFlow, expect } from "builtwright";

export default defineFlow({
  title: "Stir and view the lamp",
  description: "The preview respects reduced motion and responds to a drag or a keyboard-accessible stir button.",
  run: async ({ page, check }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const lamp = page.getByLabel("Animated interactive lava lamp");
    await check("Reduced motion pauses the visualizer", async () => {
      await expect(page.getByRole("button", { name: "Resume", exact: true })).toHaveAttribute("aria-pressed", "true");
    });

    const image = () => lamp.evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());
    const first = await image();
    const bounds = (await lamp.boundingBox())!;
    await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height * .58);
    await page.mouse.down();
    await page.mouse.move(bounds.x + bounds.width / 2 + 24, bounds.y + bounds.height * .45, { steps: 5 });
    await page.mouse.up();
    await check("Dragging through the lamp disturbs the fluid while paused", async () => {
      await expect.poll(image).not.toBe(first);
      await expect(page.getByRole("button", { name: "Resume", exact: true })).toBeVisible();
    });

    const stirred = await image();
    await page.getByRole("button", { name: "Stir", exact: true }).press("Enter");
    await check("The Stir button disturbs the fluid from the keyboard", async () => {
      await expect.poll(image).not.toBe(stirred);
    });

    await page.getByRole("button", { name: "Fullscreen", exact: true }).click();
    await check("Fullscreen enlarges the stage and provides an exit", async () => {
      await expect(page.getByRole("button", { name: "Exit fullscreen" })).toHaveAttribute("aria-pressed", "true");
      await expect.poll(async () => (await lamp.boundingBox())!.width).toBeGreaterThan(bounds.width);
    });
    await page.getByRole("button", { name: "Exit fullscreen" }).click();
    await page.getByRole("button", { name: "Resume", exact: true }).click();
    await expect(page.getByRole("button", { name: "Pause", exact: true })).toBeVisible();
  },
});
