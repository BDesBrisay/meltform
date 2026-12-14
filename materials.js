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
  const bottom = points.at(-1)[0];
  const width = Math.max(...points.map((p) => p[1]));
  const radii = Float32Array.from({ length: 470 }, (_, y) => radiusAt(points, y, name === "prism"));
  const side = (y) => radii[Math.max(0, Math.min(469, Math.round(y)))];
  const path = new Path2D();
  for (let y = top; y <= bottom; y++) path.lineTo(side(y), y);
  for (let y = bottom; y >= top; y--) path.lineTo(-side(y), y);
  path.closePath();
  return { name, path, top, bottom, side, width, neck: side(top), foot: side(456) };
}

export const molds = Object.fromEntries(
  Object.entries(profiles).map(([name, points]) => [name, createMold(name, points)]),
);

export function gradient(ctx, line, stops) {
  const paint = ctx.createLinearGradient(...line);
  stops.forEach(([offset, color]) => paint.addColorStop(offset, color));
  return paint;
}

export function oval(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function glow(ctx, x, y, w, h, color, intensity = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(w, h);
  ctx.globalAlpha *= intensity;
  const light = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  light.addColorStop(0, color);
  light.addColorStop(0.42, color + "76");
  light.addColorStop(1, color + "00");
  ctx.fillStyle = light;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
}

// A curved front edge and two bands of light give each turned part its depth.
const finishes = {
  enamel: ["#070612", "#292331", "#926b7d", "#261928", "#0a0910", "#49384e", "#b3707f"],
  chrome: ["#171725", "#8b91af", "#fdf7fb", "#404257", "#0b0d15", "#777f9c", "#c6d8ed"],
  copper: ["#2c0e0b", "#a84b2b", "#ffcc92", "#77331e", "#341319", "#b06441", "#fda56c"],
  ceramic: ["#665b69", "#b6a5a2", "#fff9e6", "#e3d3c5", "#998e92", "#c2b7ba", "#fbede3"],
  ion: ["#080d13", "#263540", "#618691", "#142230", "#090c15", "#23404a", "#88c2c7"],
  ufo: ["#09081c", "#524b72", "#d7c9fe", "#362b54", "#141328", "#675f89", "#a899ce"],
};

function rim(ctx, y, radius, curve, color, thickness = 1) {
  ctx.beginPath();
  ctx.moveTo(-radius, y);
  ctx.bezierCurveTo(-radius, y + curve * 1.33, radius, y + curve * 1.33, radius, y);
  ctx.strokeStyle = color;
  ctx.lineWidth = thickness;
  ctx.stroke();
}

function turned(ctx, kind, topY, topR, bottomY, bottomR, curve = 0, bulge = 0) {
  const r = Math.max(topR, bottomR) + Math.max(0, bulge * 0.75);
  const colors = finishes[kind];
  const [black, low, shine, mid, dark, second, edge] = colors;
  const topArc = Math.min(6, topR * 0.055);
  const bottomArc = Math.min(9, bottomR * 0.072);
  const metal = gradient(
    ctx,
    [-r, 0, r, 0],
    [
      [0, black],
      [0.025, edge],
      [0.041, low],
      [0.08, black],
      [0.16, low],
      [0.237, shine],
      [0.25, kind === "enamel" ? "#cf9d96" : shine],
      [0.3, kind === "ceramic" ? shine : low],
      [0.45, mid],
      [0.67, dark],
      [0.82, black],
      [0.89, second],
      [0.949, edge],
      [0.965, mid],
      [1, black],
    ],
  );
  const middle = (topY + bottomY) / 2;
  const path = new Path2D();
  path.moveTo(-topR, topY);
  path.bezierCurveTo(-topR, topY + topArc * 1.33, topR, topY + topArc * 1.33, topR, topY);
  path.quadraticCurveTo((topR + bottomR) / 2 + bulge, middle + curve, bottomR, bottomY);
  path.bezierCurveTo(
    bottomR,
    bottomY + bottomArc * 1.33,
    -bottomR,
    bottomY + bottomArc * 1.33,
    -bottomR,
    bottomY,
  );
  path.quadraticCurveTo(-(topR + bottomR) / 2 - bulge, middle + curve, -topR, topY);
  ctx.fillStyle = metal;
  ctx.fill(path);
  ctx.save();
  ctx.clip(path);
  ctx.fillStyle = gradient(
    ctx,
    [0, topY, 0, bottomY + bottomArc],
    [
      [0, "#ffead740"],
      [0.12, "#fff7df0d"],
      [0.49, "#15132516"],
      [0.9, "#08040f50"],
      [1, "#09040fad"],
    ],
  );
  ctx.fillRect(-r - 20, topY, 2 * r + 40, bottomY - topY + bottomArc + 1);
  if (kind !== "ceramic") {
    ctx.fillStyle = "#fff6e80a";
    for (let y = topY; y < bottomY + 10; y += 1.45) ctx.fillRect(-r - 20, y, r * 2 + 40, 0.45);
  }
  ctx.restore();
  rim(ctx, topY, topR, topArc, "#fff1de61", 1.3);
  rim(ctx, bottomY, bottomR, bottomArc, "#04040ac9", 1.3);
}

function luminousRing(ctx, y, r, color, thickness = 2) {
  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = 9;
  rim(ctx, y, r, r * 0.069, color, thickness);
  ctx.shadowBlur = 0;
  rim(ctx, y + 0.4, r, r * 0.069, "#fffaddbf", 0.7);
  ctx.restore();
}

export function drawBase(ctx, mold, config) {
  const { base: kind, palette: p } = config;
  const r = mold.foot;
  const foot = Math.max(r + 11, 100);
  const light = kind === "ion" ? p.hot : p.medium;
  const turn = (...args) => turned(ctx, kind, ...args);
  oval(ctx, 0, 455, r + 3, 8, "#160d1b");
  if (kind === "ufo") {
    turn(554, 76, 580, 93);
    turn(576, 94, 588, 94);
    turn(510, 167, 557, 78, 7, 20);
    turn(500, 166, 516, 168, 0, 6);
    turn(452, r + 3, 502, 167, 4, 18);
    luminousRing(ctx, 505, 167, p.medium, 2);
    for (let i = -7; i <= 7; i++) {
      const theta = i * 0.193;
      const x = Math.sin(theta) * 157;
      const y = 521 + 9 * Math.cos(theta);
      glow(ctx, x, y, 11, 8, p.medium, 0.85);
      oval(ctx, x, y, 5 * Math.cos(theta), 1.8, p.hot);
    }
  } else if (kind === "ion") {
    turn(450, r + 3, 481, r + 10);
    turn(478, r + 10, 504, foot - 15);
    turn(501, foot - 15, 571, foot - 15);
    for (let n = 0; n < 4; n++) {
      const y = 505 + 15 * n;
      turn(y, foot - 7, y + 8, foot - 6);
      luminousRing(ctx, y + 8, foot - 9, p.medium, 2.6);
    }
    turn(561, foot - 8, 578, foot + 9);
    turn(577, foot + 9, 588, foot + 9);
    luminousRing(ctx, 582, foot + 9, p.hot, 1.4);
  } else if (kind === "ceramic") {
    turn(450, r + 2, 472, r + 8, 0, 8);
    turn(470, r + 7, 529, foot + 9, 0, 17);
    turn(527, foot + 9, 582, foot - 10, 3, 11);
    turn(581, foot - 10, 589, foot - 13);
    for (let n = 0; n < 3; n++) rim(ctx, 518 + n * 6, foot + 9, 7, "#49353240", 1);
    rim(ctx, 529, foot + 9, 7, "#fffbea6c", 1.6);
  } else if (kind === "chrome") {
    turn(450, r + 4, 479, r + 5);
    turn(480, r + 5, 498, r - 19);
    turn(496, r - 19, 553, r - 19);
    turn(548, r - 18, 571, foot + 10, 7, -12);
    turn(569, foot + 10, 589, foot + 10, 0, 4);
    rim(ctx, 578, foot + 10, 8, "#110d1fbe", 2);
    luminousRing(ctx, 482, r + 3, p.hot, 1.3);
  } else if (kind === "copper") {
    turn(451, r + 3, 483, r + 8);
    turn(480, r + 8, 562, foot + 7, 0, -42);
    turn(558, foot + 7, 574, foot + 11);
    turn(573, foot + 11, 588, foot + 8);
    for (let i = 0; i < 4; i++) {
      turn(461 + i * 6, r + 6 + i * 0.6, 465 + i * 6, r + 7 + i * 0.6);
      rim(ctx, 463 + i * 6, r + 6 + i * 0.6, 6, "#612618af", 1);
    }
    luminousRing(ctx, 567, foot + 8, p.medium, 1.4);
  } else {
    turn(451, r + 4, 469, r + 2);
    turn(467, r + 2, 574, foot + 9, 7, -57);
    turn(572, foot + 9, 584, foot + 9, 0, 3);
    turn(583, foot + 9, 589, foot + 6);
    rim(ctx, 571, foot + 8, 7, "#ffe0c570", 1.4);
    luminousRing(ctx, 581, foot + 9, p.medium, 2.2);
  }
  // A small inset pilot lamp and its bezel.
  if (kind === "enamel" || kind === "chrome" || kind === "copper") {
    const y = kind === "chrome" ? 530 : 534;
    oval(ctx, 0, y, 8, 8, "#e5c4b490");
    oval(ctx, 0, y, 7, 7, "#090712");
    glow(ctx, 0, y, 14, 14, p.medium, 0.7);
    oval(ctx, 0, y, 3.75, 3.75, p.medium);
    oval(ctx, -0.6, y - 0.6, 2.45, 2.45, p.hot);
  }
  luminousRing(ctx, 454, r + 2, light, 2);
  glow(ctx, 0, 455, r * 1.7, 31, p.medium, 0.4);
  rim(ctx, 461, r + 3, 6, "#fff6d866", 0.9);
}

function drawCap(ctx, mold, config) {
  const { base: kind, palette } = config;
  const r = mold.neck + 3,
    y = mold.top + 1;
  const short = mold.name === "orb" || mold.name === "saucer";
  const top = short ? y - 24 : y - 43;
  const topR = mold.name === "rocket" ? r - 9 : r * 0.92;
  oval(ctx, 0, top, topR, 4.5, finishes[kind][1]);
  oval(ctx, 0, top, topR * 0.97, 3.8, finishes[kind][3]);
  turned(ctx, kind, top, topR, y - 3, r, 0, kind === "ceramic" ? 7 : 0);
  turned(ctx, kind, y - 3, r, y + 3, r);
  rim(ctx, y - 4, r, r * 0.055, "#0c0819af", 1.5);
  luminousRing(ctx, y + 3, r - 0.5, palette.medium, 1);
  if (kind === "ion" || kind === "ufo") luminousRing(ctx, top + 6, topR, palette.hot, 1.5);
  if (kind === "copper") rim(ctx, top + 6, topR + 1, r * 0.055, "#5a2119a0", 1.5);
}

function ribbon(ctx, mold, a, b, start, end, color, skew = 0) {
  const { side, top, bottom } = mold;
  const y1 = top + (bottom - top) * start,
    y2 = top + (bottom - top) * end;
  const x = (at, y) => side(y) * (at + (skew * (y - y1)) / (y2 - y1));
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let y = y1; y < y2; y += 2) ctx.lineTo(x(a, y), y);
  for (let y = y2; y >= y1; y -= 2) ctx.lineTo(x(b, y), y);
  ctx.closePath();
  ctx.fill();
}

