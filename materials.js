import { Grid, ramp } from "./ascii.js";
import { flow } from "./fluid.js";

// Each profile is a series of (height, radius) samples in lamp coordinates.
// The same profile shapes the silhouette, the liquid, and the reflected light.
const profiles = {
  rocket: [
    [42, 45],
    [379, 119],
    [398, 121],
    [415, 117],
    [462, 91],
  ],
  capsule: [
    [38, 46],
    [54, 74],
    [83, 95],
    [122, 101],
    [387, 101],
    [430, 95],
    [462, 75],
  ],
  prism: [
    [43, 35],
    [105, 102],
    [332, 131],
    [416, 103],
    [462, 75],
  ],
  orb: [
    [82, 32],
    [95, 77],
    [140, 138],
    [207, 178],
    [270, 188],
    [330, 180],
    [397, 147],
    [438, 106],
    [462, 68],
  ],
  hourglass: [
    [40, 116],
    [77, 113],
    [134, 91],
    [204, 52],
    [250, 41],
    [301, 54],
    [390, 109],
    [425, 118],
    [462, 114],
  ],
  saucer: [
    [86, 41],
    [101, 71],
    [158, 97],
    [269, 152],
    [324, 202],
    [350, 207],
    [383, 181],
    [426, 121],
    [462, 74],
  ],
};

function radiusAt(points, y, angular) {
  if (y <= points[0][0]) return points[0][1];
  if (y >= points.at(-1)[0]) return points.at(-1)[1];
  const i = points.findIndex(([h]) => h > y) - 1;
  const [start, a] = points[i];
  const [end, b] = points[i + 1];
  const t = (y - start) / (end - start);
  if (angular) return a + (b - a) * t;
  const tangent = (index) => {
    const [leftY, left] = points[Math.max(index - 1, 0)];
    const [rightY, right] = points[Math.min(index + 1, points.length - 1)];
    const r = points[index][1];
    if ((r - left) * (right - r) <= 0 && index > 0 && index < points.length - 1) return 0;
    return (right - left) / (rightY - leftY);
  };
  return (
    a +
    (b - a) * t * t * (3 - 2 * t) +
    (end - start) * t * (1 - t) * ((1 - t) * tangent(i) - t * tangent(i + 1))
  );
}

function createMold(name, points) {
  const top = points[0][0];
  const width = Math.max(...points.map((p) => p[1]));
  const radii = Float32Array.from({ length: 470 }, (_, y) => radiusAt(points, y, name === "prism"));
  const side = (y) => radii[Math.max(0, Math.min(469, Math.round(y)))];
  return { top, side, width, neck: side(top), foot: side(456) };
}

export const molds = Object.fromEntries(
  Object.entries(profiles).map(([name, points]) => [name, createMold(name, points)]),
);

const finishes = {
  enamel: ["#412136", "#be8193", "#fff1ce", ":=+x%@@@"],
  copper: ["#803236", "#f28b48", "#ffedb4", ":+*xX#%@"],
  chrome: ["#3d4868", "#88bed8", "#ffffff", "-=/X#%@"],
  ceramic: ["#a18796", "#edc7ad", "#fffdfb", "oxO0#%@"],
  ufo: ["#483074", "#ad85ed", "#fbf1ff", "=+*%##@"],
  ion: ["#234356", "#5fa6ac", "#dbfff7", "-+x%#@"],
};

const inksCache = new WeakMap();
function inksFor(p, base) {
  if (!inksCache.has(p)) inksCache.set(p, {});
  const cache = inksCache.get(p);
  if (!cache[base]) {
    const [dark, mid, light] = finishes[base];
    cache[base] = {
      metal: ramp(dark, mid, light),
      fire: ramp(p.dark, p.medium, p.wax, p.hot, "#fff9df"),
      glass: ramp(p.dark, p.glass, "#ffd4ea", "#fffafa"),
    };
  }
  return cache[base];
}

