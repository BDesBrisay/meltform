# MELTFORM Lava Lab

[Open Lava Lab](https://bdesbrisay.github.io/meltform/) and pick a lamp from the shelf. Mix six glass shapes, six bases, eight palettes and six fluids. The moving ASCII field behind the lamp takes on its colors.

- Drag through the lamp or choose Stir to disturb the fluid. Move across the background to bend the letters.
- Use the arrows to browse eight presets, or try Surprise me for a different combination.
- Switch to [ASCII](https://bdesbrisay.github.io/meltform/#view=ascii) to play with the background alone. Both views support fullscreen, pause, share links and PNG wallpapers.
- Press Space to stir or M to change the palette when focus is outside a control. Reduced motion starts both animations paused.

## Local development

With Python 3 available, run `npm run dev` and open http://127.0.0.1:49317. Run `npm ci`, `npx playwright install chromium` and `npx builtwright run --all` to verify the browser flows.

The static app uses Canvas 2D and native browser modules. It makes no external asset requests. The bundled DM Sans and Instrument Serif files come from Fontsource. See [DM Sans](fonts/dm-sans-LICENSE.txt) and [Instrument Serif](fonts/instrument-serif-LICENSE.txt) for the font licenses.
