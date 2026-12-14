import { lettering } from "./lettering.js";
import { Lamp, preview } from "./lamp.js";

const glass = {
  rocket: "Rocket",
  capsule: "Capsule",
  prism: "Prism",
  orb: "Orb",
  hourglass: "Hourglass",
  saucer: "Saucer",
};
const bases = {
  enamel: "Enamel",
  chrome: "Chrome",
  copper: "Copper",
  ceramic: "Ceramic",
  ion: "Ion",
  ufo: "UFO",
};
const palettes = {
  peach: {
    name: "Peach Haze",
    dark: "#761047",
    medium: "#fc2862",
    wax: "#ff7242",
    hot: "#ffd181",
    glass: "#ae5689",
  },
  voltage: {
    name: "Ultraviolet",
    dark: "#5117a1",
    medium: "#a938ff",
    wax: "#f75dff",
    hot: "#ffe1ff",
    glass: "#9377de",
  },
  tide: {
    name: "Deep Tide",
    dark: "#075388",
    medium: "#039eae",
    wax: "#28f6cc",
    hot: "#ceffda",
    glass: "#509fd9",
  },
  citrus: {
    name: "Citrus",
    dark: "#9a3c11",
    medium: "#f27d18",
    wax: "#ffc448",
    hot: "#fff4a6",
    glass: "#c88231",
  },
  acid: {
    name: "Acid Green",
    dark: "#1b6b41",
    medium: "#52ce3a",
    wax: "#bdf92d",
    hot: "#f5ff96",
    glass: "#71c38b",
  },
  ember: {
    name: "Infrared",
    dark: "#8a103b",
    medium: "#f41031",
    wax: "#ff5023",
    hot: "#ffd060",
    glass: "#db4745",
  },
  frost: {
    name: "Blue Ice",
    dark: "#154197",
    medium: "#2165ff",
    wax: "#55b9ff",
    hot: "#dffaff",
    glass: "#669ada",
  },
  noir: {
    name: "Silver Smoke",
    dark: "#484860",
    medium: "#8683a6",
    wax: "#d7cbde",
    hot: "#fff8df",
    glass: "#a99abe",
  },
};
const fluids = {
  wax: "Molten wax",
  plasma: "Electric plasma",
  chrome: "Liquid metal",
  ascii: "ASCII stream",
  cosmos: "Star matter",
  spores: "Alien spores",
};
const presets = {
  Afterglow: ["rocket", "enamel", "peach", "wax", 100, 60],
  "Deep Current": ["capsule", "chrome", "tide", "wax", 70, 70],
  "Alien Garden": ["hourglass", "ion", "acid", "spores", 115, 90],
  "Disco Nova": ["orb", "ufo", "voltage", "cosmos", 85, 75],
  "Molten Gold": ["prism", "copper", "citrus", "chrome", 80, 55],
  "Acid Signal": ["saucer", "ion", "acid", "ascii", 140, 65],
  "Solar Flare": ["rocket", "copper", "ember", "plasma", 130, 85],
  "Ghost Glass": ["orb", "ceramic", "frost", "chrome", 50, 60],
};
const element = (id) => document.getElementById(id);
const fields = ["glass", "base", "palette", "fluid", "speed", "density"];
const groups = { glass, base: bases, palette: palettes, fluid: fluids };
const storageKey = "meltform-lava-lab-v1";
const stateFor = (preset) => ({
  ...Object.fromEntries(fields.map((key, i) => [key, preset[i]])),
  message: "",
});
const defaultState = stateFor(presets.Afterglow);
const names = Object.keys(presets);
const activeDesign = () =>
  state.message ? undefined : names.find((name) => fields.every((key, i) => state[key] === presets[name][i]));
const config = (design) => ({ ...design, palette: palettes[design.palette] });

function normalize(input = {}) {
  const result = { ...defaultState };
  for (const [key, options] of Object.entries(groups)) {
    if (Object.hasOwn(options, input[key])) result[key] = input[key];
  }
  for (const [key, min, max] of [
    ["speed", 25, 200],
    ["density", 20, 100],
  ]) {
    const value = Number(input[key]);
    if (input[key] !== "" && Number.isFinite(value)) {
      result[key] = Math.max(min, Math.min(max, Math.round(value / 5) * 5));
    }
  }
  if (typeof input.message === "string") result.message = input.message.replace(/[^ -~]/g, "").slice(0, 16);
  return result;
}