function hardwareRadius(kind, t, r) {
  switch (kind) {
    case "ufo":
      return t < 0.48
        ? r + (174 - r) * Math.sin(t * 3.25)
        : t < 0.79
          ? 174 - 315 * (t - 0.48)
          : t < 0.93
            ? 78
            : 98;
    case "ion":
      return t < 0.23 ? r + 6 : t > 0.85 ? r + 14 : r + 4 + 7 * Math.cos(t * 44);
    case "chrome":
      return t < 0.2 ? r + 7 : t < 0.64 ? r - 20 : r - 20 + Math.min(1, (t - 0.64) * 4) * 59;
    case "ceramic":
      return r + 7 + 22 * Math.sin(Math.PI * t);
    case "copper":
      return r + 6 - 16 * Math.sin(t * 3.8) + (t > 0.8 ? 7 : 0);
    default:
      return r + 7 + 12 * t - 29 * Math.sin(Math.PI * t);
  }
}

// Specular bands on the metal, fine rings and a small power indicator.
function hardware(grid, row, mid, radius, t, cap, kind, inks, mini) {
  const texture = finishes[kind][3];
  const bottom = t >= 1,
    top = t <= 0;
  const ring =
    !cap &&
    ((kind === "ion" && t > 0.21 && t < 0.85 && Math.round(t * 14) % 2 === 0) ||
      (kind === "ufo" && Math.abs(t - 0.48) < 0.057) ||
      (kind === "copper" && t < 0.28 && row % 2 === 0));
  for (let k = -radius; k <= radius; k++) {
    const u = k / radius;
    const highlight = Math.exp(-((u + 0.48) ** 2) * 27) + 0.63 * Math.exp(-((u - 0.78) ** 2) * 73);
    const light = 0.2 + 0.72 * highlight + 0.09 * Math.cos(u * 8 + t * 0.82);
    let color = inks.metal(light);
    let char = texture[Math.round(Math.min(1, light) * (texture.length - 1))];
    if (Math.abs(k) === radius) {
      char = k < 0 ? "(" : ")";
      color = inks.metal(0.86);
    } else if (top || bottom || ring) {
      char = ring ? "=" : top ? "_" : "=";
      color = inks.fire((cap === bottom || ring ? 0.59 : 0.36) + 0.33 * highlight);
      if (kind === "ufo" && ring && k % 4 === 0) {
        char = "*";
        color = inks.fire(1);
      }
    } else if (kind === "ceramic" && !cap && Math.abs(t - 0.54) < 0.04) {
      char = "~";
      color = inks.metal(0.45);
    }
    grid.set(mid + k, row, char, color);
  }
  if (!cap && Math.abs(t - 0.58) < 0.033 && ["enamel", "copper", "chrome"].includes(kind)) {
    grid.set(mid, row, "@", inks.fire(1));
    if (!mini) {
      grid.set(mid - 1, row, "(", inks.fire(0.54));
      grid.set(mid + 1, row, ")", inks.fire(0.54));
    }
  }
}

// Each row follows the profile of the vessel. Slashes trace steep edges,
// punctuation draws the meniscus, and the interior contains the live flow.
function vessel(grid, row, mid, y, dx, dy, mold, sample, inks, mini) {
  const radius = mold.side(y);
  const r = Math.round(radius / dx);
  const slope = (mold.side(y + dy * 0.5) - mold.side(y - dy * 0.5)) / dy;
  for (let k = -r; k <= r; k++) {
    const edge = r - Math.abs(k);
    const x = k * dx;
    const light = 0.57 + 0.26 * Math.cos(y * 0.025 + k * 0.01) + 0.14 * Math.cos(y * 0.061);
    if (edge === 0) {
      const char = Math.abs(slope) < 0.12 ? "|" : slope * k > 0 ? "\\" : "/";
      grid.set(mid + k, row, char, inks.glass(k < 0 ? 0.98 : 0.78));
    } else if (edge === 1 && r >= 5) {
      grid.set(
        mid + k,
        row,
        Math.abs(slope) > 0.12 ? (slope * k > 0 ? "\\" : "/") : ":",
        inks.glass(0.42 + 0.35 * light),
      );
    } else if (!mini && edge === 3 && k < 0 && light > 0.44) {
      grid.set(mid + k, row, light > 0.75 ? "!" : ":", inks.glass(light));
    } else if (Math.abs(y - mold.top - 13) < dy * 0.5) {
      grid.set(mid + k, row, "~", inks.fire(0.34));
    } else {
      const [char, tint] = sample(x, y, mid + k, row);
      grid.set(mid + k, row, char, tint);
    }
  }
}

