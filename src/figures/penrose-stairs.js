// penrose-stairs.js — a staircase that climbs forever around a loop.
//
// THE ILLUSION (hand-built, not shuffled)
//   Walk a path of cells that always climbs. In 3D it can never close up. But the screen
//   cannot tell two points apart if they differ by (k, k, k). So make the path END at
//   start + (k, k, k): the last step lands exactly where cell 0 is drawn, and the loop
//   looks closed.
//
// THE MATH (the constraints below come from this)
//   The path has four legs: +x for `longLeg` cells, +y for `longLeg`, -x for `shortLeg`,
//   -y for `shortLeg`. It ends at plan position (k, k) where k = longLeg - shortLeg.
//   It has n = 2 * (longLeg + shortLeg) cells and must climb exactly k in total, so the
//   climb per cell is k / n. Treads are `treadLength` cells long, so each riser is
//   k * treadLength / n high.

(function () {
  const loopLength = p => 2 * (p.longLeg + p.shortLeg);
  const offset = p => p.longLeg - p.shortLeg;
  const riser = p => (offset(p) * p.treadLength) / loopLength(p);

  IFG.register({
    id: "penrose-stairs",
    name: "Penrose stairs",

    // PARAMETERS: free knobs. Any value inside min/max is allowed (constraints still apply).
    params: {
      longLeg:     { type: "int",   min: 3,    max: 10, default: 6,    label: "Long legs (cells)" },
      shortLeg:    { type: "int",   min: 1,    max: 9,  default: 2,    label: "Short legs (cells)" },
      treadLength: { type: "int",   min: 1,    max: 4,  default: 2,    label: "Cells per tread" },
      thickness:   { type: "float", min: 0.15, max: 0.8, step: 0.05, default: 0.35, label: "Slab thickness" },
    },

    // CONSTRAINTS: rules that keep the output coherent. Return a message if broken, else null.
    constraints: [
      p => (p.shortLeg >= p.longLeg ? "Short legs must be shorter than long legs" : null),
      p => (loopLength(p) % p.treadLength !== 0 ? "Tread length must divide the loop length so the last riser meets the first tread" : null),
      p => (riser(p) >= 1 ? "Risers would be taller than a cell, which breaks the draw order" : null),
    ],

    // Pick a random valid set of parameters. All randomness comes from `rand`.
    randomize(rand) {
      for (let tries = 0; tries < 200; tries++) {
        const longLeg = 4 + Math.floor(rand() * 6);              // 4..9
        const shortLeg = 1 + Math.floor(rand() * (longLeg - 1)); // 1..longLeg-1
        const treadLength = 1 + Math.floor(rand() * 3);          // 1..3
        const thickness = 0.25 + Math.floor(rand() * 6) * 0.05;  // 0.25..0.50
        const candidate = IFG.resolveParams(this, { longLeg, shortLeg, treadLength, thickness });
        if (!candidate.errors.length) return candidate.params;
      }
      return IFG.resolveParams(this, {}).params;
    },

    // Turn parameters into boxes. `rand` is available for cosmetic choices.
    build(params, rand, palette) {
      const p = params;
      const n = loopLength(p);
      const jump = riser(p);

      // Plan-view path: each entry is the cell for step i. Cell n would be (k, k).
      const cells = [];
      let x = 0, y = 0;
      const legs = [[1, 0, p.longLeg], [0, 1, p.longLeg], [-1, 0, p.shortLeg], [0, -1, p.shortLeg]];
      legs.forEach(([dx, dy, count], legIndex) => {
        for (let c = 0; c < count; c++) {
          cells.push({ x, y, leg: legIndex });
          x += dx; y += dy;
        }
      });

      const boxes = cells.map((cell, i) => {
        const top = jump * Math.floor(i / p.treadLength);
        return {
          x: cell.x, y: cell.y, z: top - p.thickness,
          w: 1, d: 1, h: p.thickness,
          colors: palette.sets[cell.leg % 2],
        };
      });

      return { boxes, info: { cells: n, climbPerLoop: offset(p), riser: jump } };
    },
  });
})();
