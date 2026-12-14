import { defineFlow, expect } from "builtwright";

export default defineFlow({
  title: "Build a custom lamp",
  description: "Choose a preset, swap individual parts, tune the fluid, reload, and reset.",
  run: async ({ page, check }) => {
    const visualizer = page.getByLabel("Animated interactive lava lamp");
    await page.getByRole("button", { name: "Pause", exact: true }).click();
    const before = await visualizer.evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());

    await page.getByRole("button", { name: "Disco Nova", exact: true }).click();
    await check("Disco Nova changes the rendered lamp and selects its parts", async () => {
      await expect(page.getByRole("heading", { name: "Disco Nova", exact: true })).toBeVisible();
      await expect(page.getByRole("button", { name: "Orb", exact: true })).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      await expect(page.getByRole("button", { name: "UFO", exact: true })).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      await expect(page.getByRole("button", { name: "Star matter", exact: true })).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      await expect
        .poll(() => visualizer.evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL()))
        .not.toBe(before);
    });

    const discoPreview = await visualizer.evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());
    await page.getByRole("button", { name: "Copper" }).click();
    await check("Swapping the base redraws the paused preview", async () => {
      await expect(page.getByRole("button", { name: "Copper" })).toHaveAttribute("aria-pressed", "true");
      await expect
        .poll(() => visualizer.evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL()))
        .not.toBe(discoPreview);
    });
    await page.getByRole("button", { name: "Hourglass" }).click();
    await page.getByRole("button", { name: "Acid Green" }).click();
    await page.getByRole("button", { name: "ASCII stream", exact: true }).click();
    await page.getByRole("slider", { name: "Speed" }).fill("155");
    await page.getByRole("slider", { name: "Density" }).fill("85");
    await page.reload();
    await check(
      "A custom blend retains its glass, base, palette, fluid, speed and density after reload",
      async () => {
        await expect(page.getByRole("heading", { name: "Custom blend" })).toBeVisible();
        for (const name of ["Hourglass", "Copper", "Acid Green"]) {
          await expect(page.getByRole("button", { name })).toHaveAttribute("aria-pressed", "true");
        }
        await expect(page.getByRole("button", { name: "ASCII stream", exact: true })).toHaveAttribute(
          "aria-pressed",
          "true",
        );
        await expect(page.getByRole("slider", { name: "Speed" })).toHaveValue("155");
        await expect(page.getByRole("slider", { name: "Density" })).toHaveValue("85");
      },
    );

    await page.getByRole("button", { name: "Surprise me" }).click();
    await check("Surprise me replaces the custom blend", async () => {
      for (const name of ["Hourglass", "Copper", "Acid Green"]) {
        await expect(page.getByRole("button", { name })).toHaveAttribute("aria-pressed", "false");
      }
      await expect(page.getByRole("button", { name: "ASCII stream", exact: true })).toHaveAttribute(
        "aria-pressed",
        "false",
      );
    });

    await page.getByRole("button", { name: "Reset", exact: true }).click();
    await check("Reset brings back the Afterglow preset", async () => {
      await expect(page.getByRole("button", { name: "Afterglow", exact: true })).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      await expect(page.getByRole("button", { name: "Molten wax", exact: true })).toHaveAttribute(
        "aria-pressed",
        "true",
      );
    });
  },
});
