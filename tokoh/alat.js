// Alat bikin bentuk: semua tokoh dirakit dari potongan yang ditarik antar penampang (loft), pipa, dan pelat.
import { BufferGeometry, Float32BufferAttribute, Vector3, Matrix4, Matrix3, Quaternion, Euler, CatmullRomCurve3, Shape, ExtrudeGeometry, LatheGeometry, Vector2, Mesh } from 'three';
export const PI = Math.PI, sin = Math.sin, cos = Math.cos, jepit = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), halus = (a, b, x) => { x = jepit((x - a) / (b - a)); return x * x * (3 - 2 * x); }, lerp = (a, b, t) => a + (b - a) * t;
const Q = .74, mt = (n, m = 6) => Math.max(m, Math.round(n * Q)); // mutu: jumlah segi, dipangkas biar enteng di HP
const tanda = Math.sign, mut = Math.abs;
const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
const sela = (K, n) => { const o = [], L = K.length - 1; for (let i = 0; i < L; i++) for (let j = 0; j < n; j++) o.push(K[i].map((_, k) => cr(K[Math.max(0, i - 1)][k], K[i][k], K[i + 1][k], K[Math.min(L, i + 2)][k], j / n))); o.push(K[L].slice()); return o; };
export const jadi = (pos, uv, idx, jahit) => {
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  if (jahit) { const n = g.attributes.normal; for (const [a, b] of jahit) { const v = new Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); } }
  return g;
};
// Penampang: [y, rx, rz depan, rz belakang, geser x, geser z, kotaknya (2 = bulat)]. Dari bawah ke atas atau sebaliknya sama aja.
export const loft = (K, { seg = 22, sub = 4, tutup = [1, 1], ubah, busur } = {}) => { seg = mt(seg, 10); if (sub > 2) sub = Math.max(2, Math.round(sub * Q));
  const k = sela(K.map(([y, rx, f = rx, b = f, x = 0, z = 0, n = 2]) => [y, rx, f, b, x, z, n]), sub), R = k.length, pos = [], uv = [], idx = [], jahit = [], naik = K[K.length - 1][0] > K[0][0], [a0, a1] = busur || [0, 2 * PI];
  k.forEach(([y, rx, f, b, x, z, n], i) => { for (let j = 0; j <= seg; j++) { const a = a0 + (a1 - a0) * j / seg, c = cos(a), s = sin(a), e = 2 / Math.max(.6, n); let p = [x + Math.max(0, rx) * tanda(c) * mut(c) ** e, y, z + Math.max(0, s > 0 ? f : b) * tanda(s) * mut(s) ** e]; if (ubah) p = ubah(p, a, i / (R - 1)) || p; pos.push(...p); uv.push(j / seg, i / (R - 1)); } if (!busur) jahit.push([i * (seg + 1), i * (seg + 1) + seg]); });
  for (let i = 0; i < R - 1; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + 1, c = a + seg + 1, d = c + 1; naik ? idx.push(a, c, b, b, c, d) : idx.push(a, b, c, b, d, c); }
  const g = jadi(pos, uv, idx, jahit); g.userData.seg = seg;
  if (busur) return g;
  const P = [...g.attributes.position.array], N = [...g.attributes.normal.array], U = [...uv], X = [...idx];
  [[0, naik ? -1 : 1], [R - 1, naik ? 1 : -1]].forEach(([i, ny], q) => { if (!tutup[q]) return; const o = P.length / 3; let cx = 0, cy = 0, cz = 0; for (let j = 0; j < seg; j++) { const s = 3 * (i * (seg + 1) + j); cx += P[s]; cy += P[s + 1]; cz += P[s + 2]; P.push(P[s], P[s + 1], P[s + 2]); N.push(0, ny, 0); U.push(.5, .5); } P.push(cx / seg, cy / seg, cz / seg); N.push(0, ny, 0); U.push(.5, .5); for (let j = 0; j < seg; j++) { const a = o + j, b = o + (j + 1) % seg; ny > 0 ? X.push(o + seg, b, a) : X.push(o + seg, a, b); } });
  const h = new BufferGeometry(); h.setAttribute('position', new Float32BufferAttribute(P, 3)); h.setAttribute('normal', new Float32BufferAttribute(N, 3)); h.setAttribute('uv', new Float32BufferAttribute(U, 2)); h.setIndex(X); return h;
};
// Pipa sepanjang titik. r bisa angka atau fungsi t; gepeng = [lebar, tebal]
export const pipa = (titik, r = .02, { seg = 10, n = 24, gepeng = [1, 1], atas = [0, 0, 1], tutup = 1, lingkar = false } = {}) => { seg = mt(seg, 5); n = mt(n, 5);
  const kr = new CatmullRomCurve3(titik.map(p => new Vector3(...p)), lingkar, 'centripetal'), pos = [], uv = [], idx = [], jahit = [], up = new Vector3(...atas), rf = typeof r === 'function' ? r : () => r; let nn = null;
  for (let i = 0; i <= n; i++) {
    const t = i / n, c = kr.getPoint(t), T = kr.getTangent(t).normalize(); if (!nn) nn = up.clone(); nn.addScaledVector(T, -nn.dot(T)).normalize(); if (!lingkar && atas !== undefined) { const u = up.clone().addScaledVector(T, -up.dot(T)); if (u.length() > .15) nn.lerp(u.normalize(), .6).normalize(); }
    const B = new Vector3().crossVectors(T, nn).normalize(), q = rf(t); for (let j = 0; j <= seg; j++) { const a = 2 * PI * j / seg, x = cos(a) * q * gepeng[0], y = sin(a) * q * gepeng[1]; pos.push(c.x + B.x * x + nn.x * y, c.y + B.y * x + nn.y * y, c.z + B.z * x + nn.z * y); uv.push(t, j / seg); } jahit.push([i * (seg + 1), i * (seg + 1) + seg]);
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + 1, c = a + seg + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  if (tutup && !lingkar) for (const [i, u] of [[0, 1], [n, 0]]) { const o = pos.length / 3, c = kr.getPoint(i / n); pos.push(c.x, c.y, c.z); uv.push(0, 0); for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j; u ? idx.push(o, a, a + 1) : idx.push(o, a + 1, a); } }
  return jadi(pos, uv, idx, jahit);
};
export const putar = (P, seg = 28, dari = 0, sudut = 2 * PI) => new LatheGeometry((P[0][1] > P[P.length - 1][1] ? P.slice().reverse() : P).map(p => new Vector2(p[0], p[1])), seg > 8 ? mt(seg, 9) : seg, dari, sudut); // profil [r, y]
// Pelat dari garis tepi [x, y][]: perisai, lencana, sayap
export const pelat = (P, tebal = .03, pinggir = .008, lubang) => { const s = P instanceof Shape ? P : new Shape(P.map(p => new Vector2(p[0], p[1]))); if (lubang) s.holes.push(new Shape(lubang.map(p => new Vector2(p[0], p[1])))); const g = new ExtrudeGeometry(s, { depth: tebal, bevelEnabled: pinggir > 0, bevelSize: pinggir, bevelThickness: pinggir, bevelSegments: 1, curveSegments: 10 }); g.translate(0, 0, -tebal / 2); return g; };
export const lengkung = (P, tutup = true, n = 40) => new CatmullRomCurve3(P.map(p => new Vector3(p[0], p[1], 0)), tutup, 'centripetal').getPoints(n).map(p => [p.x, p.y]);
export const segi = (n, r, putarnya = 0) => Array.from({ length: n }, (_, i) => { const a = putarnya + i / n * 2 * PI; return [r * cos(a), r * sin(a)]; });
export const bintang = (n, R, r, p = PI / 2) => Array.from({ length: n * 2 }, (_, i) => { const a = p + i / n * PI, q = i % 2 ? r : R; return [q * cos(a), q * sin(a)]; });
// Lembar kain: f(u, v) -> [x, y, z]. Balikin geometri dua muka yang bisa digoyang
export const kain = (f, nu = 14, nv = 18) => { nu = mt(nu, 3); nv = mt(nv, 5); const pos = [], uv = [], idx = []; for (let i = 0; i <= nv; i++) for (let j = 0; j <= nu; j++) { pos.push(...f(j / nu, i / nv)); uv.push(j / nu, 1 - i / nv); } for (let i = 0; i < nv; i++) for (let j = 0; j < nu; j++) { const a = i * (nu + 1) + j, b = a + 1, c = a + nu + 1, d = c + 1; idx.push(a, c, b, b, c, d); } const g = jadi(pos, uv, idx); g.userData = { f, nu, nv }; return g; };

