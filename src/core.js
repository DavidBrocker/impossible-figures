// core.js — the shared seeded core.
// Everything random in any figure MUST come from the `rand` function handed to it.
// A stray Math.random() anywhere breaks "same seed, same figure".
// (This file has no figure-specific code, so other generators could reuse it.)

window.IFG = window.IFG || { figures: {} };

// mulberry32: small, fast, good-enough seeded RNG. Returns a function giving [0, 1).
IFG.makeRng = function (seed) {
  seed = seed | 0;
  return function () {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

// Pick one element of an array using the seeded rng.
IFG.pick = (rand, arr) => arr[Math.floor(rand() * arr.length)];

// Figures register themselves here. See README.md for the figure contract.
IFG.register = function (figure) {
  IFG.figures[figure.id] = figure;
};

// Fill in defaults, clamp to min/max, then run the figure's constraints.
// Returns { params, errors }. Parameters are the knobs; constraints keep the output coherent.
IFG.resolveParams = function (figure, given) {
  const params = {};
  for (const [key, spec] of Object.entries(figure.params)) {
    let v = given && given[key] !== undefined ? given[key] : spec.default;
    if (spec.type === "int") v = Math.round(v);
    if (spec.min !== undefined) v = Math.max(spec.min, v);
    if (spec.max !== undefined) v = Math.min(spec.max, v);
    params[key] = v;
  }
  const errors = (figure.constraints || [])
    .map(check => check(params))
    .filter(Boolean);
  return { params, errors };
};
