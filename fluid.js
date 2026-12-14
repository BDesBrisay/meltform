const clamp = (n, low, high) => Math.min(high, Math.max(low, n));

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

// Distinct alphabets keep each fluid identifiable even without its color.
const textures = {
  wax: ":+*xoO0%##@@",
  plasma: "!|/\\zXK#%@@",
  chrome: "-=+*/%##MW@",
  ascii: "010101",
  cosmos: ".:+*oxX%#@",
  spores: "oO0@8oO",
};

// Evaluate the implicit surface directly at each type position. The gradient
// of the compact cubic kernel supplies a normal for the light and reflections.
export function flow(mold, config, time, ripples, inks) {
  const { fluid } = config;
  const texture = textures[fluid];
  const message = config.message?.trim();
  const blobs = drops(mold, time, config, ripples).map((b) => ({
    ...b,
    sx: 1 / (1.76 * b.rx) ** 2,
    sy: 1 / (1.76 * b.ry) ** 2,
  }));
  const cutoff = fluid === "spores" ? 0.38 : 0.305;
  return (x, y, col, row) => {
    const u = x + 2.8 * Math.sin(y * 0.036 + time * 0.93) + 1.6 * Math.sin(y * 0.075 - time * 0.35);
    let value = 0,
      gx = 0,
      gy = 0;
    for (const b of blobs) {
      const dx = u - b.x,
        dy = y - b.y;
      const k = 1 - dx * dx * b.sx - dy * dy * b.sy;
      if (k <= 0) continue;
      value += k * k * k;
      gx += dx * b.sx * k * k;
      gy += dy * b.sy * k * k;
    }
    const wave = Math.sin(x * 0.05 + y * 0.07 - time * 0.9);
    const grain = Math.sin(col * 734 + row * 41 + Math.floor(time * 0.5) * 0.15);
    const star = Math.sin(col * 5.2 + row * 19.4 + 0.74 * time);
    if (value < cutoff) {
      // Near the edge of the wax, lighter punctuation softens the staircase.
      if (value > 0.09) return [value > 0.21 ? "+" : ":", inks.fire(0.04 + value * 0.65)];
      if (fluid === "cosmos" && grain > 0.6 && star > 0.69) return [star > 0.96 ? "*" : "+", inks.fire(star)];
      if (fluid === "plasma" && Math.abs(u - 23 * Math.sin(0.036 * y + time * 2) + wave * 8) < 3)
        return [wave > 0 ? "/" : "\\", inks.fire(0.72)];
      if (grain > 0.985 && star > 0.32) return [star > 0.96 ? "o" : "'", inks.fire(0.35)];
      return [grain > 0.25 ? "." : " ", inks.glass(0.09 + 0.13 * wave + 0.15 * value)];
    }
    const norm = Math.sqrt(gx * gx + gy * gy + 0.00000002);
    const nx = gx / norm,
      ny = gy / norm;
    const depth = Math.sqrt(clamp((value - cutoff) * 1.35, 0, 1));
    const lit = -nx * 0.57 - ny * 0.82;
    const rim = 1 / (1 + (value - cutoff) * 10);
    const heat = 0.14 * (y / 460) ** 5;
    let shade = 0.28 + 0.31 * depth + 0.22 * lit + 0.16 * rim + heat + wave * 0.047;
    let weight = 0.36 + depth * 0.53 + 0.13 * lit + heat + 0.09 * grain;
    // Run the message through the moving drop in offset, readable rows.
    let letter;
    if (message) {
      const scroll = Math.floor(time * 1.45 + 1.6 * Math.sin(row * 0.39 + time * 0.64));
      const i = (col + row * 2 + scroll) % message.length;
      letter = message[i];
      shade += 0.1;
    }
    if (fluid === "ascii") {
      const tick = Math.floor(time * (3 + (col % 4)));
      const offset = (row + tick + col * 13) % 11;
      return [
        letter ?? (Math.sin(col * 131 + 57 * (row + tick)) > 0 ? "0" : "1"),
        inks.fire(0.28 + (0.68 * offset) / 10),
      ];
    } else if (fluid === "chrome") {
      const bands = Math.sin(9.2 * ny + 3.5 * nx + depth * 3 + 0.48 * Math.sin(time * 0.6));
      shade = 0.56 + 0.42 * bands + lit * 0.13;
      weight = 0.52 + 0.48 * bands;
    } else if (fluid === "spores") {
      const core = value > 0.8;
      return [
        letter ?? (core ? "@" : value > 0.62 ? "O" : "o"),
        inks.fire(core ? 0.95 : 0.42 + 0.28 * Math.cos(16 * value + time)),
      ];
    } else if (fluid === "cosmos") {
      shade += 0.19 * Math.sin(0.1 * u + value * 3 + Math.cos(y * 0.095 + time) + time * 0.36);
      if (!letter && grain > 0.4 && star > 0.38) return [star > 0.82 ? "*" : "+", inks.fire(0.99)];
    } else if (fluid === "plasma") {
      const arc = Math.sin(0.11 * x + 0.068 * y + time * 1.9 + 1.2 * Math.sin(0.082 * y - time) + 5 * value);
      shade += arc * 0.25;
      if (!letter && arc > 0.84) return [ny * nx > 0 ? "/" : "\\", inks.fire(1)];
    }
    return [letter ?? texture[Math.round(clamp(weight, 0, 1) * (texture.length - 1))], inks.fire(shade)];
  };
}
