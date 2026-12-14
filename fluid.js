import { glow, oval, gradient } from "./materials.js";

const clamp = (n, low, high) => Math.min(high, Math.max(low, n));
const glyphs = ".:;=+*X#%@";
const rgb = (hex) => [1, 3, 5].map((offset) => parseInt(hex.slice(offset, offset + 2), 16));

// Rising wax narrows as it cools. Heavy drops return along the opposite wall.
// Offsets keep the two currents out of sync as they stretch, join and detach.
const drift = [
  [0.185, -0.37, 41, 46, 1],
  [0.408, 0.43, 35, 40, 1],
  [0.76, -0.41, 40, 51, 1],
  [0.275, 0.48, 22, 26, -1],
  [0.638, -0.54, 22, 27, -1],
  [0.91, 0.29, 21, 23, -1],
  [0.56, -0.45, 15, 17, 1],
  [0.22, 0.54, 14, 13, 1],
];

function drops(mold, time, config, ripples) {
  const { density, fluid } = config;
  const { top, side } = mold;
  const height = 456 - top;
  const spores = fluid === "spores";
  const swell = 0.64 + density * 0.0056;
  const size = Math.sqrt(mold.width / 115) * (spores ? 0.6 : 1);
  const offset = time * 0.55;
  const blobs = [];
  for (const [i, [phase, lane, rx, ry, direction]] of drift.entries()) {
    const angle = offset * (0.36 + i * 0.009) * direction + phase * Math.PI * 2;
    const progress = (1 + Math.cos(angle)) * 0.5;
    const y = top + height * (0.074 + 0.927 * progress);
    const radius = side(y);
    const width = Math.min(rx * size * swell, radius * 0.77);
    const x = (lane + 0.29 * Math.sin(i * 4.1 + time * 0.37)) * (radius - width * 0.53);
    const stretch = 1 + 0.19 * Math.cos(angle * 3 + i) + 0.1 * Math.sin(offset + i);
    blobs.push({ x, y, rx: width / Math.sqrt(stretch), ry: ry * size * swell * stretch });
  }
  // Small travelling satellites give the fluid a sense of scale.
  const count = (spores ? 22 : 5) + Math.floor(density / 14);
  for (let i = 0; i < count; i++) {
    const phase = (i * 0.618 + time * (0.031 + (i % 5) * 0.004)) % 1;
    const y = 460 - height * phase;
    const x = side(y) * (0.53 * Math.cos(i * 1.74) + 0.19 * Math.sin(time * 0.6 + i));
    let r = (spores ? 5 : 2.3) + ((i * 37) % 11) * 0.78;
    if (!spores) {
      // Fade satellites into larger drops without dimpling their surface.
      for (let j = 0; j < drift.length; j++) {
        const b = blobs[j];
        const distance = Math.hypot((b.x - x) / b.rx, (b.y - y) / b.ry);
        r *= clamp((distance - 0.93) * 3, 0, 1);
      }
      if (r < 0.3) continue;
    }
    blobs.push({ x, y, rx: r, ry: r * (1 + 0.12 * Math.sin(time + i)) });
  }
  const floor = 463 + 4 * Math.cos(offset);
  blobs.push({ x: 0, y: floor, rx: mold.foot * 1.57, ry: 24 + density * 0.19 });
  blobs.push({ x: -mold.foot * 0.27, y: 443 + 16 * Math.sin(offset), rx: 56 * size, ry: 38 * size });
  for (const wave of ripples) {
    const age = time - wave.start;
    if (age >= 3.2) continue;
    const strength = wave.force * Math.exp(-age * 1.2);
    for (const blob of blobs) {
      const dx = blob.x - wave.x,
        dy = blob.y - wave.y;
      const f = Math.max(0, 1 - Math.hypot(dx, dy) / 136) * strength;
      blob.x += dx * f * 0.59;
      blob.y += (dy * 0.57 - 13) * f;
    }
    const radius = 32 * wave.force * Math.exp(-age * 0.67);
    blobs.push({ x: wave.x, y: wave.y - 28 * age, rx: radius, ry: radius * 1.15 });
  }
  return blobs;
}