function fromHash() {
  return new URLSearchParams(location.hash.slice(1));
}

function loadState() {
  const query = fromHash();
  if (query.has("glass")) return normalize(Object.fromEntries(query));
  try {
    return normalize(JSON.parse(localStorage.getItem(storageKey)) ?? {});
  } catch {
    return { ...defaultState };
  }
}

function transportLabel(button, symbol, name) {
  const icon = document.createElement("span");
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = symbol;
  const text = document.createElement("span");
  text.textContent = name;
  button.replaceChildren(icon, text);
}

lettering(document.querySelector("#ambient h1"), "LET IT flow.");
transportLabel(element("focus-mode"), "+", "Fullscreen");
transportLabel(element("stir"), "~", "Stir");

const scene = element("scene");
const lamp = new Lamp(element("lamp"), element("sky"));
let state = loadState();
let solo = fromHash().get("view") === "ascii";
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const compact = matchMedia("(max-width: 680px), (max-height: 620px)");
let paused = motion.matches;
const buttons = [];

function option(group, value, label) {
  const item = document.createElement("button");
  item.type = "button";
  item.className = group === "preset" ? "preset" : group === "palette" ? "swatch" : "part";
  item.setAttribute("aria-label", label);
  if (group !== "preset") item.title = label;
  buttons.push({ item, group, value });
  return item;
}

function miniature(group) {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.width = group === "preset" ? 200 : 120;
  canvas.height = group === "preset" ? 240 : group === "fluid" ? 108 : 120;
  return canvas;
}

function colorChip(chip, p) {
  if (!chip.childElementCount) {
    for (const row of ["+##+", "@@@@", "%%%%", "=++="]) {
      const line = document.createElement("span");
      line.textContent = row;
      chip.append(line);
    }
  }
  chip.style.setProperty("--light", p.hot);
  chip.style.setProperty("--wax", p.wax);
  chip.style.setProperty("--mid", p.medium);
  chip.style.setProperty("--dark", p.dark);
}

for (const [group, options] of Object.entries(groups)) {
  const label = element(group + "-name");
  for (const [key, value] of Object.entries(options)) {
    const name = group === "palette" ? value.name : value;
    const item = option(group, key, name);
    if (group === "palette") {
      const chip = document.createElement("span");
      chip.className = "sample";
      colorChip(chip, value);
      item.append(chip);
    } else {
      item.append(miniature(group));
    }
    const show = () => {
      label.textContent = name;
    };
    const restore = () => {
      label.textContent = group === "palette" ? palettes[state.palette].name : options[state[group]];
    };
    item.addEventListener("pointerenter", show);
    item.addEventListener("focus", show);
    item.addEventListener("pointerleave", restore);
    item.addEventListener("blur", restore);
    item.addEventListener("click", () => update({ [group]: key }));
    element(group + "-options").append(item);
  }
}

for (const [name, settings] of Object.entries(presets)) {
  const item = option("preset", name, name);
  const thumb = miniature("preset");
  const preset = config(stateFor(settings));
  item.style.setProperty("--tint", preset.palette.hot);
  preview(thumb, "preset", preset);
  item.append(thumb, name);
  item.addEventListener("click", () => choose(name));
  element("preset-options").append(item);
}

function choose(name) {
  update(stateFor(presets[name]));
  const selected = element("preset-options").querySelector('[aria-pressed="true"]');
  if (compact.matches) selected.scrollIntoView({ block: "nearest", inline: "center" });
}
function step(direction) {
  const current = names.indexOf(activeDesign());
  const next =
    current < 0
      ? direction > 0
        ? 0
        : names.length - 1
      : (current + direction + names.length) % names.length;
  choose(names[next]);
}
element("prev").onclick = () => step(-1);
element("next").onclick = () => step(1);

