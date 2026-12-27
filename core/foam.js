// Foam: soft particles pushed out of the vessel mouth, skinned as one smooth surface.
// 1 unit = 10 cm, 1 cubic unit = 1 litre.
export function Foam(T) {
  const MAX = 1000, VP = 0.0112, D0 = 0.265;
  const f32 = n => new Float32Array(n);
  const px = f32(MAX), py = f32(MAX), pz = f32(MAX), ox = f32(MAX), oy = f32(MAX), oz = f32(MAX);
  const vx = f32(MAX), vy = f32(MAX), vz = f32(MAX), sz = f32(MAX), big = f32(MAX), age = f32(MAX);
  const ax = f32(MAX), az = f32(MAX), at = f32(MAX), nb = new Uint8Array(MAX);
  const W = 3.85, HT = 12.7, CS = 0.36, GX = Math.ceil(2 * W / CS) + 1, GY = Math.ceil(HT / CS) + 2;
  const head = new Int32Array(GX * GX * GY), next = new Int32Array(MAX);
  const fr = new Uint8Array(MAX); let lump = { n: 0, x: 0, z: 0, v: 1 }; let n = 0, owed = 0, clock = 0, seed = 7;
  const NBX = [0], NBY = [0], NBZ = [0]; for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) for (let x = -1; x < 2; x++) if (y * 9 + z * 3 + x > 0) { NBX.push(x); NBY.push(y); NBZ.push(z); }
  let light = false, tick = 0;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const tray = { x: 3.1, z: 2.4, floor: 0.08, rim: 0.42 };
  let ves = null; // {top, mouth, rOut(y)}

  function spawn(v0) {
    if (n >= MAX) return;
    const a = rnd() * 6.2832, q = Math.sqrt(rnd()) * 0.8, i = n++, R = ves.mouth;
    const cx = Math.cos(a) * q, cz = Math.sin(a) * q;
    px[i] = cx * R; pz[i] = cz * R; py[i] = ves.top + 0.03 + rnd() * 0.08;
    const lean = 0.02 + 0.05 * rnd();
    vx[i] = cx * v0 * lean + (rnd() - 0.5) * 0.4; vz[i] = cz * v0 * lean + (rnd() - 0.5) * 0.4;
    vy[i] = v0 * (0.9 + 0.12 * rnd()); if (F.fly) { if (--lump.n < 0) { const b = rnd() * 6.2832, k = .012 + .052 * rnd(); lump = { n: 9 + rnd() * 14, x: Math.cos(b) * k, z: Math.sin(b) * k, v: .62 + .38 * Math.sqrt(rnd()) }; } vx[i] = v0 * (lump.x + cx * .012); vz[i] = v0 * (lump.z + cz * .012); vy[i] = v0 * lump.v * (.985 + .03 * rnd()); } // a fountain throws whole lumps
    big[i] = 0.82 + 0.42 * rnd(); sz[i] = 0.4 * big[i]; age[i] = 0;
    const tw = clock * 0.5; // the stripes slowly twist
    ax[i] = Math.cos(a + tw) * q; az[i] = Math.sin(a + tw) * q; at[i] = clock;
  }
  function emit(litres, v0) { owed += litres / VP; while (owed >= 1) { owed--; spawn(v0); } }

  function sub(dt) {
    const drag = Math.exp(-F.drag * dt);
    for (let i = 0; i < n; i++) {
      age[i] += dt; sz[i] = big[i] * Math.min(1, 0.4 + age[i] * 2.2);
      vy[i] -= F.g * dt; vx[i] *= drag; vy[i] *= drag; vz[i] *= drag;
      ox[i] = px[i]; oy[i] = py[i]; oz[i] = pz[i];
      px[i] += vx[i] * dt; py[i] += vy[i] * dt; pz[i] += vz[i] * dt; nb[i] = 0; fr[i] = F.fly && age[i] < F.fly && (vy[i] > 0 || py[i] > 2.4) ? 1 : 0;
    }
    for (let it = 0; it < 2; it++) {
      head.fill(-1);
      for (let i = 0; i < n; i++) {
        px[i] = Math.min(W - 0.3, Math.max(0.3 - W, px[i])); pz[i] = Math.min(W - 0.3, Math.max(0.3 - W, pz[i])); if (F.fly) { const h = Math.hypot(px[i], pz[i]); if (h > 3.5) { px[i] *= 3.5 / h; pz[i] *= 3.5 / h; } }
        py[i] = Math.min(HT - 0.4, Math.max(0.02, py[i]));
        const c = ((px[i] + W) / CS | 0) + GX * (((pz[i] + W) / CS | 0) + GX * (py[i] / CS | 0));
        next[i] = head[c]; head[c] = i;
      }
      for (let i = 0; i < n; i++) {
        const cx = (px[i] + W) / CS | 0, cz = (pz[i] + W) / CS | 0, cy = py[i] / CS | 0;
        for (let q = 0; q < 14; q++) { // own cell, then half of the neighbours: every pair is met once
          const x = cx + NBX[q], z = cz + NBZ[q], y = cy + NBY[q]; if (x < 0 || z < 0 || y < 0 || x >= GX || z >= GX || y >= GY) continue;
              for (let j = head[x + GX * (z + GX * y)]; j >= 0; j = next[j]) {
                if (!q && j <= i || fr[i] || fr[j]) continue;
                const dx = px[i] - px[j], dy = py[i] - py[j], dz = pz[i] - pz[j], d2 = dx * dx + dy * dy + dz * dz;
                const rr = D0 * 0.5 * (sz[i] + sz[j]), reach = rr * 1.3;
                if (d2 > reach * reach || d2 < 1e-9) continue;
                const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, nz = dz / d;
                const p = d < rr ? (rr - d) * 0.36 : (rr - d) * 0.07;
                px[i] += nx * p; py[i] += ny * p; pz[i] += nz * p; px[j] -= nx * p; py[j] -= ny * p; pz[j] -= nz * p;
                if (it) { // foam is stiff: neighbours drag each other along
                  let rx = (px[i] - ox[i]) - (px[j] - ox[j]), ry = (py[i] - oy[i]) - (py[j] - oy[j]), rz = (pz[i] - oz[i]) - (pz[j] - oz[j]);
                  const k = F.stiff; rx *= k; ry *= k; rz *= k;
                  px[i] -= rx; py[i] -= ry; pz[i] -= rz; px[j] += rx; py[j] += ry; pz[j] += rz;
                  if (nb[i] < 9) nb[i]++; if (nb[j] < 9) nb[j]++;
                }
              }
        }
      }
      for (let i = 0; i < n; i++) {
        const r = 0.12 * sz[i];
        // outside of the glass, and the foam plug at its mouth
        if (ves && py[i] < ves.top + r * 0.5) {
          let h = Math.hypot(px[i], pz[i]); const R = ves.rOut(py[i]) + r;
          if (h < R) {
            const up = ves.top + r * 0.5 - py[i];
            if (h < ves.mouth + 0.04 && up < 0.6) py[i] += up;
            else {
              if (h < 1e-4) { px[i] = 1e-3; h = 1e-3; }
              const k = R / h; px[i] *= k; pz[i] *= k; py[i] = oy[i] + (py[i] - oy[i]) * 0.86;
            }
          }
        }
        const inX = Math.abs(ox[i]) < tray.x, inZ = Math.abs(oz[i]) < tray.z;
        if (inX && inZ && py[i] < tray.rim) {
          px[i] = Math.min(tray.x - r, Math.max(r - tray.x, px[i])); pz[i] = Math.min(tray.z - r, Math.max(r - tray.z, pz[i]));
        }
        const fl = (inX && inZ ? tray.floor : 0) + r;
        if (py[i] < fl) { py[i] = fl; px[i] = ox[i] + (px[i] - ox[i]) * 0.3; pz[i] = oz[i] + (pz[i] - oz[i]) * 0.3; }
      }
    }
    let fast = 0;
    for (let i = 0; i < n; i++) {
      let x = (px[i] - ox[i]) / dt, y = (py[i] - oy[i]) / dt, z = (pz[i] - oz[i]) / dt;
      const hs = Math.hypot(x, z); if (hs > 3) { x *= 3 / hs; z *= 3 / hs; px[i] = ox[i] + x * dt; pz[i] = oz[i] + z * dt; } // foam is light: it flops, it doesn't shoot sideways
      if (F.fly && !fr[i]) { const w = Math.exp(-7 * dt); x *= w; z *= w; if (y > .4) y = .4; } // it lands with a flop
      const s = Math.hypot(x, y, z), k = (s > 30 ? 30 / s : 1) * (1 - nb[i] * 0.007);
      vx[i] = x * k; vy[i] = y * k; vz[i] = z * k; if (s > 0.35) fast++;
    }
    F.moving = fast;
  }

  // ---- skin (surface nets) ----
  const NX = 64, NY = 105, SX = NX, SXY = NX * NX, V = NX * NX * NY; let H = 0.122, X0 = -NX * H / 2;
  const D = f32(V), A = f32(V), B = f32(V), C = f32(V), vid = new Int32Array(V);
  const MV = 70000, pos = f32(MV * 3), nor = f32(MV * 3), fo = f32(MV * 3), oc = f32(MV), idx = new Uint32Array(MV * 6);
  const geo = new T.BufferGeometry();
  for (const [k, a] of [['position', pos], ['normal', nor], ['foam', fo]]) geo.setAttribute(k, new T.BufferAttribute(a, 3).setUsage(T.DynamicDrawUsage));
  geo.setAttribute('occ', new T.BufferAttribute(oc, 1).setUsage(T.DynamicDrawUsage)); geo.setIndex(new T.BufferAttribute(idx, 1).setUsage(T.DynamicDrawUsage));
  geo.boundingSphere = new T.Sphere(new T.Vector3(0, 6, 0), 12); geo.setDrawRange(0, 0);
  let bx = null;
  const at3 = (x, y, z) => x + SX * z + SXY * y;
  function skin(shrink = 1) {
    if (light && shrink === 1 && n > 60 && tick++ % 2) return; // slower computers refresh the surface every other frame
    if (bx) for (let y = bx[1]; y <= bx[4]; y++) for (let z = bx[2]; z <= bx[5]; z++) {
      const a = at3(bx[0], y, z), b = at3(bx[3], y, z) + 1; D.fill(0, a, b); A.fill(0, a, b); B.fill(0, a, b); C.fill(0, a, b);
    }
    bx = null; if (!n || shrink <= 0.02) { geo.setDrawRange(0, 0); return; }
    bx = [NX, NY, NX, 0, 0, 0];
    for (let i = 0; i < n; i++) {
      const R = 0.38 * Math.sqrt(sz[i]) * shrink * (F.fly ? 1.22 : 1), R2 = R * R, gx = (px[i] - X0) / H, gy = py[i] / H + 1, gz = (pz[i] - X0) / H, g = R / H;
      const x0 = Math.max(1, Math.ceil(gx - g)), x1 = Math.min(NX - 2, Math.floor(gx + g)), y0 = Math.max(1, Math.ceil(gy - g)), y1 = Math.min(NY - 2, Math.floor(gy + g)), z0 = Math.max(1, Math.ceil(gz - g)), z1 = Math.min(NX - 2, Math.floor(gz + g));
      if (x0 < bx[0]) bx[0] = x0; if (y0 < bx[1]) bx[1] = y0; if (z0 < bx[2]) bx[2] = z0; if (x1 > bx[3]) bx[3] = x1; if (y1 > bx[4]) bx[4] = y1; if (z1 > bx[5]) bx[5] = z1;
      for (let y = y0; y <= y1; y++) { const dy = (y - gy) * H, ey = dy * dy;
        for (let z = z0; z <= z1; z++) { const dz = (z - gz) * H, ez = ey + dz * dz; if (ez > R2) continue;
          for (let x = x0, c = at3(x0, y, z); x <= x1; x++, c++) { const dx = (x - gx) * H, e = 1 - (ez + dx * dx) / R2; if (e <= 0) continue;
            const w = e * e; D[c] += w; A[c] += w * ax[i]; B[c] += w * az[i]; C[c] += w * at[i]; } } }
    }
    bx[0]--; bx[1]--; bx[2]--; bx[3]++; bx[4]++; bx[5]++;
    const ISO = 0.4; let nv = 0, ni = 0;
    const cor = [0, 1, SX, SX + 1, SXY, SXY + 1, SXY + SX, SXY + SX + 1];
    const quad = (s, a, b, c, d) => { if (s) { idx[ni++] = a; idx[ni++] = b; idx[ni++] = c; idx[ni++] = a; idx[ni++] = c; idx[ni++] = d; } else { idx[ni++] = a; idx[ni++] = c; idx[ni++] = b; idx[ni++] = a; idx[ni++] = d; idx[ni++] = c; } };
    for (let y = bx[1]; y < bx[4]; y++) for (let z = bx[2]; z < bx[5]; z++) for (let x = bx[0], c = at3(x, y, z); x < bx[3]; x++, c++) {
      let m = 0; for (let k = 0; k < 8; k++) if (D[c + cor[k]] > ISO) m |= 1 << k;
      if (m === 0 || m === 255 || nv >= MV - 1) continue;
      let sx = 0, sy = 0, sz_ = 0, cnt = 0;
      for (let k = 0; k < 8; k++) for (let b = 1; b < 8; b <<= 1) { if (k & b) continue; const j = k | b; if (((m >> k) ^ (m >> j)) & 1) {
        const da = D[c + cor[k]], t = (ISO - da) / (D[c + cor[j]] - da);
        sx += (k & 1) + (b === 1 ? t : 0); sz_ += (k >> 1 & 1) + (b === 2 ? t : 0); sy += (k >> 2 & 1) + (b === 4 ? t : 0); cnt++; } }
      const q = nv * 3; pos[q] = X0 + (x + sx / cnt) * H; pos[q + 1] = (y - 1 + sy / cnt) * H; pos[q + 2] = X0 + (z + sz_ / cnt) * H;
      const d = k => D[c + cor[k]];
      let gx = d(0) + d(2) + d(4) + d(6) - d(1) - d(3) - d(5) - d(7), gz = d(0) + d(1) + d(4) + d(5) - d(2) - d(3) - d(6) - d(7), gy = d(0) + d(1) + d(2) + d(3) - d(4) - d(5) - d(6) - d(7);
      const l = Math.hypot(gx, gy, gz) || 1; nor[q] = gx / l; nor[q + 1] = gy / l; nor[q + 2] = gz / l;
      let w = 1e-6, a = 0, b = 0, e = 0; for (let k = 0; k < 8; k++) { const o = c + cor[k]; w += D[o]; a += A[o]; b += B[o]; e += C[o]; }
      { const l1 = 2.1, l2 = 4.2, ux = nor[q], uy = nor[q + 1], uz = nor[q + 2], X = x + sx / cnt, Y = y + sy / cnt, Z = z + sz_ / cnt, f = s => { const i = Math.round(X + ux * s), j = Math.round(Y + uy * s), k = Math.round(Z + uz * s); return i < 0 || j < 0 || k < 0 || i >= NX || j >= NY || k >= NX ? 0 : D[at3(i, j, k)]; }; oc[nv] = Math.min(1, f(l1) * 1.15 + f(l2) * .55); } fo[q] = a / w; fo[q + 1] = b / w; fo[q + 2] = e / w; vid[c] = nv++;
      const s0 = m & 1;
      if (((m >> 1) & 1) !== s0 && y > bx[1] && z > bx[2]) quad(s0, vid[c - SXY - SX], vid[c - SX], vid[c], vid[c - SXY]);
      if (((m >> 4) & 1) !== s0 && x > bx[0] && z > bx[2]) quad(s0, vid[c - 1 - SX], vid[c - 1], vid[c], vid[c - SX]);
      if (((m >> 2) & 1) !== s0 && x > bx[0] && y > bx[1]) quad(s0, vid[c - 1 - SXY], vid[c - SXY], vid[c], vid[c - 1]);
    }
    for (const k of ['position', 'normal', 'foam']) { const a = geo.attributes[k]; a.clearUpdateRanges(); a.addUpdateRange(0, nv * 3); a.needsUpdate = true; }
    { const a = geo.attributes.occ; a.clearUpdateRanges(); a.addUpdateRange(0, nv); a.needsUpdate = true; } geo.index.clearUpdateRanges(); geo.index.addUpdateRange(0, ni); geo.index.needsUpdate = true; geo.setDrawRange(0, ni);
  }

  const F = {
    geo, tray, moving: 0, g: 13, drag: 1.1, stiff: .13, fly: 0, // fly: for this many seconds new foam sails through the air in loose blobs instead of pushing its neighbours (a fountain) // gravity and air: weaker on the Moon
    get count() { return n; }, get full() { return n >= MAX; },
    vessel(v) { ves = v; },
    cell(h) { H = h; X0 = -NX * H / 2; }, // finer cells for small shapes
    put(x, y, z, s, when = 0) { if (n >= MAX) return false; const i = n++; px[i] = x; py[i] = y; pz[i] = z; sz[i] = big[i] = s; vx[i] = vy[i] = vz[i] = ax[i] = az[i] = 0; age[i] = 9; at[i] = when; return true; }, // a blob that stays where it is put
    clear() { n = 0; owed = 0; clock = 0; seed = 1 + (Math.random() * 1e6 | 0); },
    step(dt, litres, v0) { const k = Math.max(1, Math.ceil(dt * (light ? 60 : 120) - 0.01)); for (let i = 0; i < k; i++) { clock += dt / k; if (litres) emit(litres / k, v0); if (n) sub(dt / k); } },
    save() { const o = f32(n * 7); for (let i = 0; i < n; i++) o.set([px[i], py[i], pz[i], sz[i], ax[i], az[i], at[i]], i * 7); return o; }, load(o) { n = o.length / 7; owed = 0; for (let i = 0; i < n; i++) { const q = i * 7; px[i] = o[q]; py[i] = o[q + 1]; pz[i] = o[q + 2]; sz[i] = big[i] = o[q + 3]; ax[i] = o[q + 4]; az[i] = o[q + 5]; at[i] = o[q + 6]; vx[i] = vy[i] = vz[i] = 0; age[i] = 9; } }, // one moment of the foam, to turn time back
    skin, set light(v) { light = v; H = v ? 0.165 : 0.122; X0 = -NX * H / 2; }, // coarser and cheaper, for slower computers
    wipe(x, z, r) { // rub out foam under the sponge
      let k = 0; for (let i = 0; i < n; i++) if (Math.hypot(px[i] - x, pz[i] - z) < r) { sz[i] -= 0.2; if (sz[i] < 0.15) { n--; k++; for (const a of [px, py, pz, ox, oy, oz, vx, vy, vz, sz, big, age, ax, az, at]) a[i] = a[n]; i--; } else { big[i] = sz[i]; age[i] = 9; } }
      return k; },
    top() { const b = new Array(12).fill(0); for (let i = 0; i < n; i++) { const y = py[i]; if (y > b[11]) { let k = 11; while (k > 0 && b[k - 1] < y) { b[k] = b[k - 1]; k--; } b[k] = y; } } return n > 12 ? b[11] + 0.14 : 0; }
  };
  return F;
}
