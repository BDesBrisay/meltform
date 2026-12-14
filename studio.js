import { Lamp } from "./lamp.js";

const glass = {
  rocket: "Rocket", capsule: "Capsule", prism: "Prism",
  orb: "Orb", hourglass: "Hourglass", saucer: "Saucer",
};
const bases = {
  enamel: { name: "Enamel", dark: "#301626", light: "#9e5878", accent: "#ffc1ae" },
  chrome: { name: "Chrome", dark: "#272b42", light: "#aeb4ce", accent: "#e4f2ff" },
  copper: { name: "Copper", dark: "#482020", light: "#d4856d", accent: "#facbaa" },
  ceramic: { name: "Ceramic", dark: "#7b637a", light: "#e9cdd0", accent: "#fff2e3" },
  ion: { name: "Ion", dark: "#132c35", light: "#396779", accent: "#a7fff2" },
  ufo: { name: "UFO", dark: "#211c3e", light: "#7362b2", accent: "#cba9ff" },
};
const palettes = {
  peach: { name: "Peach Haze", dark: "#6f215a", medium: "#f74673", hot: "#ffcc91", glass: "#a74d73" },
  voltage: { name: "Ultraviolet", dark: "#482398", medium: "#b441ff", hot: "#ffd6ff", glass: "#765db3" },
  tide: { name: "Deep Tide", dark: "#164684", medium: "#16cfca", hot: "#baffde", glass: "#355f95" },
  citrus: { name: "Citrus", dark: "#7c4708", medium: "#ffa933", hot: "#ffefae", glass: "#936039" },
  acid: { name: "Acid Green", dark: "#375a0e", medium: "#a4e726", hot: "#e9ffaf", glass: "#577942" },
  ember: { name: "Infrared", dark: "#82204b", medium: "#ff3830", hot: "#ffad6c", glass: "#ac4754" },
  frost: { name: "Blue Ice", dark: "#20458f", medium: "#5a98ff", hot: "#e1fcff", glass: "#5c74aa" },
  noir: { name: "Silver Smoke", dark: "#42415d", medium: "#a4a1be", hot: "#fff4e5", glass: "#8d7799" },
};
const fluids = {
  wax: "Molten wax", plasma: "Electric plasma", chrome: "Liquid metal",
  ascii: "ASCII stream", cosmos: "Star matter", spores: "Alien spores",
};
const presets = {
  "Afterglow":    ["rocket", "enamel", "peach", "wax", 100, 60],
  "Deep Current": ["capsule", "chrome", "tide", "wax", 70, 70],
  "Alien Garden": ["hourglass", "ion", "acid", "spores", 115, 90],
  "Disco Nova":   ["orb", "ufo", "voltage", "cosmos", 85, 75],
  "Molten Gold":  ["prism", "copper", "citrus", "chrome", 80, 55],
  "Acid Signal":  ["saucer", "ion", "acid", "ascii", 140, 65],
  "Solar Flare":  ["rocket", "copper", "ember", "plasma", 130, 85],
  "Ghost Glass":  ["orb", "ceramic", "frost", "chrome", 50, 60],
};
const fields = ["glass", "base", "palette", "fluid", "speed", "density"];
const storageKey = "meltform-lava-lab-v1";
const element = (id) => document.getElementById(id);
const stateFor = (preset) => Object.fromEntries(fields.map((key, index) => [key, preset[index]]));
const defaultState = stateFor(presets.Afterglow);
const groups = { glass, base: bases, palette: palettes, fluid: fluids };

function normalize(input = {}) {
  const result = { ...defaultState };
  for (const [key, options] of Object.entries(groups)) {
    if (Object.hasOwn(options, input[key])) result[key] = input[key];
  }
  for (const [key, min, max] of [["speed", 25, 200], ["density", 20, 100]]) {
    const value = Number(input[key]);
    if (input[key] !== "" && Number.isFinite(value)) {
      result[key] = Math.max(min, Math.min(max, Math.round(value / 5) * 5));
    }
  }
  return result;
}

function loadState() {
  const query = new URLSearchParams(location.hash.slice(1));
  if (query.has("glass")) return normalize(Object.fromEntries(query));
  try {
    return normalize(JSON.parse(localStorage.getItem(storageKey)) ?? {});
  } catch {
    return { ...defaultState };
  }
}

let state = loadState();
const motion = matchMedia("(prefers-reduced-motion: reduce)");
let paused = motion.matches;
const canvas = element("lamp");
const stage = element("stage");
const lamp = new Lamp(canvas);
const buttons = [];

function button(group, value, label, className) {
  const item = document.createElement("button");
  item.type = "button";
  item.className = className;
  item.setAttribute("aria-label", label);
  buttons.push({ item, group, value });
  return item;
}

function partIcon(shape) {
  const icon = document.createElement("span");
  icon.className = "part-preview shape-" + shape;
  icon.setAttribute("aria-hidden", "true");
  return icon;
}

function applyColors(item, palette, base) {
  if (palette) {
    item.style.setProperty("--swatch-a", palette.dark);
    item.style.setProperty("--swatch-b", palette.hot);
  }
  if (base) {
    item.style.setProperty("--base-dark", base.dark);
    item.style.setProperty("--base-light", base.light);
  }
}