const categories = element("categories");
function edit(group) {
  for (const button of categories.querySelectorAll("[aria-controls]")) {
    const active = button.getAttribute("aria-controls") === group + "-group";
    button.setAttribute("aria-pressed", String(active));
    element(button.getAttribute("aria-controls")).classList.toggle("active", active);
  }
}
for (const group of [...Object.keys(groups), "motion"]) {
  const button = document.createElement("button");
  button.textContent = group[0].toUpperCase() + group.slice(1);
  button.type = "button";
  button.setAttribute("aria-controls", group + "-group");
  button.onclick = () => edit(group);
  categories.append(button);
}
function placeReset() {
  const parent = compact.matches ? categories : document.querySelector(".control-head");
  parent.append(element("reset"));
}
compact.addEventListener("change", placeReset);
placeReset();
edit("glass");

let lastPalette;
function renderControls() {
  const preset = activeDesign();
  const label = preset ?? "Custom blend";
  const palette = palettes[state.palette];
  lettering(element("lamp-name"), label);

  element("position").textContent = preset
    ? String(names.indexOf(preset) + 1).padStart(2, "0") + " / " + String(names.length).padStart(2, "0")
    : "CUSTOM";
  document.documentElement.style.setProperty("--accent", palette.hot);
  document.documentElement.style.setProperty("--wax", palette.wax);
  document.documentElement.style.setProperty("--medium", palette.medium);
  document.documentElement.style.setProperty("--dark", palette.dark);
  for (const [group, options] of Object.entries(groups)) {
    element(group + "-name").textContent = group === "palette" ? palette.name : options[state[group]];
  }
  for (const { item, group, value } of buttons) {
    item.setAttribute("aria-pressed", String((group === "preset" ? preset : state[group]) === value));
    if (lastPalette === palette || group === "preset" || group === "palette") continue;
    const sample = { ...defaultState, palette: state.palette, [group]: value };
    preview(item.querySelector("canvas"), group, config(sample));
  }
  lastPalette = palette;
  for (const key of ["speed", "density"]) {
    const input = element(key);
    input.value = state[key];
    const ratio = (input.value - input.min) / (input.max - input.min);
    const count = Math.round(ratio * 15);
    const filled = document.createElement("b");
    filled.textContent = "=".repeat(count) + "O";
    element(key + "-bar").replaceChildren(filled, "-".repeat(15 - count));
    element(key + "-value").value = state[key] + "%";
  }
  if (element("message").value !== state.message) element("message").value = state.message;
  element("erase").hidden = !state.message;
  element("cycle-name").textContent = palette.name;
  colorChip(element("cycle").querySelector(".sample"), palette);
  lamp.configure(config(state));
}

function update(patch) {
  state = normalize({ ...state, ...patch });
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    // Private browser settings can disable local storage.
  }
  if (location.hash)
    history.replaceState(null, "", location.pathname + location.search + (solo ? "#view=ascii" : ""));
  renderControls();
}

function view(soloMode, writeHash = true) {
  solo = soloMode;
  scene.classList.toggle("solo", solo);
  element("ambient").hidden = !solo;
  element("studio-mode").setAttribute("aria-pressed", String(!solo));
  element("ascii-mode").setAttribute("aria-pressed", String(solo));
  if (writeHash) {
    const query = fromHash();
    if (solo) query.set("view", "ascii");
    else query.delete("view");
    history.replaceState(null, "", location.pathname + location.search + (query.size ? "#" + query : ""));
  }
  lamp.setMode(solo);
}

function setPaused(value) {
  paused = value;
  const button = element("pause");
  button.setAttribute("aria-pressed", String(value));
  button.title = value ? "Resume" : "Pause";
  button.setAttribute("aria-label", button.title);
  transportLabel(button, value ? ">" : "||", button.title);
  lamp.setPaused(value);
}

let fallback = false;
let quietTimer;
function revealTools() {
  scene.classList.remove("quiet");
  clearTimeout(quietTimer);
  if (scene.classList.contains("immersive"))
    quietTimer = setTimeout(() => scene.classList.add("quiet"), 2500);
}
function syncFullscreen() {
  const active = document.fullscreenElement === scene || fallback;
  scene.classList.toggle("immersive", active);
  const button = element("focus-mode");
  button.setAttribute("aria-pressed", String(active));
  button.title = active ? "Exit fullscreen" : "Fullscreen";
  button.setAttribute("aria-label", button.title);
  transportLabel(button, active ? "-" : "+", button.title);
  revealTools();
  lamp.resize();
}
async function toggleFullscreen() {
  if (document.fullscreenElement === scene) {
    await document.exitFullscreen();
  } else if (fallback) {
    fallback = false;
    syncFullscreen();
  } else {
    try {
      await scene.requestFullscreen();
    } catch {
      fallback = true;
      syncFullscreen();
    }
  }
}

