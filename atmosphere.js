// The original MELTFORM field, spread around the lamp in studio mode.
// Each seed carries its own orbit, aspect ratio and response to pointer motion.
import { Grid } from "./ascii.js";

const original = [
  [0.73, -0.08, 0.195, 0.26, 0.36, 1.4],
  [0.84, 0.15, 0.2, 0.29, 0.32, 3.8],
  [0.7, 0.34, 0.205, 0.265, 0.34, 6.2],
  [0.87, 0.44, 0.225, 0.29, 0.36, 2.7],
  [0.73, 0.62, 0.215, 0.3, 0.28, 4.9],
  [0.97, 0.75, 0.22, 0.31, 0.31, 0.8],
  [0.55, 0.85, 0.17, 0.25, 0.4, 5.1],
  [0.82, 0.98, 0.22, 0.27, 0.3, 1.9],
  [0.39, 0.53, 0.145, 0.22, 0.4, 3.4],
  [0.94, 1.15, 0.18, 0.3, 0.33, 5.9],
  [0.61, 0.06, 0.13, 0.22, 0.32, 2.1],
];
const studio = [
  [-0.035, 0.76, 0.23, 0.25, 0.36, 1.4],
  [0.13, 0.8, 0.2, 0.29, 0.34, 2.8],
  [0.19, 0.96, 0.27, 0.21, 0.25, 3.6],
  [0.25, 0.7, 0.19, 0.22, 0.3, 5.1],
  [0.31, 0.6, 0.19, 0.21, 0.37, 2.4],
  [0.46, 0.45, 0.21, 0.27, 0.31, 2.2],
  [0.53, 0.38, 0.23, 0.23, 0.33, 5.6],
  [0.62, 0.21, 0.23, 0.32, 0.37, 1.7],
  [0.64, 0.03, 0.22, 0.26, 0.3, 3.9],
  [0.78, -0.05, 0.29, 0.23, 0.32, 1.1],
  [0.97, 0.54, 0.22, 0.31, 0.35, 4.1],
  [0.87, 0.74, 0.23, 0.25, 0.32, 2.3],
  [0.95, 0.76, 0.2, 0.23, 0.36, 1.6],
  [0.05, 0.05, 0.14, 0.19, 0.31, 5.5],
];
const glyphs = "..:;+*xX#%@";
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

function colorTable(palette) {
  const stops = [palette.glass, palette.medium, palette.wax, palette.hot, "#fff8db"].map((hex) =>
    [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)),
  );
  return Array.from({ length: 48 }, (_, i) => {
    const n = (i / 47) * 4;
    const j = Math.min(3, Math.floor(n));
    const channels = stops[j].map((c, k) => Math.round(c + (stops[j + 1][k] - c) * (n - j)));
    return "rgb(" + channels.join(",") + ")";
  });
}

