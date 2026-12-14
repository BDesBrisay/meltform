// All art is typeset on a character grid. A cell holds one printable ASCII
// character and an ink color. The same rows can be painted or pasted as text.
export class Grid {
  constructor(cols, rows) {
    this.cols = cols;
    this.rows = rows;
    this.characters = Array.from({ length: rows }, () => Array(cols).fill(" "));
    this.colors = Array.from({ length: rows }, () => Array(cols));
  }

  set(x, y, char, color) {
    if (x < 0 || x >= this.cols || y < 0 || y >= this.rows) return;
    this.characters[y][x] = char;
    this.colors[y][x] = color;
  }

  text() {
    const lines = this.characters.map((line) => line.join("").trimEnd());
    const margin = Math.min(...lines.filter(Boolean).map((line) => line.search(/\S/)));
    return lines
      .map((line) => line.slice(margin))
      .join("\n")
      .replace(/^\n+|\n+$/g, "");
  }

  paint(canvas, cellWidth, lineHeight, left, top, bloom = false) {
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = "800 " + cellWidth * 1.71 + "px JetBrains, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let row = 0; row < this.rows; row++) {
      const y = top + (row + 0.51) * lineHeight;
      for (let col = 0; col < this.cols; col++) {
        const char = this.characters[row][col];
        if (char === " ") continue;
        ctx.fillStyle = this.colors[row][col];
        ctx.fillText(char, left + (col + 0.5) * cellWidth, y);
      }
    }
    if (bloom) glowText(canvas, lineHeight);
  }
}

// Bloom is emitted only by the lit glyphs. Blur a small copy to keep the
// cost independent of fullscreen and high-density display sizes.
const haze = document.createElement("canvas");
const blur = haze.getContext("2d");
function glowText(canvas, lineHeight) {
  const scale = 1.25 / lineHeight;
  const w = Math.ceil(canvas.width * scale),
    h = Math.ceil(canvas.height * scale);
  if (haze.width !== w || haze.height !== h) {
    haze.width = w;
    haze.height = h;
  }
  blur.clearRect(0, 0, w, h);
  blur.imageSmoothingQuality = "medium";
  blur.drawImage(canvas, 0, 0, w, h);
  const ctx = canvas.getContext("2d");
  ctx.save();
  ctx.globalCompositeOperation = "destination-over";
  ctx.globalAlpha = 0.75;
  ctx.drawImage(haze, 0, 0, canvas.width, canvas.height);
  blur.filter = "blur(4px)";
  blur.drawImage(haze, 0, 0);
  blur.filter = "none";
  ctx.globalAlpha = 0.8;
  ctx.drawImage(haze, 0, 0, canvas.width, canvas.height);
  ctx.restore();
}

export function ramp(...colors) {
  const stops = colors.map((hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)));
  const shades = Array.from({ length: 128 }, (_, i) => {
    const v = (i / 127) * (stops.length - 1);
    const k = Math.min(stops.length - 2, Math.floor(v));
    return "rgb(" + stops[k].map((c, j) => Math.round(c + (stops[k + 1][j] - c) * (v - k))).join(",") + ")";
  });
  return (value) => shades[Math.round(Math.max(0, Math.min(1, value)) * 127)];
}
