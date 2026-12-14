# MELTFORM Lava Lab

## What it is

MELTFORM is a single-page ASCII lava lamp studio. Visitors can mix glass, bases, palettes and fluids, then stir the lamp by dragging or tapping. Each moving drop can carry up to 16 printable ASCII characters of custom text. The interactive ASCII backdrop follows the palette and can fill the screen by itself. Copy ASCII captures a plain-text frame of either view. Save PNG preserves the color and glow.

## Direction

Keep the live lamp central, make visual differences between parts easy to see, and keep presets useful as starting points for experimentation.

## Users and roles

Visitors can use every control, share a design, and export a still image. The site requires no account.

## Architecture

`index.html` and `studio.css` lay out native keyboard-accessible controls. `lettering.js` builds the large display lettering from printable characters. `studio.js` validates settings and handles interactions, local storage, design links and clipboard access.

`lamp.js` coordinates playback, gestures and export. `materials.js` traces the contours of the hardware and glass. `fluid.js` samples a moving field of drops at character positions to choose the liquid symbols and shading. `ascii.js` keeps the glyphs and colors together so the same drawing can be typeset on Canvas 2D or copied to the clipboard. `atmosphere.js` animates the separate background. JetBrains Mono is served locally.

The `message` fragment parameter stores the optional lava text in shared links. The `#view=ascii` fragment opens the field alone. The old `ambient.html` route redirects to this view. Keep directional glyphs, letter spacing and brightness consistent between previews and the stage.

## Run it locally

`npm run dev` starts a static server on http://127.0.0.1:49317 with Python 3. `npx builtwright run` starts the same server when needed. There are no environment variables, accounts, or external services.

## Conventions

Use native controls with accessible names. Respect the browser's reduced-motion preference and keep the stage operable by pointer and keyboard.

<!-- builtwright:behavior:start -->

## Behavior

_Generated from the flows by `builtwright check`. Edit the flows, not this section._

```
home  Open MELTFORM
├─ ascii  Copy a living ASCII drawing
├─ atmosphere  Play with the ASCII background
├─ customize  Build a custom lamp
├─ mobile  Use Lava Lab on a narrow screen
├─ previews  Browse rendered parts and presets
├─ share  Share and save a lamp
├─ studio  Open Lava Lab
└─ visualize  Stir and view the lamp
```

### `home`: Open MELTFORM

Visitors can open MELTFORM from the project’s main URL.

- The MELTFORM page loads

### `home/ascii`: Copy a living ASCII drawing

Copy the visible lamp or ambient field as printable plain text and use a custom string as the fluid.

_Starts from `home`._

- The heading uses ASCII lettering and the copied frame contains a cap, sloping glass and a base
- Typing changes the paused wax and appears in the copied drawing
- The ASCII Field view copies its own character field

### `home/atmosphere`: Play with the ASCII background

The moving background shares the lamp palette, responds to touch and can fill the page on its own.

_Starts from `home`._

- The ASCII field moves behind the lamp and follows its color
- ASCII mode reacts to a tap and Disturb the peace on the same page
- Returning to Lava Lab keeps the selected lamp and playback state
- Old ASCII bookmarks open the integrated visualizer

### `home/customize`: Build a custom lamp

Choose a preset, swap individual parts, tune the fluid, reload, and reset.

_Starts from `home`._

- Disco Nova changes the rendered lamp and selects its parts
- Swapping the base redraws the paused preview
- A custom blend retains its glass, base, palette, fluid, speed and density after reload
- Surprise me replaces the custom blend
- Reset brings back the Afterglow preset

### `home/mobile`: Use Lava Lab on a narrow screen

The lamp, part picker, presets and ASCII mode stay within reach on a phone.

_Starts from `home`._

- The preview and customizer fit a 320-pixel screen
- Copy, PNG and Share keep separate touch targets on small phones
- Changing the base and fluid keeps the lamp in view, even in landscape
- The original ASCII lamp is still available

### `home/previews`: Browse rendered parts and presets

Every glass, base, fluid and preset has a distinct miniature. Changing the palette recolors the part previews.

_Starts from `home`._

- Eight distinct lamp previews and six of each part are rendered
- Switching palettes updates all glass, base and fluid miniatures
- Previous and next wrap between Afterglow and Ghost Glass

### `home/share`: Share and save a lamp

The copied design link reconstructs the lamp and Save PNG exports the rendered scene.

_Starts from `home`._

- A short pattern can replace the fluid characters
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
