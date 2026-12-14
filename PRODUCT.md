# MELTFORM Lava Lab

## What it is

MELTFORM is a browser-based lava lamp customizer and visualizer. Visitors can start from a preset, change the glass and base, tune the fluid, and stir it by dragging or tapping the preview. A moving field of ASCII characters follows the palette and reacts to the pointer. Visitors can hide the lamp to explore that field, return to their design on the same page, copy a link or save a wallpaper.

## Direction

Keep the live lamp central, make visual differences between parts easy to see, and keep presets useful as starting points for experimentation.

## Users and roles

Visitors can use every control, share a design, and export a still image. The site requires no account.

## Architecture

`index.html` and `studio.css` provide the layout. `studio.js` validates settings, connects the controls, and handles saved and shared designs. `lamp.js` synchronizes two Canvas 2D layers, handles gestures and renders the thumbnails and wallpapers. `materials.js` defines glass profiles and hardware, `fluid.js` shades a scalar field of moving drops, and `atmosphere.js` animates the ASCII backdrop. Both layers share pause and palette state. The studio loads local fonts from `fonts/`.

Settings live in local storage or a URL fragment. The shared `#view=ascii` fragment opens the field alone. The old `ambient.html` route redirects to this view. Use one renderer for previews and the full-size lamp so a part keeps its shape and color at every scale.

## Run it locally

`npm run dev` starts a static server on http://127.0.0.1:49317 with Python 3. `npx builtwright run` starts the same server when needed. There are no environment variables, accounts, or external services.

## Conventions

Use native controls with accessible names. Respect the browser's reduced-motion preference and keep the stage operable by pointer and keyboard.

<!-- builtwright:behavior:start -->

## Behavior

_Generated from the flows by `builtwright check`. Edit the flows, not this section._

```
home  Open MELTFORM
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
