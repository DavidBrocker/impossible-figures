// penrose-triangle.js — three square bars that meet at right angles and close into a triangle.
//
// THE ILLUSION (hand-built, not shuffled)
//   Same trick as the stairs. The bars run along x, then y, then z, each `arm` long, so the
//   path ends at (arm, arm, arm), which is a multiple of the viewing direction (1, 1, 1).
//   The top of the upright bar therefore lands exactly on the start of the first bar.
//   Draw order is forced (x group, y group, z group) so the upright bar sits in front at the join.
//
// SEGMENTS
//   With `segment` = 0 the bars are solid, one shade per face direction, so joins vanish.
//   With `segment` > 0 each bar is cut into pieces about that many cells long, outlined like
//   building blocks. With `pieceColors` on, each piece gets its own colour (never the same as
//   the piece before it), Tetris style. The illusion is unchanged: the top piece of the upright
//   bar is simply what you see where the first bar starts.

(function () {
  IFG.register({
    id: "penrose-triangle",
    name: "Penrose triangle",

    params: {
      arm:         { type: "int",   min: 3,   max: 9,   default: 5, label: "Bar length (cells)" },
      width:       { type: "float", min: 0.5, max: 1.5, step: 0.1, default: 1, label: "Bar width" },
      segment:     { type: "int",   min: 0,   max: 4,   default: 2, label: "Cells per piece (0 = solid)" },
      pieceColors: { type: "int",   min: 0,   max: 1,   default: 1, label: "Colour each piece (0/1)" },
    },

    constraints: [
      p => (p.width * 2 >= p.arm ? "Bars must be longer than twice their width, or the hole closes up" : null),
    ],

    randomize(rand) {
      const arm = 4 + Math.floor(rand() * 5);               // 4..8
      const width = 0.7 + Math.floor(rand() * 6) * 0.1;      // 0.7..1.2
      const segment = 1 + Math.floor(rand() * 3);            // 1..3
      const pieceColors = rand() < 0.7 ? 1 : 0;
      return IFG.resolveParams(this, { arm, width, segment, pieceColors }).params;
    },

    build(params, rand, palette) {
      const a = params.arm, s = params.width, seg = params.segment;
      const base = palette.sets[Math.floor(rand() * palette.sets.length)];

      // The path in non-overlapping parts. `group` fixes the draw order: 0 = x bar, 1 = y bar and
      // both corners, 2 = z bar. `axis` is the direction a part is cut along (null = a single piece).
      const parts = [
        { group: 0, axis: "x", x: 0, y: 0, z: 0, w: a, d: s, h: s },
        { group: 1, axis: null, x: a, y: 0, z: 0, w: s, d: s, h: s },        // first corner
        { group: 1, axis: "y", x: a, y: s, z: 0, w: s, d: a - s, h: s },
        { group: 1, axis: null, x: a, y: a, z: 0, w: s, d: s, h: s },        // second corner
        { group: 2, axis: "z", x: a, y: a, z: s, w: s, d: s, h: a },         // its top lands on the x bar's start
      ];

      // Cut each bar into pieces, then colour them.
      const pieces = [];
      for (const part of parts) {
        const len = part.axis === "x" ? part.w : part.axis === "y" ? part.d : part.axis === "z" ? part.h : 0;
        const count = seg === 0 || !part.axis ? 1 : Math.max(1, Math.round(len / seg));
        for (let i = 0; i < count; i++) {
          const piece = { ...part };
          if (part.axis === "x") { piece.w = len / count; piece.x = part.x + i * piece.w; }
          if (part.axis === "y") { piece.d = len / count; piece.y = part.y + i * piece.d; }
          if (part.axis === "z") { piece.h = len / count; piece.z = part.z + i * piece.h; }
          pieces.push(piece);
        }
      }

      // Pieces around the loop are colour-picked in path order so no two neighbours match.
      let last = -1;
      const boxes = pieces.map(piece => {
        let colors = base;
        if (seg > 0 && params.pieceColors) {
          let idx;
          do { idx = Math.floor(rand() * IFG.pieceHues.length); } while (idx === last);
          last = idx;
          colors = IFG.faceSet(IFG.pieceHues[idx]);
        }
        const key = piece.x + piece.w / 2 + piece.y + piece.d / 2 + piece.z + piece.h / 2;
        return {
          x: piece.x, y: piece.y, z: piece.z, w: piece.w, d: piece.d, h: piece.h,
          colors,
          depth: piece.group * 1000 + key,    // keep the groups in order, nearest-last inside each
          stroke: seg > 0,
        };
      });

      return { boxes, info: { pieces: boxes.length, arm: a, width: s } };
    },
  });
})();
