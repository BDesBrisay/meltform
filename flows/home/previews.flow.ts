import { defineFlow, expect } from "builtwright";

export default defineFlow({
  title: "Browse rendered parts and presets",
  description:
    "Every glass, base, fluid and preset has a distinct miniature. Changing the palette recolors the part previews.",
  run: async ({ page, check }) => {
    const gallery = page.getByRole("region", { name: "Preset collection" });
    const glass = page.getByRole("group", { name: "Glass", exact: true });
    const base = page.getByRole("group", { name: "Base", exact: true });
    const fluid = page.getByRole("group", { name: "Fluid", exact: true });
    const samples = (group: typeof glass) =>
      group.getByRole("button").evaluateAll((buttons) => {
        const previews = new Set<string>();
        for (const button of buttons) {
          const canvas = button.querySelector("canvas");
          if (!canvas) continue;
          const data = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height).data;
          if (data.some((value, i) => i % 4 === 3 && value > 0)) previews.add(canvas.toDataURL());
        }
        return previews.size;
      });
    await check("Eight distinct lamp previews and six of each part are rendered", async () => {
      await expect.poll(() => samples(gallery)).toBe(8);
      for (const group of [glass, base, fluid]) expect(await samples(group)).toBe(6);
    });
    await check("Switching palettes updates all glass, base and fluid miniatures", async () => {
      const parts = glass.or(base).or(fluid).getByRole("button");
      const renderings = () =>
        parts.evaluateAll((items) => items.map((item) => item.querySelector("canvas")!.toDataURL()));
      const before = await renderings();
      await page.getByRole("button", { name: "Blue Ice", exact: true }).click();
      expect((await renderings()).filter((preview, i) => preview !== before[i])).toHaveLength(18);
    });
    await check("Previous and next wrap between Afterglow and Ghost Glass", async () => {
      await page.getByRole("button", { name: "Reset", exact: true }).click();
      await page.getByRole("button", { name: "Previous preset" }).click();
      await expect(page.getByRole("heading", { name: "Ghost Glass" })).toBeVisible();
      await page.getByRole("button", { name: "Next preset" }).click();
      await expect(page.getByRole("heading", { name: "Afterglow" })).toBeVisible();
    });
  },
});
