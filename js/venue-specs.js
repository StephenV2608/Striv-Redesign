// Venue layouts as plain data (meters), so a later Unity version can read the same numbers.
// Axes: origin at the center of the playing surface, floor at y = 0, x along the length,
// z across the width; the viewer stands on the +z side looking toward -z.
// Line shapes: rect {x,z,w,d} outline · line {x1,z1,x2,z2} · circle {x,z,r} ·
// arc {x,z,r,a0,a1} (radians, measured from +x toward +z) · fill {x,z,w,d,color: "primary"|"#hex"}.
// Every line is drawn `lineWidth` meters wide in the venue's `lineColor` ("primary" = school color).

const FT = 0.3048, YD = 0.9144;
const r2 = (n) => Math.round(n * 100) / 100;
const r1 = (n) => Math.round(n * 10) / 10;

function basketballLines() {
  // High-school court, 84 x 50 ft (NFHS markings).
  const L = 84 * FT, W = 50 * FT, half = L / 2;
  const lines = [
    { type: "rect", x: 0, z: 0, w: L, d: W },
    { type: "line", x1: 0, z1: -W / 2, x2: 0, z2: W / 2 },
    { type: "circle", x: 0, z: 0, r: 6 * FT }
  ];
  for (const s of [-1, 1]) {
    const base = s * half;               // this end's baseline
    const hoop = base - s * 5.25 * FT;   // basket center, 5'3" in from the baseline
    const ft = base - s * 19 * FT;       // free-throw line, 19 ft from the baseline
    lines.push({ type: "fill", x: (base + ft) / 2, z: 0, w: 19 * FT, d: 12 * FT, color: "primary" });
    lines.push({ type: "rect", x: (base + ft) / 2, z: 0, w: 19 * FT, d: 12 * FT });
    lines.push({ type: "circle", x: ft, z: 0, r: 6 * FT });
    // Three-point line: 19'9" half circle around the basket; the corner lines start 63" in from the
    // sidelines, which is exactly the arc's radius, so they run from the baseline to the basket's x.
    const r = 19.75 * FT;
    lines.push({ type: "line", x1: base, z1: r, x2: hoop, z2: r });
    lines.push({ type: "line", x1: base, z1: -r, x2: hoop, z2: -r });
    lines.push(s > 0 ? { type: "arc", x: hoop, z: 0, r, a0: Math.PI / 2, a1: 3 * Math.PI / 2 }
                     : { type: "arc", x: hoop, z: 0, r, a0: -Math.PI / 2, a1: Math.PI / 2 });
  }
  return lines;
}

function volleyballLines() {
  const L = 18, W = 9;
  return [
    { type: "fill", x: 0, z: 0, w: L, d: W, color: "primary" },
    { type: "rect", x: 0, z: 0, w: L, d: W },
    { type: "line", x1: 0, z1: -W / 2, x2: 0, z2: W / 2 },
    { type: "line", x1: -3, z1: -W / 2, x2: -3, z2: W / 2 },
    { type: "line", x1: 3, z1: -W / 2, x2: 3, z2: W / 2 }
  ];
}

function footballLines() {
  // 100-yard field plus two 10-yard end zones, 53 1/3 yards wide.
  const L = 120 * YD, W = 160 * FT, goal = 50 * YD;
  const lines = [
    { type: "fill", x: -(goal + 5 * YD), z: 0, w: 10 * YD, d: W, color: "primary" },
    { type: "fill", x: goal + 5 * YD, z: 0, w: 10 * YD, d: W, color: "primary" },
    { type: "rect", x: 0, z: 0, w: L, d: W }
  ];
  for (let yd = -50; yd <= 50; yd += 5) {
    lines.push({ type: "line", x1: yd * YD, z1: -W / 2, x2: yd * YD, z2: W / 2 });
  }
  // One-yard ticks along both sidelines and both hash marks (high-school hashes: 53'4" in from each sideline).
  const hash = W / 2 - 53.33 * FT;
  for (let yd = -49; yd <= 49; yd++) {
    if (yd % 5 === 0) continue;
    const x = yd * YD;
    for (const z of [-W / 2, W / 2]) lines.push({ type: "line", x1: x, z1: z - Math.sign(z) * 0.6, x2: x, z2: z });
    for (const z of [-hash, hash]) lines.push({ type: "line", x1: x, z1: z - 0.3, x2: x, z2: z + 0.3 });
  }
  return lines;
}

export const SCREEN_SIZES = { normal: 1, big: 1.5, huge: 2.2 };

// A gym building around a court: wall-to-wall size and ceiling height.
const GYM = { length: 36, width: 26, height: 10 };

export const VENUES = {
  basketball: {
    id: "basketball", kind: "gym", building: GYM,
    floor: { length: r2(84 * FT), width: r2(50 * FT), color: "#c8925a" },
    lineColor: "#1c1c22", lineWidth: 0.05, lines: basketballLines(),
    fixtures: ["hoops", "banners", "scoreboard"],
    viewer: { x: 0, z: r2(25 * FT) + 1.6, facing: "-z" },
    screen: { y: 6.2, z: -(GYM.width / 2) + 0.4, widthNormal: 12 },
    bleachers: { rows: 7, rowDepth: 0.8, rowRise: 0.42, sides: ["near", "far"], color: "#8a8f99" }
  },
  volleyball: {
    id: "volleyball", kind: "gym", building: GYM,
    floor: { length: 18, width: 9, color: "#c8925a" },
    lineColor: "#ffffff", lineWidth: 0.05, lines: volleyballLines(),
    fixtures: ["net", "banners", "scoreboard"],
    viewer: { x: 0, z: 4.5 + 3, facing: "-z" },
    screen: { y: 6.2, z: -(GYM.width / 2) + 0.4, widthNormal: 12 },
    bleachers: { rows: 7, rowDepth: 0.8, rowRise: 0.42, sides: ["near", "far"], color: "#8a8f99" }
  },
  football: {
    id: "football", kind: "stadium",
    floor: { length: r1(120 * YD), width: r1(160 * FT), color: "#2f7a36" },
    lineColor: "#ffffff", lineWidth: 0.1, lines: footballLines(),
    fixtures: ["goalposts", "yardNumbers", "lightTowers", "endZoneNames"],
    viewer: { x: 0, z: r2(80 * FT) + 4, facing: "-z" },
    screen: { y: 14, z: -(r2(80 * FT) + 14), widthNormal: 30 },
    bleachers: { rows: 14, rowDepth: 0.8, rowRise: 0.45, sides: ["near", "far"], color: "#9aa0aa" }
  },
  arena: {
    id: "arena", kind: "arena",
    floor: { length: 30, width: 30, color: "#1a1a22" },
    lineColor: "primary", lineWidth: 0.12,
    lines: [{ type: "circle", x: 0, z: 0, r: 6 }, { type: "circle", x: 0, z: 0, r: 11 }],
    fixtures: ["accentRing"],
    viewer: { x: 0, z: 6, facing: "-z" },
    screen: { y: 5, z: -11, widthNormal: 12 },
    bleachers: { rows: 5, rowDepth: 0.8, rowRise: 0.42, sides: ["far"], color: "#2a2a33" }
  }
};
