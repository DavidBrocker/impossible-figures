// app.js — the page: canvas, seed box, auto-built sliders, PNG download.
// Contains no figure-specific code. Register a figure and it shows up here.

(function () {
  const $ = id => document.getElementById(id);
  const canvas = $("c");
  const ctx = canvas.getContext("2d");

  const LOGICAL_W = 900, LOGICAL_H = 640;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = LOGICAL_W * dpr;
  canvas.height = LOGICAL_H * dpr;
  canvas.style.aspectRatio = LOGICAL_W + " / " + LOGICAL_H;

  const state = { figureId: Object.keys(IFG.figures)[0], seed: 1, paletteIdx: 0, params: {} };
  const figure = () => IFG.figures[state.figureId];
  const palette = () => IFG.palettes[state.paletteIdx];

  // ---- figure picker and palette picker -------------------------------------------------
  const figSel = $("figure");
  Object.values(IFG.figures).forEach(f => figSel.add(new Option(f.name, f.id)));
  figSel.onchange = () => { state.figureId = figSel.value; reseed(state.seed); };

  const palSel = $("palette");
  IFG.palettes.forEach((p, i) => palSel.add(new Option(p.name, i)));
  palSel.onchange = () => { state.paletteIdx = Number(palSel.value); draw(); };

  // ---- sliders, built from the figure's param spec --------------------------------------
  function buildControls() {
    const box = $("controls");
    box.innerHTML = "";
    for (const [key, spec] of Object.entries(figure().params)) {
      const row = document.createElement("label");
      const text = document.createElement("span");
      const input = document.createElement("input");
      const val = document.createElement("output");
      input.type = "range";
      input.min = spec.min; input.max = spec.max;
      input.step = spec.step || (spec.type === "int" ? 1 : 0.05);
      input.value = state.params[key];
      val.textContent = state.params[key];
      text.textContent = spec.label || key;
      input.oninput = () => {
        state.params[key] = Number(input.value);
        val.textContent = input.value;
        draw();
      };
      row.append(text, input, val);
      box.append(row);
    }
  }

  // ---- seed handling --------------------------------------------------------------------
  // Same seed, same figure. Palette and parameters are both drawn from the one seeded stream.
  function reseed(seed) {
    state.seed = seed;
    $("seed").value = seed;
    const rand = IFG.makeRng(seed);
    state.paletteIdx = Math.floor(rand() * IFG.palettes.length);
    palSel.value = state.paletteIdx;
    state.params = figure().randomize(rand);
    buildControls();
    draw();
    try { history.replaceState(null, "", "#seed=" + seed); } catch (e) { /* file:// can refuse */ }
  }

  // ---- draw -----------------------------------------------------------------------------
  let lastGood = null;
  function draw() {
    const { params, errors } = IFG.resolveParams(figure(), state.params);
    const status = $("status");
    if (errors.length) {
      status.textContent = errors.join(" · ");
      status.className = "bad";
      return; // keep the last good picture on screen
    }
    const rand = IFG.makeRng(state.seed ^ 0x9e3779b9); // separate stream for cosmetic choices
    const scene = figure().build(params, rand, palette());
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    IFG.render(ctx, LOGICAL_W, LOGICAL_H, scene, palette());
    lastGood = scene;
    status.className = "";
    status.textContent = "seed " + state.seed + " · " + Object.entries(scene.info || {})
      .map(([k, v]) => k + " " + (Number.isInteger(v) ? v : v.toFixed(2))).join(" · ");
  }

  // ---- buttons --------------------------------------------------------------------------
  $("seed").onchange = () => reseed(Number($("seed").value) || 1);
  $("regen").onclick = () => reseed(Math.floor(Math.random() * 99999) + 1); // only unseeded call: it CHOOSES a seed
  $("save").onclick = () => {
    canvas.toBlob(blob => {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = state.figureId + "-seed" + state.seed + ".png";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
  };

  // Hooks for testing from the console or a test script.
  IFG.app = { state, reseed, draw, get lastScene() { return lastGood; } };

  let start = 1;
  const m = /seed=(\d+)/.exec(location.hash);
  if (m) start = Number(m[1]);
  reseed(start);
})();
