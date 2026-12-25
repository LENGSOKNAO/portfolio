const { abs, hypot, max } = Math;

const noise = (x, y, z, k) => {
  const v = Math.sin(x * 1271.3 + y * 3117.7 + z * 741.9 + k * 71.7) * 43758.5453;
  return v - Math.floor(v);
};

/**
 * Covers a surface with blocks on a 3D grid, `pitch` apart: every grid cell the
 * surface passes through gives one block. `keep(normal)` can skip hidden sides.
 */
export function blocks(sdf, [x0, y0, z0, x1, y1, z1], pitch, keep = () => true) {
  const out = [];
  const e = pitch * 0.12;
  const step = pitch * 4;
  // off-centre, so flat faces never land exactly between two cells
  x0 -= pitch * 0.318; y0 -= pitch * 0.318; z0 -= pitch * 0.318;
  for (let X = x0; X < x1; X += step) for (let Y = y0; Y < y1; Y += step) for (let Z = z0; Z < z1; Z += step) {
    if (abs(sdf(X + step / 2, Y + step / 2, Z + step / 2)) > step) continue;
    for (let i = 0; i < 64; i++) {
      const cx = X + ((i & 3) + 0.5) * pitch, cy = Y + (((i >> 2) & 3) + 0.5) * pitch, cz = Z + ((i >> 4) + 0.5) * pitch;
      if (abs(sdf(cx, cy, cz)) > pitch) continue;
      let x = cx, y = cy, z = cz, nx, ny, nz;
      for (let pass = 0; pass < 3; pass++) {
        nx = sdf(x + e, y, z) - sdf(x - e, y, z);
        ny = sdf(x, y + e, z) - sdf(x, y - e, z);
        nz = sdf(x, y, z + e) - sdf(x, y, z - e);
        const l = hypot(nx, ny, nz) || 1;
        nx /= l; ny /= l; nz /= l;
        const d = sdf(x, y, z);
        x -= nx * d; y -= ny * d; z -= nz * d;
      }
      if (max(abs(x - cx), abs(y - cy), abs(z - cz)) > pitch * 0.5 || !keep([nx, ny, nz])) continue;
      // nudged along the surface, so rows wander and neighbours clump
      const j = [cx, cy, cz].map((_, k) => (noise(cx, cy, cz, k) - 0.5) * pitch * 0.07);
      const off = j[0] * nx + j[1] * ny + j[2] * nz;
      out.push([x + j[0] - nx * off, y + j[1] - ny * off, z + j[2] - nz * off, nx, ny, nz]);
    }
  }
  return out;
}
