const polygon = (points) => {
  const path = new Path2D();
  points.forEach(([x, y], i) => i ? path.lineTo(x, y) : path.moveTo(x, y));
  path.closePath();
  return path;
};

const molds = {
  rocket: {
    path: "M -34 10 Q 0 3 34 10 L 82 299 Q 88 318 69 331 Q 0 346 -69 331 Q -88 318 -82 299 Z",
    cap: [[-25, -18], [25, -18], [38, 17], [-38, 17]],
    foot: [[-67, 323], [67, 323], [91, 389], [-91, 389]],
    width: 77,
  },
  capsule: {
    path: "M 0 5 C 59 5 80 36 80 89 L 80 264 C 80 318 61 340 0 340 C -61 340 -80 318 -80 264 L -80 89 C -80 36 -59 5 0 5 Z",
    cap: [[-41, 7], [41, 7], [57, 21], [-57, 21]],
    foot: [[-56, 326], [56, 326], [73, 389], [-73, 389]],
    width: 76,
  },
  prism: {
    path: "M 0 5 L 80 55 L 91 266 L 59 332 L -59 332 L -91 266 L -80 55 Z",
    cap: [[-24, 18], [0, -2], [24, 18], [0, 27]],
    foot: [[-56, 321], [56, 321], [91, 376], [72, 391], [-72, 391], [-91, 376]],
    width: 83,
  },
  orb: {
    path: "M 0 37 C 99 37 136 107 136 184 C 136 271 79 332 0 332 C -79 332 -136 271 -136 184 C -136 107 -99 37 0 37 Z",
    cap: [[-26, 38], [26, 38], [37, 48], [-37, 48]],
    foot: [[-54, 320], [54, 320], [79, 388], [-79, 388]],
    width: 118,
  },
  hourglass: {
    path: "M -97 12 Q 0 -1 97 12 C 99 92 44 121 42 171 C 42 224 101 269 98 328 Q 0 345 -98 328 C -101 269 -42 224 -42 171 C -44 121 -99 92 -97 12 Z",
    cap: [[-91, -3], [91, -3], [101, 15], [-101, 15]],
    foot: [[-90, 322], [90, 322], [104, 384], [-104, 384]],
    width: 80,
  },
  saucer: {
    path: "M -26 61 Q 0 43 26 61 C 61 82 74 132 94 177 C 107 210 139 220 144 245 C 142 277 97 307 60 325 Q 0 346 -60 325 C -97 307 -142 277 -144 245 C -139 220 -107 210 -94 177 C -74 132 -61 82 -26 61 Z",
    cap: [[-26, 57], [26, 57], [37, 72], [-37, 72]],
    foot: [[-61, 320], [61, 320], [111, 365], [85, 389], [-85, 389], [-111, 365]],
    width: 108,
  },
};

for (const mold of Object.values(molds)) {
  mold.path = new Path2D(mold.path);
}

const cellColumns = 152;
const cellRows = 172;
const sampleWidth = 300;
const sampleHeight = 340;
const sampleLeft = -sampleWidth / 2;
const letters = "·:+*%#@";
const parseColor = (hex) => [1, 3, 5].map((index) => Number.parseInt(hex.slice(index, index + 2), 16));
const blend = (from, to, ratio) => from + (to - from) * ratio;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

function spot(ctx, x, y, radius, color) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, "transparent");
  ctx.fillStyle = gradient;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function materialStops(ctx, colors, reach) {
  const metal = ctx.createLinearGradient(-reach, 0, reach, 0);
  metal.addColorStop(0, "#1b1323");
  metal.addColorStop(.14, colors.dark);
  metal.addColorStop(.31, colors.light);
  metal.addColorStop(.41, colors.accent);
  metal.addColorStop(.53, colors.light);
  metal.addColorStop(.79, colors.dark);
  metal.addColorStop(.94, colors.light);
  metal.addColorStop(1, "#16101f");
  return metal;
}