export class Atmosphere {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d", { alpha: false });
    this.waves = [];
    this.time = 0;
    this.setMode(false);
    this.resize();
  }

  setMode(solo) {
    this.solo = solo;
    this.blobs = (solo ? original : studio).map(([ax, ay, rx, ry, speed, phase]) => ({
      ax,
      ay,
      rx,
      ry,
      speed,
      phase,
      dx: 0,
      dy: 0,
      vx: 0,
      vy: 0,
    }));
    this.waves = [];
  }

  resize() {
    const { canvas, ctx } = this;
    this.width = canvas.clientWidth;
    this.height = canvas.clientHeight;
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(this.width * dpr);
    canvas.height = Math.round(this.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const mobile = this.width < 720;
    this.unit = Math.min(this.width, this.height * 1.17);
    this.cw = mobile ? 8.3 : 10.2;
    this.ch = mobile ? 13.5 : 16.1;
    ctx.font = "650 " + (mobile ? 12 : 14) + "px JetBrains, monospace";
    ctx.textBaseline = "middle";
  }

  disturb(x, y, force, dx = 0, dy = 0) {
    this.waves.push({ x, y, force, start: this.time });
    if (this.waves.length > 7) this.waves.shift();
    for (const blob of this.blobs) {
      const distance = Math.hypot(blob.x - x, blob.y - y);
      const f = Math.max(0, 1 - distance / (this.unit * 0.51)) * force;
      if (f > 0) {
        blob.vx += (dx * 7 + (blob.x - x) * 0.46) * f;
        blob.vy += (dy * 7 + (blob.y - y) * 0.46) * f;
      }
    }
  }

  paint(dt, palette) {
    if (this.palette !== palette) {
      this.palette = palette;
      this.colors = colorTable(palette);
    }
    const { ctx, width: w, height: h, unit: s, solo, blobs } = this;
    this.time += dt;
    const t = this.time;
    const mobile = w < 720;
    const factor = mobile ? 1.42 : 1.07;
    ctx.fillStyle = "#090811";
    ctx.fillRect(0, 0, w, h);

    for (const b of blobs) {
      const { phase: p, speed } = b;
      const drag = Math.exp(-dt * 3.1);
      b.vx = (b.vx - b.dx * 4 * dt) * drag;
      b.vy = (b.vy - b.dy * 4 * dt) * drag;
      b.dx = clamp(b.dx + b.vx * dt, -s * 0.31, s * 0.31);
      b.dy = clamp(b.dy + b.vy * dt, -s * 0.31, s * 0.31);
      b.x = (b.ax + Math.sin(t * speed + p) * 0.065 + Math.sin(t * 0.19 + p * 1.8) * 0.042) * w + b.dx;
      b.y = (b.ay + Math.sin(t * speed * 0.72 + p * 1.6) * 0.085 + Math.cos(t * 0.22 + p) * 0.048) * h + b.dy;
      const rx = b.rx * s * factor * (1 + Math.sin(t * 0.34 + p) * 0.11);
      const ry = b.ry * s * (mobile ? 1.72 : 1.08) * (1 + Math.cos(t * 0.31 + p * 1.3) * 0.11);
      b.ix = 1 / rx;
      b.iy = 1 / ry;
    }
    this.waves = this.waves.filter((wave) => t - wave.start < 2.2);
    for (const wave of this.waves) {
      const age = t - wave.start;
      wave.radius = s * (0.09 + age * 0.11);
      wave.power = wave.force * Math.exp(-age * 1.8);
    }
    if (solo) this.grid = new Grid(Math.ceil(w / this.cw), Math.ceil(h / this.ch));
    for (let row = 0; row * this.ch < h; row++) {
      const y = (row + 0.5) * this.ch;
      const warp = Math.sin(y * 0.017 - t * 0.31) * s * 0.017;
      for (let col = 0; col * this.cw < w; col++) {
        const x = (col + 0.5) * this.cw;
        const xx = x + Math.sin(y * 0.009 + t * 0.45 + Math.sin(x * 0.003 + t * 0.2)) * s * 0.035 + warp;
        const yy =
          y +
          Math.sin(x * 0.01 - t * 0.28) * s * 0.029 +
          Math.sin(x * 0.003 + y * 0.004 + t * 0.15) * s * 0.013;
        let value = 0;
        for (const b of blobs) {
          const dx = (xx - b.x) * b.ix,
            dy = (yy - b.y) * b.iy;
          const d = dx * dx + dy * dy;
          if (d < 7) value += Math.exp(-d * 0.91);
        }
        for (const wave of this.waves) {
          const dx = (x - wave.x) / wave.radius,
            dy = (y - wave.y) / wave.radius;
          value += wave.power * Math.exp(-(dx * dx + dy * dy) * 1.41);
        }
        if (value < 0.58) continue;
        const strength = clamp((value - 0.58) / (solo ? 1.96 : 2.39), 0, 1);
        const variation = Math.sin(col * 1.74 + row * 2.39 + t * 0.8) * 0.48;
        const symbol = glyphs[clamp(Math.floor(strength * 11 + variation), 0, 10)];
        const wave =
          Math.sin(x * 0.0054 - y * 0.0042 + t * 0.23) * 0.092 + Math.sin(y * 0.007 - t * 0.26) * 0.08;
        const color = clamp(
          0.04 + strength * 0.69 + wave + Math.sin(x * 0.004 + y * 0.006 + t * 0.19) * 0.126,
          0,
          1,
        );
        const left = clamp(x / (0.51 * w), 0.1, 1);
        const center = Math.exp(-(((x / w - 0.5) * 5.4) ** 2));
        // Keep the densest lettering away from the navigation, title and presets.
        const frame = clamp(Math.min(y / h, (h - y) / h) * 5.5, 0, 1);
        const title = mobile ? 0 : Math.exp(-(((x / w - 0.14) * 4.75) ** 2 + ((y / h - 0.45) * 4.75) ** 2));
        const fade = solo
          ? 0.98 * left * frame
          : (mobile ? 0.3 : 0.41) * (1 - 0.95 * center) * (0.16 + 0.84 * frame * frame) * (1 - 0.92 * title);
        const ink = this.colors[Math.floor(color * 47)];
        if (solo) this.grid.set(col, row, symbol, ink);
        ctx.globalAlpha = (0.25 + 0.75 * strength) * fade;
        ctx.fillStyle = ink;
        ctx.fillText(symbol, x - this.cw * 0.45, y);
      }
    }
    ctx.globalAlpha = 1;
  }
}
