// Seven rows of five bits per letter. Each lit bit is two type positions.
// An offset layer of punctuation makes the bevel legible in plain text.
const alphabet = {
  A: [14, 17, 17, 31, 17, 17, 17],
  B: [30, 17, 17, 30, 17, 17, 30],
  C: [15, 16, 16, 16, 16, 16, 15],
  D: [30, 17, 17, 17, 17, 17, 30],
  E: [31, 16, 16, 30, 16, 16, 31],
  F: [31, 16, 16, 30, 16, 16, 16],
  G: [15, 16, 16, 23, 17, 17, 15],
  H: [17, 17, 17, 31, 17, 17, 17],
  I: [7, 2, 2, 2, 2, 2, 7],
  J: [7, 2, 2, 2, 2, 18, 12],
  K: [17, 18, 20, 24, 20, 18, 17],
  L: [16, 16, 16, 16, 16, 16, 31],
  M: [17, 27, 21, 21, 17, 17, 17],
  N: [17, 25, 25, 21, 19, 19, 17],
  O: [14, 17, 17, 17, 17, 17, 14],
  P: [30, 17, 17, 30, 16, 16, 16],
  Q: [14, 17, 17, 17, 21, 18, 13],
  R: [30, 17, 17, 30, 20, 18, 17],
  S: [15, 16, 16, 14, 1, 1, 30],
  T: [31, 4, 4, 4, 4, 4, 4],
  U: [17, 17, 17, 17, 17, 17, 14],
  V: [17, 17, 17, 17, 17, 10, 4],
  W: [17, 17, 17, 21, 21, 21, 10],
  X: [17, 17, 10, 4, 10, 17, 17],
  Y: [17, 17, 10, 4, 4, 4, 4],
  Z: [31, 1, 2, 4, 8, 16, 31],
  ".": [0, 0, 0, 0, 0, 3, 3],
};

export function lettering(heading, name) {
  if (heading.getAttribute("aria-label") === name) return;
  heading.setAttribute("aria-label", name);
  const words =
    name === "Afterglow"
      ? ["After", "glow"]
      : name === "LET IT flow."
        ? ["LET IT", "flow."]
        : name.split(" ");
  const text = document.createElement("span");
  text.className = "plain";
  text.textContent = name;
  heading.replaceChildren(text);
  let width = 0;
  for (const word of words) {
    const pre = document.createElement("pre");
    pre.setAttribute("aria-hidden", "true");
    let previous = "";
    for (let j = 0; j < 8; j++) {
      const line = document.createElement("span");
      const face = [...word.toUpperCase()]
        .map((letter) => {
          if (letter === " ") return "  ";
          const pattern = (alphabet[letter]?.[j] || 0).toString(2).padStart(5, "0");
          const trimmed = letter === "I" ? pattern.slice(2) : letter === "." ? pattern.slice(3) : pattern;
          return trimmed.replaceAll("0", "  ").replaceAll("1", j < 2 ? "@@" : "##");
        })
        .join("  ");
      width = Math.max(width, face.length + 3);
      let shadow = false;
      let ink = document.createElement("span");
      line.append(ink);
      for (let i = 0; i <= face.length; i++) {
        const mark = face[i] ?? " ";
        const isShade = mark === " " && previous[i - 1] !== undefined && previous[i - 1] !== " ";
        if (isShade !== shadow) {
          ink = document.createElement("span");
          if (isShade) ink.className = "shade";
          line.append(ink);
          shadow = isShade;
        }
        ink.textContent += isShade ? ":" : mark;
      }
      previous = face;
      pre.append(line);
    }
    heading.append(pre);
  }
  heading.style.setProperty("--columns", width);
}