function paintMetal(ctx, path, base, accentLevel) {
  ctx.fillStyle = materialStops(ctx, base, 105);
  ctx.fill(path);
  ctx.save();
  ctx.clip(path);
  const shadow = ctx.createLinearGradient(0, 326, 0, 399);
  shadow.addColorStop(0, "#110c2680");
  shadow.addColorStop(.23, "#09051000");
  shadow.addColorStop(.76, "#09051040");
  shadow.addColorStop(1, "#080610d9");
  ctx.fillStyle = shadow;
  ctx.fillRect(-160, 325, 320, 82);
  ctx.fillStyle = "#140e215e";
  for (let y = 343; y < 393; y += 4) ctx.fillRect(-155, y, 310, .6);
  ctx.restore();
  ctx.lineWidth = 1.25;
  ctx.strokeStyle = base.accent + accentLevel;
  ctx.stroke(path);
}

function pedestalPath(mold, kind) {
  const width = mold.foot[1][0];
  const rim = width + 10;
  const edge = width + 23;
  switch (kind) {
    case "chrome":
      return polygon([[-width, 323], [width, 323], [rim, 340], [rim, 371], [edge, 375], [edge, 389], [-edge, 389], [-edge, 375], [-rim, 371], [-rim, 340]]);
    case "ceramic":
      return new Path2D(`M ${-width} 325 H ${width} Q ${edge} 340 ${edge} 370 Q ${edge} 388 ${width} 389 H ${-width} Q ${-edge} 388 ${-edge} 370 Q ${-edge} 340 ${-width} 325 Z`);
    case "ion":
      return polygon([[-width, 323], [width, 323], [edge, 352], [rim, 370], [rim, 383], [-rim, 383], [-rim, 370], [-edge, 352]]);
    case "ufo": {
      const saucer = Math.max(131, width + 30);
      return polygon([[-width, 323], [width, 323], [saucer, 360], [rim, 385], [-rim, 385], [-saucer, 360]]);
    }
    default:
      return polygon(mold.foot);
  }
}

function drawPedestal(ctx, mold, config) {
  const { base, baseKind } = config;
  const hardware = pedestalPath(mold, baseKind);
  paintMetal(ctx, hardware, base, "91");

  ctx.save();
  ctx.clip(hardware);
  const trimY = 359;
  ctx.fillStyle = base.dark;
  ctx.fillRect(-140, trimY, 280, baseKind === "ufo" ? 12 : 2);
  if (baseKind === "ion" || baseKind === "ufo") {
    ctx.shadowBlur = 9;
    ctx.shadowColor = base.accent;
    ctx.fillStyle = base.accent;
    for (let x = -105; x <= 105; x += baseKind === "ufo" ? 17 : 4) {
      ellipse(ctx, x, trimY + 4, baseKind === "ufo" ? 2.7 : 1, 1.5);
      ctx.fill();
    }
  }
  ctx.restore();

  if (baseKind === "enamel" || baseKind === "chrome" || baseKind === "copper" || baseKind === "ceramic") {
    ctx.fillStyle = base.dark;
    ellipse(ctx, 0, 366, 11, 8);
    ctx.fill();
    ctx.lineWidth = .9;
    ctx.strokeStyle = base.accent + "79";
    ctx.stroke();
    ctx.fillStyle = base.accent;
    ellipse(ctx, 0, 366, 2, 2);
    ctx.fill();
  }
  paintMetal(ctx, polygon(mold.cap), base, "a8");
}

