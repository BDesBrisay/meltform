import { defineFlow, expect } from "builtwright";

export default defineFlow({
  title: "Open MELTFORM",
  description: "Visitors can open MELTFORM from the project’s main URL.",
  run: async ({ page, check }) => {
    await page.goto("/");
    await check("The MELTFORM page loads", async () => {
      await expect(page).toHaveTitle(/Meltform/i);
    });
  },
});
