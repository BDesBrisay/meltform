import { defineFlow, expect } from "builtwright";

export default defineFlow({
  title: "Open Lava Lab",
  description: "The studio opens with an animated lamp and the complete set of design controls.",
  run: async ({ page, check }) => {
    await check("Afterglow is ready to customize", async () => {
      await expect(page.getByLabel("Interactive ASCII background")).toBeVisible();
      await expect(page.getByRole("button", { name: "Lava Lab", exact: true })).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      await expect(page.getByRole("heading", { name: "Afterglow", exact: true })).toBeVisible();
      await expect(page.getByRole("button", { name: "Afterglow", exact: true })).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      await expect(page.getByRole("button", { name: "Rocket" })).toHaveAttribute("aria-pressed", "true");
      await expect(page.getByLabel("Animated interactive lava lamp")).toBeVisible();
    });
  },
});
