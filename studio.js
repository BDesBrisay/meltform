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
    liquid: "#280929",
    dark: "#761047",
    medium: "#fc2862",
    wax: "#ff7242",
    hot: "#ffd181",
    glass: "#ae5689",
  },
  voltage: {
    name: "Ultraviolet",
    liquid: "#1e0746",
    dark: "#5117a1",
    medium: "#a938ff",
    wax: "#f75dff",
    hot: "#ffe1ff",
    glass: "#9377de",
  },
  tide: {
    name: "Deep Tide",
    liquid: "#05223c",
    dark: "#075388",
    medium: "#039eae",
    wax: "#28f6cc",
    hot: "#ceffda",
    glass: "#509fd9",
  },
  citrus: {
    name: "Citrus",
    liquid: "#321013",
    dark: "#9a3c11",
    medium: "#f27d18",
    wax: "#ffc448",
    hot: "#fff4a6",
    glass: "#c88231",
  },
  acid: {
    name: "Acid Green",
    liquid: "#0b2823",
    dark: "#1b6b41",
    medium: "#52ce3a",
    wax: "#bdf92d",
    hot: "#f5ff96",
    glass: "#71c38b",
  },
  ember: {
    name: "Infrared",
    liquid: "#330629",
    dark: "#8a103b",
    medium: "#f41031",
    wax: "#ff5023",
    hot: "#ffd060",
    glass: "#db4745",
  },
  frost: {
    name: "Blue Ice",
    liquid: "#051844",
    dark: "#154197",
    medium: "#2165ff",
    wax: "#55b9ff",
    hot: "#dffaff",
    glass: "#669ada",
  },
  noir: {
    name: "Silver Smoke",
    liquid: "#151423",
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
const icons = {
  left: "M15 5l-7 7 7 7",
  right: "M9 5l7 7-7 7",
  play: "M6 4l13 8-13 8Z",
  pause: "M8 5v14M16 5v14",
  share:
    "M8 10l8-5M8 14l8 5M5 9a3 3 0 1 0 0 6 3 3 0 1 0 0-6M18 1a3 3 0 1 0 0 6 3 3 0 1 0 0-6M18 17a3 3 0 1 0 0 6 3 3 0 1 0 0-6",
  download: "M12 2v13m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4",
  reset: "M4 4v6h6M4.3 9A8.4 8.4 0 1 1 4 15",
  dice: "M10 2 3 5Q1 6 2 9l4 11q1 2 4 1l10-4q2-1 1-4L17 3Q16 1 14 1.5ZM7 8h.2m4.4 3.4h.2M16 15h.2",
  expand: "M3 9V4h5m8 0h5v5m0 6v5h-5M8 20H3v-5",
  shrink: "M8 3v6H2m20 0h-6V3m0 18v-6h6M2 15h6v6",
  stir: "M2 13c0 4 4 7 10 7s10-3 10-7-4-6-9-6-8 2-8 5 3 4 6 4 6-1 6-3-3-3-5-2",
};
const element = (id) => document.getElementById(id);
const fields = ["glass", "base", "palette", "fluid", "speed", "density"];
const groups = { glass, base: bases, palette: palettes, fluid: fluids };
const storageKey = "meltform-lava-lab-v1";
const stateFor = (preset) => Object.fromEntries(fields.map((key, i) => [key, preset[i]]));
const defaultState = stateFor(presets.Afterglow);
const names = Object.keys(presets);
const activeDesign = () => names.find((name) => fields.every((key, i) => state[key] === presets[name][i]));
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

function icon(button, name) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS(svg.namespaceURI, "path");
  path.setAttribute("d", icons[name]);
  path.setAttribute("stroke", "currentColor");
  path.setAttribute("stroke-width", name === "pause" ? 3 : 1.7);
  path.setAttribute("stroke-linecap", "round");
  path.setAttribute("stroke-linejoin", "round");
  path.setAttribute("fill", name === "play" ? "currentColor" : "none");
  svg.append(path);
  button.querySelector("svg")?.remove();
  button.prepend(svg);
}

document.querySelectorAll("[data-icon]").forEach((button) => icon(button, button.dataset.icon));
document.querySelector(".brand").innerHTML =
  '<svg viewBox="0 0 32 40" aria-hidden="true" fill="currentColor"><path d="M19 1C11 6 11 14 5 19-5 29 5 42 17 37 27 33 18 24 24 17 31 8 26-3 19 1ZM10 23C14 19 20 22 17 27 13 34 4 30 10 23Z" fill-rule="evenodd"/><circle cx="27" cy="29" r="4"/></svg>';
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
  item.style.setProperty("--mist", preset.palette.dark + "c4");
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
  element("lamp-name").textContent = label;
  element("lamp-name").classList.toggle("long", label.length > 10);
  element("position").textContent = preset
    ? String(names.indexOf(preset) + 1).padStart(2, "0") + " / " + String(names.length).padStart(2, "0")
    : "CUSTOM";
  document.documentElement.style.setProperty("--accent", palette.hot);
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
    input.style.setProperty("--value", ((input.value - input.min) / (input.max - input.min)) * 100 + "%");
    element(key + "-value").value = state[key] + "%";
  }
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
  icon(button, value ? "play" : "pause");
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
  icon(button, active ? "shrink" : "expand");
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

element("share").onclick = async () => {
  const link = new URL(location.href);
  const query = new URLSearchParams(state);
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
