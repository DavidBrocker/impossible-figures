// render.js — isometric projection, box drawing, fit-to-canvas.
//
// Coordinates: x and y run along the two ground axes, z is up, all in "cell" units.
// Projection (2:1 isometric):   screenX = x - y      screenY = (x + y) / 2 - z
//
// The key fact behind every impossible figure here: moving by (d, d, d) changes
// screenX by 0 and screenY by d + ... = 0. So (1, 1, 1) is the viewing direction, and any
// two points that differ by a multiple of it land on the SAME screen pixel.
// Figures exploit that: they build something that is not closed in 3D but closes on screen.

IFG.project = (x, y, z) => ({ x: x - y, y: (x + y) * 0.5 - z });

// A box is { x, y, z, w, d, h, colors: [top, left, right], depth? }.
// (x, y, z) is the minimum corner; w, d, h are the sizes along x, y, z.
function faces(b) {
  const P = (dx, dy, dz) => IFG.project(b.x + dx, b.y + dy, b.z + dz);
  const { w, d, h } = b;
  return {
    top:   [P(0, 0, h), P(w, 0, h), P(w, d, h), P(0, d, h)],
    left:  [P(0, d, h), P(w, d, h), P(w, d, 0), P(0, d, 0)],
    right: [P(w, 0, h), P(w, d, h), P(w, d, 0), P(w, 0, 0)],
  };
}

// Painter's algorithm key: larger = nearer the viewer = drawn later.
// A figure can override it per box with `depth` (that is how an illusion "cheats" the order).
const depthOf = b => (b.depth !== undefined ? b.depth : b.x + b.w / 2 + b.y + b.d / 2 + b.z + b.h / 2);

IFG.render = function (ctx, width, height, scene, palette) {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, width, height);
  scene.boxes = scene.boxes || [];
  scene.strokes = scene.strokes || [];
  if (!scene.boxes.length && !scene.strokes.length) return;

  // Fit: find the bounding box of everything on screen, then scale and centre it.
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  const drawList = scene.boxes.map((b, i) => ({ b, f: faces(b), key: depthOf(b), i }));
  for (const { f } of drawList)
    for (const pts of Object.values(f))
      for (const p of pts) {
        minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x);
        minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y);
      }
  // Strokes are flat line art given directly in screen units: { pts: [{x, y}], width, color }.
  for (const st of scene.strokes)
    for (const p of st.pts) {
      minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x);
      minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y);
    }
  const margin = 0.1;
  const s = Math.min(width * (1 - 2 * margin) / (maxX - minX), height * (1 - 2 * margin) / (maxY - minY));
  const ox = width / 2 - s * (minX + maxX) / 2;
  const oy = height / 2 - s * (minY + maxY) / 2;

  drawList.sort((a, b) => a.key - b.key || a.i - b.i);

  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(s, s);
  ctx.lineJoin = "round";
  ctx.lineWidth = 1.2 / s;
  ctx.strokeStyle = "rgba(0,0,0,0.18)";
  for (const { b, f } of drawList) {
    ["top", "left", "right"].forEach((name, k) => {
      ctx.beginPath();
      f[name].forEach((p, j) => (j ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
      ctx.closePath();
      ctx.fillStyle = b.colors[k];
      ctx.fill();
      if (b.stroke !== false) ctx.stroke(); // seamless figures turn outlines off so joins vanish
    });
  }

  ctx.lineCap = "round";
  for (const st of scene.strokes) {
    ctx.beginPath();
    st.pts.forEach((p, j) => (j ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    ctx.lineWidth = st.width;
    ctx.strokeStyle = st.color;
    ctx.stroke();
  }
  ctx.restore();
};
