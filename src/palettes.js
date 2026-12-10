// palettes.js — colour sets. Each palette has a background and two face-colour sets.
// A face-colour set is [top, left, right], light to dark, so the blocks read as 3D.
// To add one: push another object onto the list. Nothing else needs to change.

// Build a [top, left, right] face set from a hue (0-360). Muted on purpose, so pieces sit in the palette.
IFG.faceSet = function (hue) {
  const hsl = (h, s, l) => {
    s /= 100; l /= 100;
    const k = n => (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    const hex = x => Math.round(x * 255).toString(16).padStart(2, "0");
    return "#" + hex(f(0)) + hex(f(8)) + hex(f(4));
  };
  return [hsl(hue, 55, 78), hsl(hue, 48, 62), hsl(hue, 45, 44)];
};

// Tetris-style piece hues: cyan, yellow, purple, green, red, blue, orange.
IFG.pieceHues = [188, 46, 282, 132, 4, 218, 27];

IFG.palettes = [
  { name: "Dusk pink",
    bg: "#f4d6cc",
    sets: [["#ffe8d6", "#e29578", "#a05a4a"], ["#d6e6f5", "#8fa8d0", "#5c6f99"]] },
  { name: "Lavender",
    bg: "#e8def0",
    sets: [["#f3e8ff", "#b392d1", "#7a5a9a"], ["#ffd9e6", "#e098b4", "#a8647f"]] },
  { name: "Sage",
    bg: "#dfeadf",
    sets: [["#f1f8e9", "#8fbf9f", "#56866a"], ["#fff1d0", "#dbb87a", "#a8824a"]] },
  { name: "Night teal",
    bg: "#27394a",
    sets: [["#ffe29a", "#e0a458", "#a8692f"], ["#9fd8d0", "#4f9aa0", "#2f6475"]] },
];
