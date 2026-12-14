# MELTFORM // ASCII Lava Lab

[Build a lamp](https://bdesbrisay.github.io/meltform/) or [play with the ASCII field](https://bdesbrisay.github.io/meltform/#view=ascii).

Each frame is a grid of printable characters. Slashes outline the glass, bands of punctuation form the base, and the moving liquid uses a different alphabet for each fluid. The same character rows drive the animation, PNG wallpaper and plain-text copy.

- Start with one of eight presets. Mix six glass shapes, six bases, eight palettes and six fluids.
- Enter up to 16 ASCII characters in **Lava text** to fill the drops with your own pattern. On phones, open **Fluid** first.
- Drag through the wax or press **Stir** to send punctuation flying. Move across the background to bend its letters.
- Pause a frame and choose **Copy ASCII**. Paste it into a monospace editor with line wrapping off. **Save PNG** preserves colors and glow.
- **Share** includes the current design and any lava text in the link. **ASCII Field** opens the background alone without losing your lamp.
- Press Space to stir or M to change the palette when focus is outside a control. Reduced motion starts the scene paused.

## Local development

With Python 3 available, run `npm run dev` and open http://127.0.0.1:49317. Run `npm ci`, `npx playwright install chromium` and `npx builtwright run --all` to verify the browser flows.

The static app uses Canvas 2D and native browser modules with no runtime dependencies or external asset requests. [JetBrains Mono](fonts/jetbrains-mono-LICENSE.txt) is bundled locally via Fontsource.