export function typeset(config, time, ripples, rows, group = "lamp") {
  const mini = group !== "lamp";
  const base = group === "base",
    fluid = group === "fluid";
  const mold = molds[fluid ? "capsule" : config.glass];
  const inks = inksFor(config.palette, config.base);
  const sample = flow(mold, config, time, ripples, inks);
  const height = base ? 184 : fluid ? 126 : 646;
  const dy = height / rows,
    dx = dy * 0.57;
  const mid = Math.ceil((base ? 183 : fluid ? 70 : 230) / dx);
  const grid = new Grid(2 * mid + 1, rows);
  const start = base ? 432 : fluid ? 219 : -23;
  const capStart = Math.round((mold.top - (mold.top > 60 ? 27 : 43) - start) / dy);
  const capEnd = Math.round((mold.top - start) / dy);
  const neck = Math.round((451 - start) / dy);
  const foot = Math.round((591 - start) / dy);
  for (let j = 0; j < rows; j++) {
    if (j < capStart) continue;
    const y = start + j * dy;
    if (fluid) {
      for (let i = 0; i < grid.cols; i++) {
        const [char, color] = sample((i - mid) * dx, y, i, j);
        grid.set(i, j, char, color);
      }
    } else if (j <= capEnd) {
      const t = (j - capStart) / Math.max(1, capEnd - capStart);
      const r = Math.round((mold.neck * (0.91 + t * 0.09) + 4) / dx);
      hardware(grid, j, mid, r, t, true, config.base, inks, mini);
    } else if (j < neck) {
      if (!base) vessel(grid, j, mid, y, dx, dy, mold, sample, inks, mini);
    } else if (j <= foot) {
      const t = (j - neck) / (foot - neck);
      const r = Math.round(hardwareRadius(config.base, t, mold.foot) / dx);
      hardware(grid, j, mid, r, t, false, config.base, inks, mini);
    } else if (!mini && j === foot + 1) {
      for (let k = -mid; k <= mid; k++) {
        const a = Math.abs(k * dx);
        grid.set(
          mid + k,
          j,
          a < 100 ? "=" : a < 145 ? "-" : a < 174 ? ":" : ".",
          inks.fire(0.64 - a * 0.0031),
        );
      }
    }
  }
  // A stir releases a short spray of punctuation outside the vessel.
  // Keep it on the same grid as the lamp, including in copied frames.
  if (!mini) {
    for (const wave of ripples) {
      const age = time - wave.start;
      if (age <= 0 || age > 1.6) continue;
      for (let n = 0; n < 8; n++) {
        const angle = n * 2.4 + wave.start;
        const side = n % 2 ? -1 : 1;
        const v = wave.y - age * (74 + 46 * Math.sin(angle)) + age * age * 15;
        const u = side * (mold.side(v) + 19 + age * (25 + 29 * Math.cos(angle)));
        const ink = inks.fire(0.84 - age * 0.45);
        const char = age < 0.38 ? "*" : age < 0.75 ? "+" : age < 1.12 ? "'" : ".";
        grid.set(mid + Math.round(u / dx), Math.round((v - start) / dy), char, ink);
      }
    }
  }
  return grid;
}