let feedbackTimer;
function announce(text) {
  element("feedback").textContent = text;
  clearTimeout(feedbackTimer);
  feedbackTimer = setTimeout(() => {
    element("feedback").textContent = "";
  }, 1800);
}
function cyclePalette() {
  const keys = Object.keys(palettes);
  update({ palette: keys[(keys.indexOf(state.palette) + 1) % keys.length] });
}

element("studio-mode").onclick = () => view(false);
element("ascii-mode").onclick = () => view(true);
element("cycle").onclick = cyclePalette;
element("burst").onclick = () => lamp.stir();
element("stir").onclick = () => lamp.stir();
element("pause").onclick = () => setPaused(!paused);
element("focus-mode").onclick = toggleFullscreen;
element("reset").onclick = () => update(defaultState);
element("message").oninput = (event) => {
  const input = event.target.value;
  update({ message: input });
  if (input !== state.message) announce("Use ASCII letters, numbers or symbols");
};
element("erase").onclick = () => {
  update({ message: "" });
  element("message").focus();
};
element("shuffle").onclick = () => {
  const shuffled = {};
  for (const [key, options] of Object.entries(groups)) {
    const candidates = Object.keys(options).filter((v) => v !== state[key]);
    shuffled[key] = candidates[Math.floor(Math.random() * candidates.length)];
  }
  update({
    ...shuffled,
    speed: 65 + 5 * Math.floor(Math.random() * 16),
    density: 45 + 5 * Math.floor(Math.random() * 11),
  });
};
for (const key of ["speed", "density"]) {
  element(key).oninput = (event) => update({ [key]: event.target.value });
}

element("copy").onclick = async () => {
  const frame = lamp.text();
  try {
    await navigator.clipboard.writeText(frame);
    announce("ASCII copied");
  } catch {
    const dialog = document.createElement("dialog");
    const content = document.createElement("textarea");
    content.readOnly = true;
    content.value = frame;
    content.wrap = "off";
    content.setAttribute("aria-label", "ASCII text");
    const done = document.createElement("button");
    done.textContent = "Close";
    done.onclick = () => dialog.close();
    dialog.onclose = () => dialog.remove();
    dialog.append(content, done);
    document.body.append(dialog);
    dialog.showModal();
    content.select();
  }
};
element("share").onclick = async () => {
  const link = new URL(location.href);
  const query = new URLSearchParams(state);
  if (!state.message) query.delete("message");
  if (solo) query.set("view", "ascii");
  link.hash = query.toString();
  try {
    await navigator.clipboard.writeText(link.href);
    announce("Link copied");
  } catch {
    window.prompt("Copy your design link", link.href);
  }
};
element("save").onclick = () =>
  lamp.snapshot().toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "meltform-lamp.png";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    announce("Image saved");
  }, "image/png");

motion.addEventListener("change", (event) => setPaused(event.matches));
document.addEventListener("fullscreenchange", syncFullscreen);
scene.addEventListener("pointermove", revealTools);
scene.addEventListener("pointerdown", revealTools);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && fallback) toggleFullscreen();
  if (
    event.target.closest("button,input,a") ||
    event.repeat ||
    event.metaKey ||
    event.ctrlKey ||
    event.altKey
  )
    return;
  if (event.key.toLowerCase() === "m") cyclePalette();
  if (event.key === " ") {
    event.preventDefault();
    lamp.stir();
  }
});
window.addEventListener("hashchange", () => {
  state = loadState();
  renderControls();
  view(fromHash().get("view") === "ascii", false);
});

renderControls();
view(solo, false);
setPaused(paused);

// Display the complete scene with a monospace fallback while the font loads.
// Repaint static previews and a paused lamp once their final metrics are ready.
document.fonts
  .load("800 12px JetBrains")
  .then(() => {
    for (const { item, group, value } of buttons) {
      if (group === "preset") preview(item.querySelector("canvas"), group, config(stateFor(presets[value])));
    }
    lastPalette = null;
    renderControls();
    lamp.resize();
  })
  .catch(() => {});
