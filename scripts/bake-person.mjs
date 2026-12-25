// Turns scripts/samurai.webp into coloured dots with depth: node scripts/bake-person.mjs
// Output per file: position int16 x3 (1 = 2.1 units), normal int8 x3, colour uint8 x3,
// role uint8 (0..200 = how much the dot follows the head, 255 = scenery).
import fs from "node:fs";
import sharp from "sharp";
import { FIGURES } from "../components/figures.js";

const root = new URL("../", import.meta.url);
const RANGE = 2.1, SCALE = 377; // picture pixels per unit
const CENTRE = 637, TOP = 377; // picture pixel that lands on (0, 0)
const { hypot, abs, min, max, sqrt, floor } = Math;
const clamp = (x) => min(1, max(0, x));
const ease = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// --- the picture: a page design, so its lettering and buttons are masked out below
const file = sharp(new URL("scripts/samurai.webp", root).pathname).removeAlpha();
const { width: W, height: H } = await file.metadata();
const raw = await file.raw().toBuffer();
const BOTTOM = 743; // last row of the drawing
// buttons that sit on the arm: filled from the rows above and below
for (let y = 624; y < 679; y++) for (let x = 290; x < 399; x++) for (let c = 0; c < 3; c++) {
  const t = (y - 623) / 56;
  raw[(y * W + x) * 3 + c] = raw[(623 * W + x) * 3 + c] * (1 - t) + raw[(679 * W + x) * 3 + c] * t;
}
const colour = (x, y) => {
  const X = min(W - 1.001, max(0, x)), Y = min(BOTTOM, max(0, y)), i = floor(X), j = floor(Y), u = X - i, v = Y - j;
  return [0, 1, 2].map((c) => {
    const at = (a, b) => raw[(b * W + a) * 3 + c];
    return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v;
  });
};
const shine = (x, y) => { const [r, g, b] = colour(x, y); return (0.3 * r + 0.59 * g + 0.11 * b) / 255; };
// lettering and controls of the design: [x0, y0, x1, y1]
const PRINT = [[0, 0, 1275, 64], [0, 176, 284, 315], [762, 176, 1275, 356], [0, 362, 320, 592], [0, 622, 292, 680], [1118, 380, 1275, 440], [1138, 655, 1275, 705]];
const printed = (x, y) => PRINT.some(([a, b, c, d]) => x > a && x < c && y > b && y < d)
  || (x < 364 && y > 180 && y < 296 && max(shine(x, y), shine(x - 4, y), shine(x + 4, y), shine(x, y - 4), shine(x, y + 4)) > 0.42);

// --- outline of the samurai, traced on the picture
const OUTLINE = [[493, 68], [520, 81], [550, 95], [566, 99], [580, 107], [583, 112], [576, 113], [578, 121], [592, 118], [610, 120], [630, 128], [650, 138], [663, 152], [675, 155], [684, 135], [688, 122], [678, 112], [682, 108], [695, 114], [715, 113], [743, 122], [720, 133], [707, 147], [695, 170], [682, 197], [677, 207], [679, 230], [685, 227], [710, 216], [718, 240], [730, 270], [700, 281], [690, 284], [697, 298], [702, 310], [715, 317], [721, 326], [745, 324], [770, 332], [790, 352], [810, 375], [830, 386], [836, 404], [855, 424], [863, 441], [878, 456], [888, 480], [905, 500], [917, 519], [917, 533], [908, 535], [890, 523], [866, 517], [872, 560], [882, 592], [893, 618], [900, 645], [898, 670], [893, 700], [889, 746], [316, 746], [334, 703], [350, 678], [366, 673], [385, 660], [385, 628], [372, 624], [354, 620], [357, 604], [370, 568], [378, 545], [372, 526], [380, 498], [395, 465], [403, 440], [416, 424], [410, 405], [404, 388], [412, 378], [440, 377], [458, 376], [475, 364], [490, 354], [470, 342], [452, 331], [444, 321], [453, 311], [470, 288], [488, 256], [478, 243], [465, 233], [464, 225], [480, 200], [496, 181], [487, 178], [490, 160], [505, 140], [525, 128], [549, 123], [532, 104], [510, 84]];
const CAPE = [[872, 470], [905, 476], [950, 520], [1000, 516], [1060, 510], [1080, 560], [1060, 588], [1110, 556], [1200, 550], [1248, 570], [1240, 600], [1190, 635], [1150, 668], [1120, 690], [1140, 746], [885, 746], [900, 640], [870, 520]];
const HEAD = [[493, 68], [566, 99], [583, 110], [610, 120], [663, 152], [684, 135], [678, 110], [743, 122], [682, 197], [710, 216], [730, 270], [690, 284], [690, 304], [655, 318], [620, 326], [590, 330], [545, 338], [500, 345], [444, 321], [488, 256], [464, 228], [496, 181], [505, 140], [549, 123]];
const inside = (shape, x, y) => {
  let hit = false;
  for (let i = 0, j = shape.length - 1; i < shape.length; j = i++) {
    const [ax, ay] = shape[i], [bx, by] = shape[j];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) hit = !hit;
  }
  return hit;
};