export function drawGlass(ctx, mold, config, drawFluid) {
  const { palette: p } = config;
  const { top, foot, neck, path, width } = mold;
  ctx.save();
  ctx.clip(path);
  ctx.fillStyle = gradient(
    ctx,
    [0, top, 0, 461],
    [
      [0, "#0a0417"],
      [0.27, p.liquid],
      [0.68, p.liquid],
      [0.99, p.dark],
    ],
  );
  ctx.fillRect(-width - 2, 0, width * 2 + 4, 470);
  glow(ctx, 0, 247, width * 1.7, 248, p.dark, 0.74);
  glow(ctx, 0, 447, foot * 1.65, 221, p.medium, 0.65);
  glow(ctx, 0, 461, foot * 1.2, 50, p.hot, 0.92);
  drawFluid();
  const upper = top + 19;
  const lip = mold.side(upper);
  oval(ctx, 0, upper, lip, 4, p.glass + "60");
  rim(ctx, upper, lip, 4, p.hot + "73", 1);
  ctx.fillStyle = gradient(
    ctx,
    [0, top, 0, upper + 6],
    [
      [0, "#070514f9"],
      [0.67, "#0e041b7e"],
      [1, "#0c071a00"],
    ],
  );
  ctx.fillRect(-width, top, 2 * width, 25);
  // Rim refraction follows the actual silhouette, including the hourglass waist.
  for (const sign of [-1, 1]) {
    ribbon(ctx, mold, 0.85 * sign, sign, 0, 1, "#12041b5c");
    ribbon(ctx, mold, 0.91 * sign, 0.98 * sign, 0, 1, p.glass + "5c");
    ribbon(ctx, mold, 0.98 * sign, sign, 0, 1, "#fff8fa89");
    ribbon(ctx, mold, 0.952 * sign, 0.965 * sign, 0.03, 0.97, p.hot + "7c");
    ribbon(ctx, mold, 0.82 * sign, 0.86 * sign, 0.01, 0.99, p.medium + "35");
  }
  const reflection = gradient(
    ctx,
    [0, top, 0, 460],
    [
      [0, "#fff8fb00"],
      [0.105, "#fff7f4b3"],
      [0.145, "#fff2ea8c"],
      [0.35, "#fff7f529"],
      [0.63, "#ffffff07"],
      [0.84, "#ffeeee38"],
      [1, "#ffffff00"],
    ],
  );
  ribbon(ctx, mold, -0.81, -0.695, 0.06, 0.97, reflection, -0.04);
  ribbon(ctx, mold, -0.68, -0.659, 0.076, 0.57, reflection, -0.03);
  ribbon(ctx, mold, -0.59, -0.52, 0.07, 0.8, "#ffe9fb12", -0.04);
  ribbon(ctx, mold, 0.66, 0.697, 0.07, 0.96, reflection, 0.023);
  const streak = gradient(
    ctx,
    [0, top, 0, 440],
    [
      [0, "#fffbfb00"],
      [0.12, "#fff9f590"],
      [0.45, "#ffe9eb1a"],
      [0.89, "#ffffff64"],
      [1, "#fff7fb00"],
    ],
  );
  ribbon(ctx, mold, -0.788, -0.754, 0.11, 0.96, streak, -0.03);
  ribbon(ctx, mold, -0.897, -0.886, 0.04, 0.93, streak, 0.015);
  ribbon(ctx, mold, 0.887, 0.905, 0.1, 0.95, streak, -0.024);
  ribbon(ctx, mold, 0.72, 0.82, 0.11, 0.9, "#fff5ff10", 0.025);
  ribbon(ctx, mold, 0.83, 0.87, 0.17, 0.94, p.hot + "37");
  if (mold.name === "prism") {
    for (const [a, b, color] of [
      [-0.6, -0.225, "#fff1f118"],
      [-0.225, -0.21, "#fff6eb6b"],
      [0.35, 0.36, "#fffed991"],
      [0.36, 0.85, "#15082242"],
    ]) {
      ribbon(ctx, mold, a, b, 0, 1, color, -0.08);
    }
  }
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#ffebffc7";
  ctx.stroke(path);
  ctx.restore();
  drawCap(ctx, mold, config);
  drawBase(ctx, mold, config);
}
