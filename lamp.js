import { Atmosphere } from "./atmosphere.js";
import { Fluid } from "./fluid.js";
import { drawBase, drawGlass, glow, molds, oval } from "./materials.js";

function renderLamp(ctx, fluid, config, time, ripples, scale) {
  const mold = molds[config.glass];
  const p = config.palette;
  const radius = mold.width;
  const y = mold.top + (458 - mold.top) * 0.65;
  glow(ctx, 0, y, radius * 2.16, 339, p.medium, 0.26);
  glow(ctx, 0, 435, radius * 1.64, 135, p.wax, 0.17);
  glow(ctx, 0, 596, 215, 35, p.medium, 0.57);
  glow(ctx, 0, 595, 183, 9, p.hot, 0.42);
  oval(ctx, 0, 596, 119, 9, "#080510af");
  drawGlass(ctx, mold, config, () => fluid.paint(ctx, mold, time, config, ripples, scale));
}

const sampleFluid = new Fluid();

// Render miniatures from the same hardware and shader as the live lamp.
export function preview(canvas, group, config) {
  const ctx = canvas.getContext("2d");
  const { width, height } = canvas;
  ctx.clearRect(0, 0, width, height);
  ctx.save();
  const shape = molds[config.glass];
  if (group === "base") {
    ctx.translate(width / 2, height * 0.5);
    const scale = Math.min(width / 380, height / 192);
    ctx.scale(scale, scale);
    ctx.translate(0, -520);
    drawBase(ctx, molds.rocket, config);
  } else if (group === "fluid") {
    const scale = width / 128;
    ctx.translate(width / 2, height * 0.5);
    ctx.scale(scale, scale);
    ctx.translate(10, -285);
    ctx.fillStyle = config.palette.liquid;
    ctx.fillRect(-120, 50, 240, 410);
    sampleFluid.paint(ctx, molds.capsule, 0, config, [], 0.93);
  } else {
    const scale = Math.min(height / 645, width / (2 * shape.width + 44));
    ctx.translate(width / 2, height / 2 - 292 * scale);
    ctx.scale(scale, scale);
    renderLamp(ctx, sampleFluid, config, 0, [], Math.min(0.55, scale));
  }
  ctx.restore();
}

export class Lamp {
  constructor(canvas, sky) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.air = new Atmosphere(sky);
    this.fluid = new Fluid();
    this.time = 0;
    this.paused = true;
    this.solo = false;
    this.ripples = [];
    this.frame = this.frame.bind(this);
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(canvas);
    this.observer.observe(sky);
    this.bindPointer();
  }

  configure(config) {
    if (this.config?.glass !== config.glass || this.config?.fluid !== config.fluid) this.ripples = [];
    this.config = config;
    this.repaint();
  }

  setMode(solo) {
    this.solo = solo;
    this.air.setMode(solo);
    this.resize();
  }

  setPaused(paused) {
    this.paused = paused;
    this.last = 0;
    this.repaint();
  }

  resize() {
    this.air.resize();
    const { canvas } = this;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h || !this.config) return;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.center = w / 2;
    this.scale = Math.min(h / 646, w / 466);
    this.top = (h - this.scale * 600) / 2;
    this.repaint();
  }

  bindPointer() {
    const sky = this.air.canvas;
    const onMove = (event) => {
      if (!event.isPrimary || (this.paused && !this.down)) return;
      const { clientX: x, clientY: y } = event;
      const dx = x - (this.previous?.x ?? x),
        dy = y - (this.previous?.y ?? y);
      if (this.previous && dx * dx + dy * dy < 64) return;
      this.previous = { x, y };
      this.air.disturb(x, y, this.down ? 0.84 : 0.3, dx, dy);
      if (this.down && !this.solo) this.stirAt(x, y, 0.68);
      else this.repaint();
    };
    for (const surface of [this.canvas, sky]) {
      surface.addEventListener("pointerdown", (event) => {
        if (!event.isPrimary || event.button !== 0) return;
        const { clientX: x, clientY: y } = event;
        surface.setPointerCapture(event.pointerId);
        this.previous = { x, y };
        this.down = true;
        this.air.disturb(x, y, 1.72);
        if (!this.solo) this.stirAt(x, y, 1);
        this.repaint();
      });
      surface.addEventListener("pointermove", onMove);
      surface.addEventListener("lostpointercapture", () => {
        this.down = false;
        this.previous = null;
      });
      surface.addEventListener("pointerleave", () => {
        this.previous = null;
      });
    }
  }

  stirAt(x, y, force) {
    const rect = this.canvas.getBoundingClientRect();
    const localX = (x - rect.left - this.center) / this.scale;
    const localY = (y - rect.top - this.top) / this.scale;
    if (Math.abs(localX) < molds[this.config.glass].width + 43 && localY > 0 && localY < 520) {
      this.ripples.push({ x: localX, y: Math.min(440, Math.max(70, localY)), force, start: this.time });
      if (this.ripples.length > 6) this.ripples.shift();
    }
    this.repaint();
  }

  stir() {
    const { air } = this;
    air.disturb(air.width * (this.solo ? 0.75 : 0.5), air.height * 0.43, 2.3);
    air.disturb(air.width * 0.36, air.height * 0.69, 1.76);
    if (!this.solo) {
      this.ripples.push(
        { x: 13, y: 235, force: 1.8, start: this.time },
        { x: -23, y: 361, force: 1.45, start: this.time },
      );
      this.ripples = this.ripples.slice(-6);
    }
    this.repaint();
  }

  repaint() {
    this.dirty = true;
    if (!this.request) this.request = requestAnimationFrame(this.frame);
  }

  frame(now) {
    this.request = 0;
    if (!this.config || !this.scale) return;
    if (this.dirty || now - this.last >= 31) {
      const dt = this.paused || !this.last ? 0 : Math.min(0.085, (now - this.last) / 1000);
      this.time += (dt * this.config.speed) / 100;
      this.last = now;
      this.draw(dt);
    }
    if (!this.paused) this.request = requestAnimationFrame(this.frame);
  }

  draw(dt) {
    this.air.paint(dt, this.config.palette);
    if (!this.solo) {
      const { ctx, canvas, scale } = this;
      ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
      ctx.save();
      ctx.translate(this.center, this.top);
      ctx.scale(scale, scale);
      renderLamp(ctx, this.fluid, this.config, this.time, this.ripples, Math.min(1.55, scale * 1.35));
      ctx.restore();
    }
    this.dirty = false;
  }

  snapshot() {
    if (this.dirty) this.draw(0);
    const sky = this.air.canvas;
    const out = document.createElement("canvas");
    out.width = sky.width;
    out.height = sky.height;
    const ctx = out.getContext("2d");
    ctx.drawImage(sky, 0, 0);
    if (!this.solo) {
      // Frame the wallpaper independently of the controls on narrow screens.
      const scale = Math.min(out.width / 466, out.height / 720);
      ctx.translate(out.width / 2, (out.height - scale * 600) / 2);
      ctx.scale(scale, scale);
      renderLamp(ctx, this.fluid, this.config, this.time, this.ripples, scale * 1.5);
    }
    return out;
  }
}