// Naruh potongan di sendi. Digabung per bahan di akhir biar ringan digambar
export const taruh = (s, g, bahan, p = [0, 0, 0], r = [0, 0, 0], k = 1) => { const m = new Matrix4().compose(new Vector3(...p), new Quaternion().setFromEuler(new Euler(...r)), typeof k === 'number' ? new Vector3(k, k, k) : new Vector3(...k)); (s.userData.isi ||= []).push([g, bahan, m]); return s; };
export const gabungSendi = akar => {
  const semua = []; akar.traverse(o => { if (o.userData.isi) semua.push(o); });
  for (const o of semua) {
    const per = new Map(); for (const [g, b, m] of o.userData.isi) { if (!per.has(b)) per.set(b, []); per.get(b).push([g, m]); } delete o.userData.isi;
    for (const [b, L] of per) {
      let nv = 0, ni = 0; for (const [g] of L) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
      const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), U = new Float32Array(nv * 2), X = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let v = 0, i = 0; const t = new Vector3();
      for (const [g, m] of L) {
        const a = g.attributes, n = a.position.count, nm = new Matrix3().getNormalMatrix(m), balik = m.determinant() < 0;
        for (let q = 0; q < n; q++) { t.fromBufferAttribute(a.position, q).applyMatrix4(m).toArray(P, (v + q) * 3); t.fromBufferAttribute(a.normal, q).applyMatrix3(nm).normalize().toArray(N, (v + q) * 3); if (a.uv) { U[(v + q) * 2] = a.uv.getX(q); U[(v + q) * 2 + 1] = a.uv.getY(q); } }
        const c = g.index ? g.index.count : n; for (let q = 0; q < c; q += 3) { const w = z => (g.index ? g.index.getX(z) : z) + v; X[i++] = w(q); X[i++] = w(balik ? q + 2 : q + 1); X[i++] = w(balik ? q + 1 : q + 2); } v += n;
      }
      const h = new BufferGeometry(); h.setAttribute('position', new Float32BufferAttribute(P, 3)); h.setAttribute('normal', new Float32BufferAttribute(N, 3)); h.setAttribute('uv', new Float32BufferAttribute(U, 2)); h.setIndex(Array.from(X)); const j = new Mesh(h, b); j.castShadow = j.receiveShadow = !b.transparent; if (b.userData.bayang) j.customDepthMaterial = b.userData.bayang; o.add(j);
    }
  }
  return akar;
};