// Compact kernels let the surface blend smoothly without evaluating every
// particle at every pixel. Central differences of this field give its normal.
function addDrop(field, stride, height, x, y, rx, ry) {
  const left = Math.max(0, Math.floor(x - rx)),
    right = Math.min(stride - 1, Math.ceil(x + rx));
  const top = Math.max(0, Math.floor(y - ry)),
    bottom = Math.min(height - 1, Math.ceil(y + ry));
  const sx = 1 / (rx * rx),
    sy = 1 / (ry * ry);
  for (let row = top; row <= bottom; row++) {
    const band = 1 - (row - y) * (row - y) * sy;
    let index = row * stride + left;
    for (let col = left; col <= right; col++, index++) {
      const v = band - (col - x) * (col - x) * sx;
      if (v > 0) field[index] += v * v * v;
    }
  }
}

function ramp(colors) {
  const stops = colors.map(rgb);
  return Array.from({ length: 256 }, (_, i) => {
    const f = (i * (stops.length - 1)) / 255;
    const start = Math.min(Math.floor(f), stops.length - 2);
    return stops[start].map((v, k) => Math.round(v + (stops[start + 1][k] - v) * (f - start)));
  });
}

export class Fluid {
  constructor() {
    this.layer = document.createElement("canvas");
    this.context = this.layer.getContext("2d");
  }

  prepare(mold, palette, quality) {
    const scale = Math.max(0.22, Math.min(1.75, quality));
    const w = Math.ceil((mold.width + 4) * 2 * scale);
    const h = Math.ceil(468 * scale);
    if (this.layer.width !== w || this.layer.height !== h) {
      this.layer.width = w;
      this.layer.height = h;
      this.image = this.context.createImageData(w, h);
      this.field = new Float32Array(w * h);
      this.scale = scale;
    }
    if (this.palette !== palette) {
      this.palette = palette;
      this.colors = ramp([palette.dark, palette.medium, palette.wax, palette.hot, "#fff8df"]);
    }
  }

  paint(ctx, mold, time, config, ripples, quality) {
    const { palette: p, fluid } = config;
    this.prepare(mold, p, quality);
    const { field, scale, layer } = this;
    const { width: w, height: h } = layer;
    field.fill(0);
    const blobs = drops(mold, time, config, ripples);
    for (const b of blobs) {
      addDrop(field, w, h, w * 0.5 + b.x * scale, b.y * scale, b.rx * scale * 1.76, b.ry * scale * 1.76);
      if (b.rx > 16) glow(ctx, b.x, b.y, b.rx * 2.35, b.ry * 2.08, p.medium, 0.27);
    }
    if (fluid === "ascii") {
      this.letters(ctx, time);
    } else {
      this.shade(mold, fluid, time);
      ctx.drawImage(layer, -w / (2 * scale), 0, w / scale, h / scale);
    }
    if (fluid === "cosmos" || fluid === "spores") {
      this.inclusions(ctx, time, fluid, blobs);
    }
    if (fluid === "plasma") this.arcs(ctx, time, blobs);
    this.bubbles(ctx, mold, time);

    // Concentrate the light of passing drops along the curved glass walls.
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (const b of blobs.slice(0, drift.length)) {
      for (const sign of [-1, 1]) {
        const side = mold.side(b.y) * sign;
        const strength = Math.max(0, 1 - Math.abs(side - b.x) / (b.rx * 2.9));
        if (strength > 0) glow(ctx, side * 0.94, b.y, b.rx * 0.66, b.ry * 1.94, p.wax, 0.56 * strength);
      }
    }
    ctx.restore();
  }

