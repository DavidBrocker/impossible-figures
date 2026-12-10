// devils-trident.js — three prongs at one end, two bars at the other.
//
// THE ILLUSION (hand-built, not shuffled)
//   This one is flat line art, not a 3D solid, so it does not use the (1, 1, 1) trick.
//   Lay six horizontal edges across a three-prong end. Four of them (the outer two and the
//   edges of the middle prong) carry on into the two-bar end. The other two stop at the join.
//   So the middle prong's inside becomes the gap between the bars, and the gaps between
//   prongs become the inside of the bars. Every local junction is fine; the whole is not.
//
//   With prong width w and gap g (heights measured across the bars):
//     prongs sit at [0,w]  [w+g, 2w+g]  [2w+2g, 3w+2g]
//     bars   sit at [0,w+g] and [2w+g, 3w+2g], with a gap of w between them.

(function () {
  IFG.register({
    id: "devils-trident",
    name: "Devil's trident",

    params: {
      width:  { type: "float", min: 0.5, max: 1.5, step: 0.1,  default: 1,   label: "Prong width" },
      gap:    { type: "float", min: 0.4, max: 1.5, step: 0.1,  default: 0.8, label: "Gap between prongs" },
      length: { type: "float", min: 6,   max: 16,  step: 1,    default: 11,  label: "Overall length" },
      join:   { type: "float", min: 0.3, max: 0.7, step: 0.05, default: 0.5, label: "Where prongs become bars" },
      lean:   { type: "float", min: 0,   max: 0.5, step: 0.25, default: 0.5, label: "Lean (0 = flat, 0.5 = isometric)" },
    },

    constraints: [
      p => (p.length < 3 * (3 * p.width + 2 * p.gap) ? "Length should be at least three times the height or it reads as a block" : null),
    ],

    randomize(rand) {
      for (let tries = 0; tries < 200; tries++) {
        const width = 0.7 + Math.floor(rand() * 5) * 0.1;      // 0.7..1.1
        const gap = 0.5 + Math.floor(rand() * 5) * 0.1;        // 0.5..0.9
        const length = 10 + Math.floor(rand() * 7);            // 10..16
        const join = 0.4 + Math.floor(rand() * 5) * 0.05;      // 0.4..0.6
        const lean = [0, 0.25, 0.5][Math.floor(rand() * 3)];
        const candidate = IFG.resolveParams(this, { width, gap, length, join, lean });
        if (!candidate.errors.length) return candidate.params;
      }
      return IFG.resolveParams(this, {}).params;
    },

    build(params, rand, palette) {
      const { width: w, gap: g, length: L, join, lean } = params;
      const H = 3 * w + 2 * g;
      const xj = L * join;
      // edge heights across the bars
      const e = [0, w, w + g, 2 * w + g, 2 * w + 2 * g, H];
      const T = (u, v) => ({ x: u, y: v + u * lean });   // lean shears the figure along the bars
      const line = (u1, v1, u2, v2) => ({
        pts: [T(u1, v1), T(u2, v2)],
        width: 0.09,
        color: palette.sets[0][2],
      });
      return {
        strokes: [
          // horizontal edges
          line(0, e[0], L, e[0]),        // outer top edge, runs the full length
          line(0, e[1], xj, e[1]),       // underside of top prong: stops at the join
          line(0, e[2], L, e[2]),        // top of middle prong, becomes underside of top bar
          line(0, e[3], L, e[3]),        // underside of middle prong, becomes top of lower bar
          line(0, e[4], xj, e[4]),       // top of bottom prong: stops at the join
          line(0, e[5], L, e[5]),        // outer bottom edge, runs the full length
          // caps on the prong end
          line(0, e[0], 0, e[1]), line(0, e[2], 0, e[3]), line(0, e[4], 0, e[5]),
          // walls that close the notches at the join
          line(xj, e[1], xj, e[2]), line(xj, e[3], xj, e[4]),
          // caps on the bar end
          line(L, e[0], L, e[2]), line(L, e[3], L, e[5]),
        ],
        info: { height: H, joinAt: xj },
      };
    },
  });
})();