// --- maps over the picture
const PAD = 0, HH = H;
const map = (fn) => { const m = new Float32Array(W * HH); for (let y = 0; y < HH; y++) for (let x = 0; x < W; x++) m[y * W + x] = fn(x, y - PAD); return m; };
const at = (m, x, y) => {
  x = min(W - 1.001, max(0, x)); y = min(HH - 1.001, max(0, y + PAD));
  const X = floor(x), Y = floor(y), u = x - X, v = y - Y, i = Y * W + X;
  return (m[i] * (1 - u) + m[i + 1] * u) * (1 - v) + (m[i + W] * (1 - u) + m[i + W + 1] * u) * v;
};
const blur = (m, r, weight) => { // three box passes; `weight` keeps the background out
  let a = weight ? m.map((v, i) => v * weight[i]) : m, b = weight ?? null;
  const pass = (s, dx, dy) => map((x, y) => { let t = 0, n = 0; for (let k = -r; k <= r; k++) { const X = x + k * dx, Y = y + PAD + k * dy; if (X >= 0 && X < W && Y >= 0 && Y < HH) { t += s[Y * W + X]; n++; } } return t / n; });
  for (let k = 0; k < 2; k++) { a = pass(pass(a, 1, 0), 0, 1); if (b) b = pass(pass(b, 1, 0), 0, 1); }
  return b ? a.map((v, i) => v / max(b[i], 1e-4)) : a;
};

const shape = (x, y) => inside(OUTLINE, x, y) || (inside(CAPE, x, y) && shine(x, y) > 0.055);
const body = map((x, y) => +shape(x, y));
const head = blur(map((x, y) => +inside(HEAD, x, y)), 3);
// depth: rounded masses [x, y, radius x, radius y, base, bulge], then fine relief from light and shade
const MASSES = [[610, 580, 330, 330, 0, 0.1], [545, 560, 175, 220, 0.05, 0.16], [585, 210, 140, 130, 0.08, 0.2], [626, 268, 52, 66, 0.16, 0.13], [640, 165, 46, 48, 0.22, 0.09], [512, 216, 62, 56, 0.12, 0.13], [570, 365, 170, 62, 0.1, 0.13], [785, 430, 140, 115, 0.08, 0.18], [855, 670, 62, 100, 0.12, 0.15], [610, 615, 60, 60, 0.2, 0.06], [470, 670, 60, 60, 0.18, 0.06]];
const mass = map((x, y) => {
  let z = inside(OUTLINE, x, y) ? 0 : -0.06;
  for (const [cx, cy, rx, ry, base, bulge] of MASSES) { const r = hypot((x - cx) / rx, (y - cy) / ry); if (r < 1) z = max(z, base * ease(1, 0.75, r) + bulge * sqrt(1 - r * r)); }
  return z;
});
const luma = map(shine);
const broad = blur(mass, 9, body), fine = blur(luma, 1, body), around = blur(luma, 9, body);
const depth = broad.map((z, i) => z + 0.07 * max(-0.3, min(0.3, fine[i] - around[i])));

let seed = 11;
const rnd = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const place = (x, y, z) => [(x - CENTRE) / SCALE, (TOP - y) / SCALE, z];

function bake(outFile, pitch) {
  const points = [];
  const step = pitch * SCALE;
  for (let y = 60; y < BOTTOM; y += step) for (let x = 300; x < W - 1; x += step) {
    if (!shape(x, y)) continue;
    const dx = (at(depth, x + 2, y) - at(depth, x - 2, y)) * SCALE / 4, dy = (at(depth, x, y + 2) - at(depth, x, y - 2)) * SCALE / 4;
    const l = hypot(dx, dy, 1);
    points.push({ p: place(x, y, at(depth, x, y)), n: [-dx / l, dy / l, 1 / l], c: colour(x, y), role: Math.round(clamp(at(head, x, y)) * 200) });
  }
  // flying dust, without the painted circle: the brighter the picture, the more dots
  for (let y = 64; y < BOTTOM; y += step) for (let x = 120; x < W - 1; x += step) {
    if (shape(x, y) || printed(x, y)) continue;
    const l = shine(x, y);
    if (x < 490 && y < 145) continue;
    const left = 335 - 60 * ease(320, 500, y); // fades out where the circle was
    if (rnd() > (l - 0.05) * 3.2 * ease(left, left + 80, x)) continue;
    points.push({ p: place(x, y, -0.12 - 0.1 * rnd()), n: [0, 0, 1], c: colour(x, y).map((v) => min(255, v * 1.5)), role: 255 });
  }
  for (let i = points.length - 1; i > 0; i--) { const j = (rnd() * (i + 1)) | 0; [points[i], points[j]] = [points[j], points[i]]; }
  const count = points.length;
  const buffer = new ArrayBuffer(count * 13);
  const position = new Int16Array(buffer, 0, count * 3), normal = new Int8Array(buffer, count * 6, count * 3);
  const rgb = new Uint8Array(buffer, count * 9, count * 3), role = new Uint8Array(buffer, count * 12, count);
  points.forEach(({ p, n, c, role: r }, i) => {
    for (let k = 0; k < 3; k++) { position[i * 3 + k] = Math.round((p[k] / RANGE) * 32767); normal[i * 3 + k] = Math.round(n[k] * 127); rgb[i * 3 + k] = Math.round(c[k]); }
    role[i] = r;
  });
  fs.writeFileSync(new URL(outFile, root), new Uint8Array(buffer));
  console.log(outFile, count, `${Math.round(buffer.byteLength / 1024)} KB`);
}
for (const { url, pitch } of Object.values(FIGURES)) bake(`public${url}`, pitch);