  shade(mold, fluid, time) {
    const { scale, field, colors, image } = this;
    const { width: w, height: h, data } = image;
    data.fill(0);
    const metallic = fluid === "chrome",
      plasma = fluid === "plasma",
      star = fluid === "cosmos",
      spores = fluid === "spores";
    const cutoff = spores ? 0.385 : 0.315;
    for (let j = Math.max(1, Math.floor(mold.top * scale)); j < h - 1; j++) {
      const y = j / scale;
      const radius = Math.ceil((mold.side(y) + 1) * scale);
      const sway = Math.sin(time * 0.93 + y * 0.036) * 2.6 + Math.sin(y * 0.074 - time * 0.34) * 1.35;
      const dx = Math.floor(sway * scale);
      const mix = sway * scale - dx;
      const row = j * w;
      const end = Math.min(w - 2, Math.floor(w * 0.5) + radius);
      const illumination = 0.07 * Math.sin(y * 0.028 + time * 0.51) + 0.23 * (y / 460) ** 5;
      for (let i = Math.max(1, Math.floor(w * 0.5) - radius); i <= end; i++) {
        const index = row + clamp(i + dx, 1, w - 2);
        const v = field[index] + mix * (field[index + 1] - field[index]);
        if (v < cutoff - 0.09) continue;
        const x = (i - w * 0.5) / scale;
        const gx =
          ((1 - mix) * (field[index - 1] - field[index + 1]) + mix * (field[index] - field[index + 2])) *
          scale;
        const gy =
          ((1 - mix) * (field[index - w] - field[index + w]) +
            mix * (field[index - w + 1] - field[index + w + 1])) *
          scale;
        const gradient = Math.sqrt(gx * gx + gy * gy + 0.000001);
        const edge = ((v - cutoff) / gradient) * 2;
        const alpha = clamp(0.5 + edge * scale * 0.78, 0, 1);
        if (alpha === 0) continue;
        const depth = Math.min(1, Math.sqrt(Math.max(0, (v - cutoff) * 1.39)));
        const curvature = Math.sqrt(1 - depth * 0.89);
        const nx = (gx / gradient) * curvature,
          ny = (gy / gradient) * curvature;
        const lighting = -nx * 0.61 - ny * 0.78;
        const border = 1 / (1 + Math.max(0, edge) * 0.57);
        let intensity = 0.19 + 0.29 * depth + illumination + 0.2 * lighting + 0.35 * border;
        let glint = Math.pow(Math.max(0, -nx * 0.56 - ny * 0.74 + depth * 0.49), 19) * 0.77;
        if (metallic) {
          const bands = Math.sin(10.5 * ny + 3.4 * nx + depth * 3 + 0.45 * Math.cos(time * 0.47));
          intensity = 0.3 + 0.39 * bands + 0.11 * depth + 0.15 * lighting + 0.3 * border;
          glint += 0.91 * Math.pow(Math.max(0, 1 - Math.abs(bands - 0.62)), 4);
        } else if (plasma) {
          const arc = Math.sin(0.11 * x + 0.068 * y + time * 1.9 + 1.2 * Math.sin(0.082 * y - time) + 5 * v);
          intensity = 0.19 + 0.41 * depth + 0.16 * arc + 0.34 * border;
          glint += Math.pow(Math.max(0, arc), 18) * 0.94;
        } else if (star) {
          const nebula = Math.sin(0.09 * x + v * 4.1 + Math.cos(y * 0.095 + time) + time * 0.37);
          intensity = 0.14 + 0.43 * depth + 0.15 * nebula + 0.4 * border;
          glint *= 0.24;
        } else if (spores) {
          intensity = 0.17 + 0.41 * depth + 0.45 * border + 0.09 * Math.cos(19 * v + time);
        }
        const color = colors[clamp(Math.round(255 * intensity), 0, 255)];
        const k = (row + i) * 4;
        const spec = clamp(glint + border * 0.13, 0, 1);
        data[k] = color[0] + (255 - color[0]) * spec;
        data[k + 1] = color[1] + (250 - color[1]) * spec;
        data[k + 2] = color[2] + (246 - color[2]) * spec;
        data[k + 3] = alpha * 255;
      }
    }
    this.context.putImageData(image, 0, 0);
  }

  letters(ctx, time) {
    const { field, scale, layer, colors } = this;
    const { width: w, height: h } = layer;
    const size = 9;
    ctx.font = "bold " + size + "px monospace";
    ctx.textAlign = "center";
    for (let y = 0; y < h / scale; y += size) {
      for (let x = -w / (scale * 2); x < w / (scale * 2); x += size * 0.69) {
        const index = Math.floor(y * scale) * w + Math.floor(x * scale + w / 2);
        const v = field[index];
        if (v < 0.16) continue;
        const strength = clamp(v + 0.13 * Math.cos(time * 2 + y * 0.56 + x), 0, 1);
        ctx.fillStyle = "rgb(" + colors[Math.round(strength * 195 + 60)].join(",") + ")";
        ctx.fillText(glyphs[Math.round(strength * (glyphs.length - 1))], x, y);
      }
    }
    ctx.textAlign = "start";
  }