for (const [key, label] of Object.entries(glass)) {
  const item = button("glass", key, label, "part-button");
  item.append(partIcon(key), label);
  item.addEventListener("click", () => update({ glass: key }));
  element("glass-options").append(item);
}
for (const [key, base] of Object.entries(bases)) {
  const item = button("base", key, base.name, "part-button");
  const icon = document.createElement("span");
  icon.className = "base-preview";
  icon.setAttribute("aria-hidden", "true");
  applyColors(icon, null, base);
  item.append(icon, base.name);
  item.addEventListener("click", () => update({ base: key }));
  element("base-options").append(item);
}
for (const [key, palette] of Object.entries(palettes)) {
  const item = button("palette", key, palette.name, "palette-button");
  item.title = palette.name;
  const swatch = document.createElement("span");
  swatch.className = "swatch";
  applyColors(swatch, palette);
  item.append(swatch);
  item.addEventListener("click", () => update({ palette: key }));
  element("palette-options").append(item);
}
for (const [key, label] of Object.entries(fluids)) {
  element("fluid").add(new Option(label, key));
}
for (const [name, settings] of Object.entries(presets)) {
  const item = button("preset", name, name, "preset");
  const preview = document.createElement("span");
  preview.className = "preset-art";
  preview.setAttribute("aria-hidden", "true");
  preview.append(partIcon(settings[0]));
  applyColors(preview, palettes[settings[2]], bases[settings[1]]);
  item.append(preview, name);
  item.addEventListener("click", () => update(stateFor(settings)));
  element("preset-options").append(item);
}

function currentPreset() {
  return Object.keys(presets).find((name) => fields.every((key, index) => state[key] === presets[name][index]));
}

function renderControls() {
  const preset = currentPreset();
  element("lamp-name").textContent = preset ?? "Custom blend";
  for (const { item, group, value } of buttons) {
    item.setAttribute("aria-pressed", String((group === "preset" ? preset : state[group]) === value));
  }
  element("fluid").value = state.fluid;
  element("palette-name").textContent = palettes[state.palette].name;
  for (const key of ["speed", "density"]) {
    element(key).value = state[key];
    element(key + "-value").value = state[key] + "%";
  }
  lamp.configure({ ...state, palette: palettes[state.palette], base: bases[state.base], baseKind: state.base });
}

function update(patch) {
  state = normalize({ ...state, ...patch });
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    // The preview still works when browser storage is blocked.
  }
  if (location.hash) {
    try {
      history.replaceState(null, "", location.pathname + location.search);
    } catch {
      // Some local-file browser modes disallow history updates.
    }
  }
  renderControls();
}

function announce(text) {
  element("feedback").textContent = text;
}

function setPaused(value) {
  paused = value;
  stage.dataset.paused = String(paused);
  element("pause").setAttribute("aria-pressed", String(paused));
  element("pause-label").textContent = paused ? "Resume" : "Pause";
  element("motion-status").textContent = paused ? "Preview paused" : "Live preview";
  lamp.setPaused(paused);
}

let fullscreenFallback = false;
function syncFullscreen() {
  const focused = document.fullscreenElement === stage || fullscreenFallback;
  stage.classList.toggle("focused", fullscreenFallback);
  document.body.classList.toggle("focused", fullscreenFallback);
  element("focus-mode").setAttribute("aria-pressed", String(focused));
  element("focus-label").textContent = focused ? "Exit fullscreen" : "Fullscreen";
}

async function toggleFullscreen() {
  if (document.fullscreenElement === stage) {
    await document.exitFullscreen();
  } else if (fullscreenFallback) {
    fullscreenFallback = false;
    syncFullscreen();
  } else {
    try {
      await stage.requestFullscreen();
    } catch {
      fullscreenFallback = true;
      syncFullscreen();
    }
  }
  element("focus-mode").focus({ preventScroll: true });
}

element("fluid").addEventListener("change", (event) => update({ fluid: event.target.value }));
for (const key of ["speed", "density"]) {
  element(key).addEventListener("input", (event) => update({ [key]: event.target.value }));
}
element("pause").addEventListener("click", () => setPaused(!paused));
motion.addEventListener("change", (event) => setPaused(event.matches));
element("stir").addEventListener("click", () => lamp.stir(0, 190, 1.5));
element("focus-mode").addEventListener("click", toggleFullscreen);
document.addEventListener("fullscreenchange", syncFullscreen);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && fullscreenFallback) toggleFullscreen();
});
element("reset").addEventListener("click", () => {
  update(defaultState);
  announce("Afterglow restored");
});
element("shuffle").addEventListener("click", () => {
  const shuffled = {};
  for (const [key, options] of Object.entries(groups)) {
    const choices = Object.keys(options).filter((value) => value !== state[key]);
    shuffled[key] = choices[Math.floor(Math.random() * choices.length)];
  }
  update({ ...shuffled, speed: 65 + 5 * Math.floor(Math.random() * 16), density: 45 + 5 * Math.floor(Math.random() * 11) });
  lamp.stir(0, 215, 1.5);
  announce("A new blend is ready");
});

let feedbackTimeout;
function shareLabel(message) {
  const share = element("share");
  share.firstChild.textContent = message + " ";
  announce(message);
  clearTimeout(feedbackTimeout);
  feedbackTimeout = setTimeout(() => { share.firstChild.textContent = "Copy design link "; }, 1800);
}
element("share").addEventListener("click", async () => {
  const link = new URL(location.href);
  link.hash = new URLSearchParams(state).toString();
  try {
    await navigator.clipboard.writeText(link.href);
    shareLabel("Link copied");
  } catch {
    window.prompt("Copy your design link", link.href);
  }
});
element("save").addEventListener("click", () => canvas.toBlob((blob) => {
  if (!blob) return;
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "meltform-lamp.png";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  announce("Lamp image saved");
}, "image/png"));
window.addEventListener("hashchange", () => {
  state = loadState();
  renderControls();
});

renderControls();
setPaused(paused);
