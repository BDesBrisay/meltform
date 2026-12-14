import { defineFlow, expect } from "builtwright";

export default defineFlow({
  title: "Copy a living ASCII drawing",
  description:
    "Copy the visible lamp or ambient field as printable plain text and use a custom string as the fluid.",
  run: async ({ page, check }) => {
    const button = (name: string) => page.getByRole("button", { name, exact: true });
    const copy = async () => {
      await button("Copy ASCII").click();
      await expect(page.getByRole("status", { name: "Studio feedback" })).toHaveText("ASCII copied");
      return page.evaluate(() => navigator.clipboard.readText());
    };
    const lamp = page.getByLabel("Animated interactive lava lamp");
    const image = () => lamp.evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL().length);
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    await button("Pause").click();
    await check(
      "The heading uses ASCII lettering and the copied frame contains a cap, sloping glass and a base",
      async () => {
        const title = page.getByRole("heading", { name: "Afterglow", exact: true });
        await expect(title).toContainText("@@");
        const frame = await copy();
        expect(frame).toMatch(/^[ -~\n]+$/);
        expect(frame.split("\n").length).toBeGreaterThan(35);
        expect(frame).toMatch(/\(_+\)/);
        expect(frame).toMatch(/\/\/.*\\\\/);
        expect(frame).toMatch(/\(={8,}\)/);
        expect(await copy()).toBe(frame);
      },
    );
    const before = await image();
    await check("Typing changes the paused wax and appears in the copied drawing", async () => {
      const message = page.getByRole("textbox", { name: "Lava text" });
      await message.fill("HELLO");
      await expect.poll(image).not.toBe(before);
      expect(await copy()).toContain("HELLO");
      await button("Clear lava text").click();
      await expect(message).toHaveValue("");
      expect(await copy()).not.toContain("HELLO");
    });
    await check("The ASCII Field view copies its own character field", async () => {
      await button("Original ASCII").click();
      await expect(page.getByRole("heading", { name: /LET IT.*flow/i })).toContainText("@@");
      const field = await copy();
      expect(field).toMatch(/^[ -~\n]+$/);
      expect(field).toMatch(/[xX#%@]{4}/);
      expect(field).not.toMatch(/\(={8,}\)/);
      await button("Disturb the peace").click();
      expect(await copy()).not.toBe(field);
    });
  },
});