function background(ctx, width, height, centerX, floor, scale, palette) {
  const fade = ctx.createLinearGradient(0, 0, 0, height);
  fade.addColorStop(0, "#140f1a");
  fade.addColorStop(.64, "#231525");
  fade.addColorStop(1, "#120e18");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, width, height);
  spot(ctx, centerX, floor - 173 * scale, Math.min(width * .57, height * .76), palette.dark + "b5");
  spot(ctx, centerX, floor + 6, 129 * scale, palette.medium + "61");

  ctx.fillStyle = "#eed9f22e";
  for (let y = 18; y < height - 13; y += 15) {
    for (let x = 14; x < width - 12; x += 15) {
      const intensity = 1 - Math.abs(x - centerX) / (width * .65);
      if (intensity > .1) {
        ctx.globalAlpha = .24 + intensity * .50;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  ctx.globalAlpha = 1;
  ctx.lineWidth = 1;
  for (const [radius, alpha] of [[133, "3b"], [165, "25"], [204, "16"]]) {
    ctx.strokeStyle = palette.hot + alpha;
    ellipse(ctx, centerX, floor + 5, radius * scale, radius * scale * .16);
    ctx.stroke();
  }
  ctx.fillStyle = "#0b071350";
  ellipse(ctx, centerX, floor + 3, 110 * scale, 14 * scale);
  ctx.fill();
}

function drawGlass(ctx, mold, config, texture, paintAscii) {
  const { palette, glass, fluid } = config;
  ctx.save();
  ctx.clip(mold.path);
  const liquid = ctx.createLinearGradient(-mold.width, 0, mold.width, 0);
  liquid.addColorStop(0, palette.glass + "ba");
  liquid.addColorStop(.10, palette.dark + "ae");
  liquid.addColorStop(.42, "#241225d9");
  liquid.addColorStop(.71, palette.dark + "aa");
  liquid.addColorStop(.95, palette.glass + "e8");
  liquid.addColorStop(1, "#f8cfecbd");
  ctx.fillStyle = liquid;
  ctx.fillRect(-150, 0, 300, 345);
  spot(ctx, -3, 321, 124, palette.medium + "af");
  spot(ctx, 11, 68, 79, palette.dark + "61");
  if (fluid === "ascii") {
    paintAscii();
  } else {
    ctx.drawImage(texture, sampleLeft, 0, sampleWidth, sampleHeight);
  }

  const shine = ctx.createLinearGradient(-mold.width, 0, mold.width, 0);
  shine.addColorStop(0, "#fff0f9cc");
  shine.addColorStop(.055, "#ffd7ed29");
  shine.addColorStop(.117, "#ffe2f16b");
  shine.addColorStop(.143, "#ffdeee00");
  shine.addColorStop(.41, "#fff1eb00");
  shine.addColorStop(.56, "#fff1eb16");
  shine.addColorStop(.74, "#ffd7ef00");
  shine.addColorStop(.94, "#ffd9ff5c");
  shine.addColorStop(1, "#27102e18");
  ctx.fillStyle = shine;
  ctx.fillRect(-150, 0, 300, 344);
  if (glass === "prism") {
    ctx.fillStyle = "#e6aff124";
    ctx.fill(polygon([[0, 6], [81, 55], [91, 266], [0, 332], [16, 271], [12, 57]]));
  }
  ctx.restore();

  ctx.lineWidth = 2.2;
  ctx.strokeStyle = palette.hot + "99";
  ctx.stroke(mold.path);
  ctx.lineWidth = .75;
  ctx.strokeStyle = "#fff6f0a6";
  ctx.stroke(mold.path);
}

export class Lamp {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.texture = document.createElement("canvas");
    this.texture.width = cellColumns;
    this.texture.height = cellRows;
    this.textureContext = this.texture.getContext("2d");
    this.buffer = this.textureContext.createImageData(cellColumns, cellRows);
    this.time = 0;
    this.last = 0;
    this.paused = true;
    this.pointer = null;
    this.ripples = [];
    this.ascii = [];
    this.pausedInvalidation = false;
    this.frame = this.frame.bind(this);
    this.resize = this.resize.bind(this);
    new ResizeObserver(this.resize).observe(canvas);
    canvas.addEventListener("pointerdown", (event) => {
      if (!event.isPrimary || event.button !== 0) return;
      canvas.setPointerCapture(event.pointerId);
      this.pointer = this.coordinates(event);
      this.stir(this.pointer.x, this.pointer.y, .9);
    });
    canvas.addEventListener("pointermove", (event) => {
      if (!this.pointer || !event.isPrimary) return;
      const point = this.coordinates(event);
      if (Math.hypot(point.x - this.pointer.x, point.y - this.pointer.y) < 13) return;
      this.stir(point.x, point.y, .66);
      this.pointer = point;
    });
    for (const event of ["pointerup", "pointercancel", "lostpointercapture"]) {
      canvas.addEventListener(event, () => { this.pointer = null; });
    }
  }

  configure(config) {
    this.config = config;
    this.colors = [config.palette.dark, config.palette.medium, config.palette.hot].map(parseColor);
    this.invalidate();
  }

  coordinates(event) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left - this.centerX) / this.scale,
      y: (event.clientY - rect.top - this.topY) / this.scale,
    };
  }

  stir(x, y, force) {
    this.ripples.push({ x: clamp(x, -105, 105), y: clamp(y, 30, 330), start: this.time, force });
    if (this.ripples.length > 5) this.ripples.shift();
    this.invalidate();
  }

  setPaused(paused) {
    this.paused = paused;
    this.last = 0;
    if (!paused && !this.animation) this.animation = requestAnimationFrame(this.frame);
    if (paused && this.animation) {
      cancelAnimationFrame(this.animation);
      this.animation = 0;
    }
    this.invalidate();
  }

  invalidate() {
    if (!this.paused || this.pausedInvalidation) return;
    this.pausedInvalidation = true;
    requestAnimationFrame(() => {
      this.pausedInvalidation = false;
      if (this.paused) this.draw();
    });
  }

  resize() {
    const { clientWidth: width, clientHeight: height } = this.canvas;
    if (!width || !height) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(width * dpr);
    this.canvas.height = Math.round(height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.width = width;
    this.height = height;
    this.centerX = width * .5;
    this.scale = Math.min((height - 71) / 430, (width - 37) / 315, 2.1);
    this.topY = (height - 397 * this.scale) * .49 + 8;
    this.draw();
  }

  frame(now) {
    const delta = this.last ? Math.min((now - this.last) / 1000, .05) : 0;
    this.time += delta * this.config.speed / 100;
    this.last = now;
    if (!this.lastPaint || now - this.lastPaint >= 31) {
      this.lastPaint = now;
      this.draw();
    }
    this.animation = this.paused ? 0 : requestAnimationFrame(this.frame);
  }

  blobs(mold) {
    const { density, fluid } = this.config;
    const spores = fluid === "spores";
    const count = (spores ? 6 : 4) + Math.round(density / 24);
    const result = [];
    const t = this.time;
    for (let i = 0; i < count; i++) {
      const phase = i * 2.399;
      const x = mold.width * (.47 * Math.sin(phase + t * (.42 + .022 * i)) + .13 * Math.sin(t * .8 + phase * 3));
      const y = 167 + 137 * Math.sin(i * 1.71 + t * (.31 + (i % 3) * .021));
      const radius = (spores ? 12 : 16) + density * (spores ? .11 : .21) + (i % 4) * (spores ? 2.7 : 3.8);
      result.push({ x, y, rx: radius * (1 + .22 * Math.cos(t * .6 + phase)), ry: radius * (1.09 + .38 * Math.sin(t * .65 + phase)) });
    }
    result.push({ x: -7, y: 336, rx: mold.width * .74, ry: 26 });
    this.ripples = this.ripples.filter((ripple) => t - ripple.start < 2.3);
    for (const ripple of this.ripples) {
      const age = t - ripple.start;
      const radius = (21 + age * 10) * ripple.force;
      result.push({ x: ripple.x, y: ripple.y - age * 24, rx: radius, ry: radius * .88, strength: Math.exp(-age * 1.1) });
      for (const blob of result.slice(0, count)) {
        const dx = blob.x - ripple.x;
        const dy = blob.y - ripple.y;
        const influence = Math.max(0, 1 - Math.hypot(dx, dy) / 120);
        blob.x += dx * influence * Math.exp(-age * 1.5) * ripple.force * .6;
        blob.y += dy * influence * Math.exp(-age * 1.5) * ripple.force * .6;
      }
    }
    return result.map((blob) => ({ ...blob, inverseX: 1 / (blob.rx * blob.rx), inverseY: 1 / (blob.ry * blob.ry) }));
  }

  drawFluid(mold) {
    const { fluid } = this.config;
    const pixels = this.buffer.data;
    const blobs = this.blobs(mold);
    const [dark, medium, hot] = this.colors;
    const t = this.time;
    this.ascii.length = 0;
    for (let row = 0; row < cellRows; row++) {
      const y = row * sampleHeight / cellRows;
      for (let col = 0; col < cellColumns; col++) {
        const x = sampleLeft + col * sampleWidth / cellColumns;
        const index = (row * cellColumns + col) * 4;
        let value = 0;
        let slopeX = 0;
        let slopeY = 0;
        for (const blob of blobs) {
          const dx = x - blob.x;
          const dy = y - blob.y;
          const kernel = .42 + dx * dx * blob.inverseX + dy * dy * blob.inverseY;
          const contribution = (blob.strength ?? 1) / (kernel * kernel);
          value += contribution;
          slopeX += dx * blob.inverseX * contribution / kernel;
          slopeY += dy * blob.inverseY * contribution / kernel;
        }

        if (fluid === "plasma") value += .10 * Math.sin(x * .22 + y * .21 - t * 5);
        const cutoff = fluid === "spores" ? 1.18 : .88;
        const depth = Math.max(0, value - cutoff);
        if (fluid === "ascii") {
          if (col % 4 === 0 && row % 6 === 0 && depth > .005) this.ascii.push([x, y, depth]);
          continue;
        }
        if (value < cutoff - .045) {
          pixels[index + 3] = 0;
          continue;
        }

        const norm = Math.hypot(slopeX, slopeY, .031);
        const light = clamp(-(.67 * slopeX + .74 * slopeY) / norm, -1, 1);
        const fresnel = Math.pow(Math.max(0, 1 - 4.8 * depth), 2);
        const wave = .5 + .5 * Math.sin(y * .04 + x * .035 - t * .63);
        let energy = clamp(.41 + light * .33 + .22 * wave + .22 * fresnel, .03, 1);
        let glint = Math.max(0, light) ** 9 * (.53 + .47 * wave);
        if (fluid === "chrome") {
          energy = clamp(.48 + .47 * Math.sin(light * 3.1 + y * .042 - t * .41), 0, 1);
          glint = Math.max(glint, Math.max(0, Math.sin(energy * 12)) ** 13 * .85);
        }
        if (fluid === "plasma") {
          const thread = Math.sin(x * .14 + y * .19 + value * .67 - t * 4.6);
          energy = clamp(energy * .65 + .21 + thread * .25 + .3 * fresnel, .03, 1);
          glint = Math.max(glint, Math.max(0, thread) ** 11 * .7);
        }
        if (fluid === "cosmos") {
          const star = Math.sin(col * 41.71 + row * 147.17) * 6557.213;
          const noise = star - Math.floor(star);
          energy = clamp(energy * .65 + .14 * Math.cos(y * .087 + x * .093 + value) + fresnel * .36, .04, .92);
          glint = noise > .987 ? .97 : glint * .28;
        }
        if (fluid === "spores") {
          const grain = Math.sin(x * .45 + y * .24) * Math.sin(y * .52 + x * .11);
          energy = clamp(energy * .82 + grain * .15 + fresnel * .14, .03, 1);
          glint *= .55;
        }
        const low = energy < .53;
        const blendTo = low ? medium : hot;
        const blendFrom = low ? dark : medium;
        const ratio = low ? energy / .53 : (energy - .53) / .47;
        for (let channel = 0; channel < 3; channel++) {
          pixels[index + channel] = blend(blend(blendFrom[channel], blendTo[channel], ratio), 255, glint * .72);
        }
        pixels[index + 3] = clamp((value - cutoff + .045) * 3300, 0, 255);
      }
    }
    if (fluid !== "ascii") this.textureContext.putImageData(this.buffer, 0, 0);
  }

  draw() {
    if (!this.config || !this.scale) return;
    const { ctx, width, height, centerX, topY, scale, config } = this;
    const mold = molds[config.glass];
    const floor = topY + 391 * scale;
    background(ctx, width, height, centerX, floor, scale, config.palette);
    this.drawFluid(mold);
    ctx.save();
    ctx.translate(centerX, topY);
    ctx.scale(scale, scale);
    drawGlass(ctx, mold, config, this.texture, () => {
      ctx.font = "700 10px ui-monospace, monospace";
      ctx.textBaseline = "middle";
      for (const [x, y, depth] of this.ascii) {
        ctx.fillStyle = depth > 1.2 ? config.palette.hot : config.palette.medium;
        ctx.globalAlpha = clamp(.34 + depth * .32, .27, 1);
        ctx.fillText(letters[Math.min(letters.length - 1, Math.floor(depth * 1.6))], x, y);
      }
      ctx.globalAlpha = 1;
    });
    drawPedestal(ctx, mold, config);
    ctx.restore();
  }
}
