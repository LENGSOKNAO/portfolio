/*
 * The service icons, written as signed distance functions and covered in
 * blocks. Units: the viewport is 2 tall, y up, z to the viewer.
 */
import { blocks } from "./blocks";

const { hypot, min, max, abs } = Math;

const box = (x, y, z, hx, hy, hz, r) => {
  const a = abs(x) - hx + r, b = abs(y) - hy + r, c = abs(z) - hz + r;
  return hypot(max(a, 0), max(b, 0), max(c, 0)) + min(max(a, b, c), 0) - r;
};

// Each icon returns a distance and leaves `purple` at 1 on its accented parts.
let best = 9, purple = 0;
const add = (d, accent = 0) => { if (d < best) { best = d; purple = accent; } };
const cut = (d) => { best = max(best, -d); };
const bar = (x, y, z, ax, ay, bx, by, cz, r) => {
  const dx = bx - ax, dy = by - ay;
  const t = min(1, max(0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
  return hypot(x - ax - dx * t, y - ay - dy * t, z - cz) - r;
};
const disc = (x, y, z, r, h) => { // facing the viewer
  const a = hypot(x, y) - r, b = abs(z) - h;
  return hypot(max(a, 0), max(b, 0)) + min(max(a, b), 0);
};

// raised rectangle on a screen: centre, half size
const tile = (x, y, z, cx, cy, hx, hy, top, accent = 0) => add(box(x - cx, y - cy, z - top / 2, hx, hy, top / 2 + 0.01, min(hx, hy, 0.02)), accent);
const dot = (x, y, z, cx, cy, r, top, accent = 0) => add(disc(x - cx, y - cy, z - top / 2, r, top / 2 + 0.01), accent);

// Web: desktop computer with a web page open
function computer(x, y, z) {
  best = 9;
  const v = y - 0.17;
  add(box(x, v, z, 0.84, 0.53, 0.045, 0.045));
  add(box(x, y + 0.5, z, 0.12, 0.135, 0.03, 0.02)); // stand
  add(box(x, y + 0.64, z - 0.02, 0.32, 0.025, 0.2, 0.024));
  if (z < 0) return best;
  z -= 0.03;
  best = max(best, -box(x, v - 0.045, z - 0.03, 0.785, 0.43, 0.03, 0.02)); // screen
  if (v < -0.38) dot(x, v, z, 0, -0.455, 0.025, 0.03, 1); // power light
  if (v > 0.24) {
    for (const cx of [-0.7, -0.61, -0.52]) dot(x, v, z, cx, 0.395, 0.03, 0.035, 1);
    tile(x, v, z, 0.13, 0.395, 0.54, 0.036, 0.025); // address bar
  }
  const side = abs(x), c = v + 0.02;
  add(min(bar(side, c, z, 0.27, 0.22, 0.51, 0, 0.045, 0.052), bar(side, c, z, 0.27, -0.22, 0.51, 0, 0.045, 0.052)), 1); // </>
  add(bar(x, c, z, -0.09, -0.26, 0.09, 0.26, 0.045, 0.052), 1);
  return best;
}

// Backend: admin dashboard (menu, figures, chart, table) with its database in front
const CHART = [0.1, 0.17, 0.13, 0.23, 0.18, 0.28, 0.24];
function dashboard(x, y, z) {
  best = 9;
  z += 0.12;
  const v = y - 0.08;
  add(box(x, v, z, 0.84, 0.58, 0.04, 0.05));
  // database
  const dx = x - 0.6, dy = y + 0.4, dz = z - 0.36;
  const round = hypot(dx, dz);
  for (const cy of [0.2, 0, -0.2]) {
    const a = round - 0.225, b = abs(dy - cy) - 0.055;
    add(hypot(max(a, 0), max(b, 0)) + min(max(a, b), 0) - 0.025);
    if (z > 0.36) add(hypot(x - 0.46, dy - cy, dz - 0.205) - 0.026, 1);
  }
  add(max(round - 0.2, abs(dy) - 0.2), 1); // purple core between the discs
  if (z < 0 || z > 0.2) return best;
  z -= 0.027;
  best = max(best, -box(x, v, z - 0.03, 0.79, 0.53, 0.03, 0.02));
  if (x < -0.36) {
    tile(x, v, z, -0.62, 0, 0.14, 0.5, 0.018); // menu
    dot(x, v, z, -0.7, 0.4, 0.035, 0.05, 1);
    tile(x, v, z, -0.6, 0.4, 0.055, 0.016, 0.04);
    for (let i = 0; i < 6; i++) {
      const cy = 0.26 - i * 0.11;
      if (i === 1) tile(x, v, z, -0.62, cy, 0.12, 0.04, 0.035, 1);
      dot(x, v, z, -0.7, cy, 0.018, 0.05);
      tile(x, v, z, -0.6, cy, 0.06, 0.011, 0.05);
    }
  }
  if (x > -0.52) {
    if (v > 0.18) for (const cx of [-0.25, 0.145, 0.54]) { // key figures
      tile(x, v, z, cx, 0.38, 0.175, 0.105, 0.022);
      tile(x, v, z, cx - 0.06, 0.43, 0.075, 0.011, 0.04);
      tile(x, v, z, cx - 0.04, 0.36, 0.095, 0.028, 0.045, cx > 0 && cx < 0.2 ? 1 : 0);
    }
    if (v < 0.34 && v > -0.3) {
      tile(x, v, z, -0.03, 0.02, 0.395, 0.215, 0.018); // chart
      CHART.forEach((h, i) => tile(x, v, z, -0.345 + i * 0.105, -0.155 + h / 2, 0.033, h / 2, 0.06, i % 2));
      tile(x, v, z, 0.56, 0.02, 0.155, 0.215, 0.018);
      add(hypot(hypot(x - 0.56, v - 0.05) - 0.085, z - 0.025) - 0.028, x > 0.56 || v > 0.05 ? 1 : 0); // ring
    }
    if (v < -0.16) for (const cy of [-0.28, -0.37, -0.46]) { // table
      tile(x, v, z, 0.0, cy, 0.425, 0.034, 0.018);
      dot(x, v, z, -0.36, cy, 0.018, 0.04);
      tile(x, v, z, -0.2, cy, 0.1, 0.01, 0.035);
      tile(x, v, z, 0.06, cy, 0.08, 0.01, 0.035);
      tile(x, v, z, 0.28, cy, 0.05, 0.018, 0.035, 1);
    }
  }
  return best;
}

// Mobile: a phone with its app icons
function phone(x, y, z) {
  best = 9;
  add(box(x, y, z, 0.42, 0.84, 0.06, 0.055));
  add(box(x - 0.42, y - 0.3, z, 0.018, 0.1, 0.02, 0.012)); // side buttons
  add(box(x + 0.42, y - 0.4, z, 0.018, 0.06, 0.02, 0.012));
  add(box(x + 0.42, y - 0.22, z, 0.018, 0.09, 0.02, 0.012));
  if (z < 0) return best;
  z -= 0.04;
  best = max(best, -box(x, y, z - 0.04, 0.38, 0.8, 0.04, 0.035)); // screen
  if (y > 0.6) tile(x, y, z, 0, 0.72, 0.1, 0.028, 0.035); // camera
  if (y > -0.45) for (let i = 0; i < 12; i++) { // app icons, a few in purple
    const cx = ((i % 3) - 1) * 0.235, cy = 0.5 - Math.floor(i / 3) * 0.245;
    add(box(x - cx, y - cy, z - 0.02, 0.085, 0.085, 0.03, 0.028), i === 1 || i === 5 || i === 6 ? 1 : 0);
  }
  if (y < -0.4) {
    tile(x, y, z, 0, -0.59, 0.34, 0.11, 0.02); // dock
    for (const cx of [-0.225, 0, 0.225]) add(box(x - cx, y + 0.59, z - 0.03, 0.075, 0.075, 0.03, 0.028), 1);
    tile(x, y, z, 0, -0.755, 0.12, 0.01, 0.03);
  }
  return best;
}

function random(seed) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Exactly `count` blocks: spares sit on top of others, and the grid coarsens if there are too many. */
function sample(sdf, bounds, count, pitch, seed) {
  // a rough pass tells how far apart `count` blocks have to be
  const rough = 0.02;
  pitch = Math.max(pitch, rough * Math.sqrt(blocks(sdf, bounds, rough).length / count) * 1.01);
  let found = blocks(sdf, bounds, pitch);
  while (found.length > count) found = blocks(sdf, bounds, (pitch *= Math.sqrt(found.length / count) * 1.004));
  const r = random(seed);
  for (let i = found.length - 1; i > 0; i--) { const j = (r() * (i + 1)) | 0; [found[i], found[j]] = [found[j], found[i]]; }
  const position = new Float32Array(count * 3);
  const normal = new Float32Array(count * 3);
  const accent = new Uint8Array(count);
  for (let i = 0; i < count; i++) {
    const p = found[i % found.length];
    position.set(p.slice(0, 3), i * 3);
    normal.set(p.slice(3), i * 3);
    sdf(p[0], p[1], p[2]);
    accent[i] = purple * 255;
  }
  return { position, normal, accent, pitch };
}

/** Shapes 1, 2 and 3; shape 0 is the figure (scripts/bake-person.mjs). */
export const SHAPES = [
  (n, pitch) => sample(computer, [-0.9, -0.72, -0.24, 0.9, 0.74, 0.26], n, pitch, 5),
  (n, pitch) => sample(dashboard, [-0.88, -0.72, -0.2, 0.88, 0.7, 0.54], n, pitch, 7),
  (n, pitch) => sample(phone, [-0.5, -0.88, -0.1, 0.5, 0.88, 0.16], n, pitch, 9),
];
