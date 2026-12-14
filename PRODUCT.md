# MELTFORM Lava Lab

## What it is

MELTFORM is a browser-based lava lamp customizer and visualizer. Visitors can start from a preset, change the glass and base, tune the fluid, and stir it by dragging or tapping the preview. A copied design link reconstructs the build on another device.

## Direction

Keep the live lamp central, make visual differences between parts easy to see, and keep presets useful as starting points for experimentation.

## Users and roles

Visitors can use every control, share a design, and export a still image. The site requires no account.

## Architecture

`index.html` and `studio.css` provide the layout. `studio.js` validates settings, connects the controls, and handles saved and shared designs. `lamp.js` draws the fluid, glass, and base with Canvas 2D. Settings live in local storage or a URL fragment. The original self-contained experiment is at `ambient.html`.

## Run it locally

`npm run dev` starts a static server on http://127.0.0.1:49317 with Python 3. `npx builtwright run` starts the same server when needed. There are no environment variables, accounts, or external services.

## Conventions

Use native controls with accessible names. Respect the browser's reduced-motion preference and keep the stage operable by pointer and keyboard.

<!-- builtwright:behavior:start -->

## Behavior

_Generated from the flows by `builtwright check`. Edit the flows, not this section._

```
home  Open MELTFORM
├─ customize  Build a custom lamp
├─ mobile  Use Lava Lab on a narrow screen
├─ share  Share and save a lamp
├─ studio  Open Lava Lab
└─ visualize  Stir and view the lamp
```

### `home`: Open MELTFORM

Visitors can open MELTFORM from the project’s main URL.

- The MELTFORM page loads

### `home/customize`: Build a custom lamp

Choose a preset, swap individual parts, tune the fluid, reload, and reset.

_Starts from `home`._

- Disco Nova changes the rendered lamp and selects its parts
- Swapping the base redraws the paused preview
- A custom blend retains its glass, base, palette, fluid, speed and density after reload
- Surprise me replaces the custom blend
- Reset brings back the Afterglow preset

### `home/mobile`: Use Lava Lab on a narrow screen

A compact viewport fits and the original ASCII lamp remains one link away.

_Starts from `home`._

- The preview and customizer fit a 320-pixel screen
- The original ASCII lamp is still available

### `home/share`: Share and save a lamp

The copied design link reconstructs the lamp and Save PNG exports the rendered scene.

_Starts from `home`._

- A copied link restores the lamp with an empty saved design
- Save PNG downloads an image of the preview

### `home/studio`: Open Lava Lab

The studio opens with an animated lamp and the complete set of design controls.

_Starts from `home`._

- Afterglow is ready to customize

### `home/visualize`: Stir and view the lamp

The preview respects reduced motion and responds to a drag or a keyboard-accessible stir button.

_Starts from `home`._

- Reduced motion pauses the visualizer
- Dragging through the lamp disturbs the fluid while paused
- The Stir button disturbs the fluid from the keyboard
- Fullscreen enlarges the stage and provides an exit

<!-- builtwright:behavior:end -->
