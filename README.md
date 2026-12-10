# Impossible Figure Generator

Seeded, modular generator for Escher / Monument Valley style impossible figures.
Plain JavaScript on a canvas. No build step: open `index.html` in a browser.

Same seed, same figure. Share one with `index.html#seed=42`.

## How it is organised

```
index.html                 page shell
src/core.js                seeded RNG, figure registry, parameter checking (reusable by other generators)
src/palettes.js            colour sets
src/render.js              isometric projection, drawing, fit-to-canvas
src/figures/*.js           one file per figure type
src/app.js                 UI (sliders are built automatically from each figure's params)
```

## The three layers

1. **Parameters** are free knobs with a min, max and default (leg length, slab thickness...).
   The seed picks values for them. Sliders appear automatically.
2. **Constraints** are rules that keep the output coherent. Each one is a function that returns an
   error message or `null`. The generator only draws parameter sets that pass.
3. **The illusion** is a hand-built trick in how the figure is laid out, and it is never shuffled.
   For the Penrose stairs, the trick is that the screen cannot tell two points apart if they differ
   by `(k, k, k)`, so the last step lands exactly where the first is drawn.

## Add a figure

1. Copy `src/figures/penrose-stairs.js` to a new file.
2. Change `id`, `name`, `params`, `constraints`, `randomize`, `build`.
3. Add a `<script>` line for it in `index.html`, before `app.js`.

A figure is an object:

```js
IFG.register({
  id, name,
  params:      { key: { type: "int" | "float", min, max, step?, default, label } },
  constraints: [ params => "message if broken" or null ],
  randomize(rand)                    // return a valid params object using only `rand`
  build(params, rand, palette)       // return { boxes: [...], info?: {...} }
});
```

A box is `{ x, y, z, w, d, h, colors: [top, left, right], depth? }`. `depth` overrides the draw order,
which is how an illusion decides what sits in front.

## One rule for reproducibility

Every random choice must come from the `rand` function you are handed. A stray `Math.random()`
breaks "same seed, same figure". (The only one in the app is the "New seed" button, which
chooses a seed and then hands it to the seeded path.)

## Figures so far

- `penrose-stairs`: a staircase that climbs around a closed loop (3D boxes, the (k, k, k) trick)
- `penrose-triangle`: three bars that close into a triangle (3D boxes, the same trick, plus forced draw order). Bars can be solid or cut into outlined pieces, optionally in Tetris-style colours
- `devils-trident`: three prongs become two bars (flat line art; no 3D trick, the edges just don't add up)

A scene can hold `boxes` (3D, isometric) and `strokes` (flat lines in screen units). Set `stroke: false`
on a box to hide its outline so joins between bars vanish.

## Ideas for next figures

- Waterfall loop
- Staircase towers with doorways (Monument Valley style)
- Impossible cube
- Support pillars under the stairs
