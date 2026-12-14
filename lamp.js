import { Atmosphere } from "./atmosphere.js";
import { typeset, molds } from "./materials.js";

export function preview(canvas, group, config) {
  const rows = { glass: 14, base: 8, fluid: 8, preset: 28 }[group];
  const grid = typeset(config, 0, [], rows, group);
  fit(grid, canvas);
}

function fit(grid, canvas, glow = false) {
  const size = Math.min(canvas.width / (grid.cols * 0.57), canvas.height / grid.rows);
  grid.paint(
    canvas,
    size * 0.57,
    size,
    (canvas.width - grid.cols * size * 0.57) / 2,
    (canvas.height - grid.rows * size) / 2,
    glow,
  );
}

export class Lamp {
  constructor(canvas, sky) {
    this.canvas = canvas;

    this.air = new Atmosphere(sky);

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
    const dpr = Math.max(1, Math.min(2, 1600 / canvas.clientHeight));
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h || !this.config) return;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);

    this.center = w / 2;
    this.scale = Math.min(h / 646, w / 466);
    this.top = (h - this.scale * 600) / 2;
    this.rows = Math.min(93, Math.max(42, Math.round(this.scale * 75)));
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
      this.grid = typeset(this.config, this.time, this.ripples, this.rows);
      fit(this.grid, this.canvas, true);
    }
    this.dirty = false;
  }

  text() {
    if (this.dirty) this.draw(0);
    return this.solo ? this.air.grid.text() : this.grid.text();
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
      const height = Math.min(out.width / 0.75, out.height * 0.925);
      const print = document.createElement("canvas");
      print.width = Math.round(height * 0.75);
      print.height = Math.round(height);
      fit(this.grid, print, true);
      ctx.drawImage(print, (out.width - print.width) / 2, (out.height - height) / 2);
    }
    return out;
  }
}