  // Threads of electricity follow the moving drops. Multiple sine waves give
  // each strand a continuous, forked shape without flickering between frames.
  arcs(ctx, time, blobs) {
    const { palette: p } = this;
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (const [i, j] of [
      [0, 4],
      [4, 1],
      [1, 6],
      [6, 2],
      [2, 5],
    ]) {
      const a = blobs[i],
        b = blobs[j];
      const dx = b.x - a.x,
        dy = b.y - a.y,
        distance = Math.hypot(dx, dy);
      if (distance > 205 || distance < 10) continue;
      const spark = Math.sin(i * 3.7 + time * 2.7);
      const alpha = clamp((205 - distance) / 67, 0, 1) * (0.66 + 0.31 * spark);
      const light = gradient(
        ctx,
        [a.x, a.y, b.x, b.y],
        [
          [0, p.medium],
          [0.45, p.hot],
          [1, p.wax],
        ],
      );
      for (const strand of [0, 1]) {
        ctx.beginPath();
        for (let step = 0; step <= 48; step++) {
          const u = step / 48;
          const phase = time * 4 + i + strand * 3.4;
          const bend =
            Math.sin(u * Math.PI) *
            (12 * Math.sin(u * 8 + phase) + 4 * Math.sin(u * 21 - phase) + 2 * Math.sin(u * 61 + phase));
          ctx.lineTo(a.x + dx * u + (bend * dy) / distance, a.y + dy * u - (bend * dx) / distance);
        }
        ctx.lineWidth = 6;
        ctx.globalAlpha = alpha * 0.18;
        ctx.strokeStyle = light;
        ctx.stroke();
        ctx.lineWidth = strand ? 1 : 1.8;
        ctx.globalAlpha = alpha * (strand ? 0.65 : 1);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  inclusions(ctx, time, fluid, blobs) {
    const { palette: p, field, scale, layer } = this;
    if (fluid === "spores") {
      for (const { x, y, rx: r } of blobs) {
        if (r < 5 || r > 50) continue;
        const s = r * 0.39;
        oval(ctx, x, y, s, s, p.dark + "dd");
        oval(ctx, x - 1, y - 1, s * 0.71, s * 0.7, p.wax);
        glow(ctx, x - 1, y - 1, s * 1.5, s * 1.4, p.hot, 0.86);
        oval(ctx, x - s * 0.3, y - s * 0.25, s * 0.26, s * 0.26, "#fffde9");
      }
      return;
    }
    for (let i = 0; i < 410; i++) {
      const x = Math.sin(i * 37.389) * 180 + 3 * Math.sin(i + time * 0.25);
      const y = 52 + ((i * 53.29 + time * 3) % 399);
      const sx = Math.round(x * scale + layer.width / 2);
      if (sx < 0 || sx >= layer.width) continue;
      const inside = field[Math.floor(y * scale) * layer.width + sx] > 0.35;
      if (!inside && i % 6 !== 0) continue;
      const r = 0.7 + 0.87 * (1 + Math.sin(i * 1.2 + time * 0.83));
      oval(ctx, x, y, r, r, "#fffaf9d8");
      if (i % 5 === 0) {
        glow(ctx, x, y, 7 * r, 7 * r, p.hot, 0.5);
        ctx.fillStyle = "#fff8f4b0";
        ctx.fillRect(x - 0.5, y - 4 * r, 1, r * 8);
        ctx.fillRect(x - 3 * r, y - 0.5, 6 * r, 1);
      }
    }
  }

  bubbles(ctx, mold, time) {
    for (let i = 0; i < 94; i++) {
      const y = 455 - ((i * 86.394 + time * (2 + (i % 6))) % (429 - mold.top));
      const x = (0.81 * Math.sin(i * 14.994) + 0.067 * Math.cos(time + i)) * mold.side(y);
      const r = 0.48 + (i % 9) * 0.125;
      oval(ctx, x, y, r, r, this.palette.hot + (i % 4 === 0 ? "c0" : "71"));
      if (i % 12 === 0) {
        ctx.strokeStyle = "#fff0e7a6";
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.arc(x, y, 2.9, -2.9, -0.4);
        ctx.stroke();
      }
    }
  }
}
