// Gerakan: napas, geser tumpuan, lirik, kedip, dan tangan yang tetap megang barangnya (dihitung balik dari titik genggam)
import { Vector3, Matrix4, Quaternion, Euler } from 'three';
import { PI, sin, cos, jepit, halus, lerp } from './alat.js';
const relatif = (o, akar, M) => { const L = []; for (let x = o; x !== akar; x = x.parent) { x.updateMatrix(); L.push(x.matrix); } M.identity(); for (let i = L.length - 1; i >= 0; i--) M.multiply(L[i]); return M; };
const A = new Matrix4(), B = new Matrix4(), C = new Matrix4(), v = Array.from({ length: 10 }, () => new Vector3()), q1 = new Quaternion(), q2 = new Quaternion();
// dua ruas: S pangkal, E siku atau lutut. tuju dan arah siku dalam ruang akar
const ik = (akar, S, E, L1, L2, tuju, kutub, arah) => {
  relatif(S.parent, akar, A); B.copy(A).invert(); const t = v[0].copy(tuju).applyMatrix4(B).sub(S.position); let d = jepit(t.length(), Math.abs(L1 - L2) + .004, L1 + L2 - .002); const u = t.normalize();
  const w = v[1].copy(kutub).transformDirection(B); w.addScaledVector(u, -w.dot(u)).normalize(); const cA = (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), sA = Math.sqrt(Math.max(0, 1 - cA * cA)), e = v[2].copy(u).multiplyScalar(cA).addScaledVector(w, sA), f = v[3].copy(u).multiplyScalar(d).addScaledVector(e, -L1).normalize();
  const c = jepit(f.dot(e), -1, 1), Z = v[4].copy(f).addScaledVector(e, -c); if (Z.lengthSq() < 1e-8) Z.copy(w).negate(); Z.normalize().multiplyScalar(arah); const Y = v[5].copy(e).negate(), X = v[6].crossVectors(Y, Z); C.makeBasis(X, Y, Z); S.quaternion.setFromRotationMatrix(C); E.rotation.set(-arah * Math.acos(c), 0, 0);
};
const tangan = (J, n, h, geser) => { // h: { p, pole, sumbu, dari }
  const { lengan: L1, hasta: L2 } = J.ukuran, akar = J.akar, S = J['bahu' + n], E = J['siku' + n], T = J['tangan' + n], G = new Vector3(...h.p); if (geser) G.add(geser); if (h.dari) G.applyMatrix4(relatif(J[h.dari], akar, new Matrix4()));
  const K = new Vector3(...h.pole), W = new Vector3().copy(G), f = new Vector3(); for (let i = 0; i < 3; i++) { ik(akar, S, E, L1, L2, W, K, 1); relatif(E, akar, C); f.set(0, -1, 0).transformDirection(C); if (!h.sumbu) break; const s = v[7].set(...h.sumbu).normalize(), m = v[8].copy(f).addScaledVector(s, -f.dot(s)); m.normalize().lerp(f, .35).normalize(); W.copy(G).addScaledVector(m, -.060); }
  if (!h.sumbu) { T.rotation.set(h.tekuk || .12, 0, 0); return; }
  const Z = v[7].set(...h.sumbu).normalize(), Y = v[8].copy(f).negate(); Y.addScaledVector(Z, -Y.dot(Z)).normalize(); const X = v[9].crossVectors(Y, Z); C.makeBasis(X, Y, Z); q1.setFromRotationMatrix(C); relatif(E, akar, B); q2.setFromRotationMatrix(B).invert(); T.quaternion.copy(q2.multiply(q1));
};
const bawah = new Vector3(0, -1, 0), qp = new Quaternion(), arahPundak = (J, n) => qp.setFromUnitVectors(bawah, v[0].set(0, -1, 0).applyQuaternion(J['bahu' + n].quaternion));
const kaki = (J, n) => { const { paha, betis } = J.ukuran, F = J['kaki' + n], s = n === 'Ka' ? -1 : 1; ik(J.akar, J['paha' + n], J['lutut' + n], paha, betis, F.userData.tuju, new Vector3(s * .28, 0, 1), -1); relatif(J['lutut' + n], J.akar, B); q2.setFromRotationMatrix(B).invert(); q1.setFromEuler(new Euler(0, F.userData.putar, 0)); F.quaternion.copy(q2.multiply(q1)); };
// acak halus tapi bisa diulang: dipakai buat arah lirik
const acak = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const lirik = (t, tiap, k) => { const i = Math.floor(t / tiap), u = halus(0, .22, t / tiap - i), a = acak(i + k) * 2 - 1, b = acak(i + 1 + k) * 2 - 1; return lerp(a, b, u); };
export const siapkan = T => { const J = T.J; T.mm = { kedip: 1.5, jenis: T.no * 17 }; for (const n of ['pinggul', 'perut', 'dada', 'kepala', 'muka']) J[n].userData.p0 = J[n].position.clone(); if (J.tiang) J.tiang.userData.p0 = J.tiang.position.clone(); };
export const gerakkan = (T, t, m) => {
  const J = T.J, k = T.mm.jenis, L = m.lesu, H = 1 - L, r = m.riang || 0, np = sin(t * lerp(1.75, 1.15, L)), gs = sin(t * .62 + k), gs2 = sin(t * .43 + k * 1.7), lompat = m.lompat || 0, jongkok = (m.jongkok || 0) * (T.no > 4 ? .4 : T.no === 4 ? .5 : .8); // makin panjang kainnya, makin tipis ancang-ancangnya
  // badan: tumpuan geser pelan, napas dari dada
  const P = J.pinggul; P.position.set(.016 * gs * H, J.pinggul.userData.y0 - .003 - .003 * Math.abs(gs) + .003 * np - .010 * L - jongkok * .085, .004 * gs2 - .012 * L); P.rotation.set(.03 * L + jongkok * .05, .050 * gs2 * H, -.018 * gs * H); J.rok.rotation.x = jongkok * -.05; J.rok.scale.set(1 + .14 * jongkok, 1, 1 + .42 * jongkok); J.perut.rotation.set(.015 * np + .10 * L + jongkok * .21, .02 * gs2, .022 * gs * H); J.dada.rotation.set(-.020 * np + .17 * L - .05 * r, -.030 * gs2, .010 * gs * H); const b = 1 + .010 * np; J.dada.scale.set(1 + (b - 1) * .6, 1 + (b - 1) * .3, b);
  // kepala
  let ky = lirik(t, 3.4, k) * .30 * H + (m.lihatX || 0) * .5, kx = lirik(t, 2.9, k + 40) * .07 * H + .42 * L - .10 * r, kz = lirik(t, 4.3, k + 80) * .045; const ka = { ...T.ka }, ki = { ...T.ki }, gK = new Vector3(0, .006 * np, 0), gI = new Vector3(0, .006 * np, 0); let alis = 0;
  const siklus = (tiap, lama) => { const u = (t % tiap) / lama; return u > 1 ? 0 : halus(0, .22, u) * (1 - halus(.78, 1, u)); }; // gerakan khas yang muncul sesekali
  if (T.no === 1) { const s = siklus(9.5, 4.2) * H; gK.y += .050 * s; gK.x += .030 * s; gK.z += .020 * s; ky = lerp(ky, -.42, s); kx = lerp(kx, .16, s); alis = s * .006; J.jarum.rotation.y = .5 * sin(t * 2.3) * Math.exp(-(t % 5) * .5) + .10 * sin(t * 7) + t * .05; J.botol.rotation.set(.05 * sin(t * 1.9), 0, .07 * gs); }
  if (T.no === 2) { const s = siklus(8.6, 2.6) * H; gI.y += .045 * s; gI.z += .055 * s; gK.y += .05 * s; kx -= .05 * s; J.perisai.rotation.z = .03 * gs; J.gulungan.rotation.x = PI / 2 + .06 * sin(t * 1.6); }
  if (T.no === 3) { const s = siklus(10, 3) * H; gK.y += .060 * s; gK.z += .050 * s; gK.x += .05 * s; kx -= .06 * s; }
  if (T.no === 4) { const s = siklus(9, 5) * H; gK.y += .035 * s; gK.z -= .010 * s; ky = lerp(ky, -.30, s); kx = lerp(kx, .24 + .03 * sin(t * 2), s); alis = -.004 * s; J.pedang.rotation.z = .46 + .02 * gs; }
  if (T.no === 5) { const s = siklus(9, 3.4) * H; gI.y += .05 * s; kx -= .05 * s; J.kristal.rotation.y = t * .9; J.kristal.position.y = 2.20 + .018 * sin(t * 1.7); }
  if (T.no === 6) { const s = siklus(10.5, 4.6) * H; ky = lerp(ky, -.24, s); kx = lerp(kx, .34, s); J.kristal.rotation.y = t * .7; J.kristal.position.y = 2.17 + .010 * sin(t * 1.9); }
  if (T.no === 7) { const s = siklus(9.6, 4) * H; gK.y += .055 * s; gK.z += .03 * s; ky = lerp(ky, -.22, s); J.cahaya.rotation.z = t * .12; J.cahaya.scale.setScalar(1 + .022 * sin(t * 1.4)); }
  // lesu: tangan turun, kepala nunduk. riang: tangan naik
  gK.y -= .14 * L * (ka.dari ? .1 : ka.tiang ? .6 : 1); gI.y -= .14 * L * (ki.dari ? .1 : ki.tiang ? .6 : 1); if (r) { const a = ka.dari ? 0 : 1, c = ki.dari ? 0 : 1; gK.y += .22 * r * a * (ka.tiang ? .55 : 1); gI.y += .22 * r * c * (ki.tiang ? .55 : 1); gK.z += .05 * r * a; }
  J.kepala.rotation.set(kx, ky, kz); J.muka.rotation.y = ky * .25; for (const n of ['alisKa', 'alisKi']) if (J[n]) J[n].position.y = alis + .010 * r - .006 * L;
  J.akar.position.y = lompat; if (J.tiang) { const p = J.tiang.userData.p0; J.tiang.position.set(p.x, p.y + .12 * r, p.z); J.tiang.rotation.z = (p.x > 0 ? -1 : 1) * (.035 * L) + .006 * gs; const s = p.x > 0 ? ki : ka, g = p.x > 0 ? gI : gK; g.x += (p.x > 0 ? 1 : -1) * .035 * L * s.p[1]; }
  tangan(J, 'Ka', ka, gK); tangan(J, 'Ki', ki, gI); for (const n of ['Ka', 'Ki']) J['pundak' + n].quaternion.identity().slerp(arahPundak(J, n), .34); for (const n of ['Ka', 'Ki']) kaki(J, n);
  if (J.lentera) { const M = relatif(J.tanganKa, J.akar, new Matrix4()), g = new Vector3(0, -.060, 0).applyMatrix4(M); J.lentera.position.copy(g); J.lentera.rotation.set(.05 * sin(t * 1.5 + .4), 0, .07 * sin(t * 1.25) + .02 * gs); J.apiLentera.intensity = (1.5 + .25 * sin(t * 9) + .15 * sin(t * 23)) * lerp(1, .45, L); }
  // kedip
  const mm = T.mm; if (t > mm.kedip + .16) mm.kedip = t + 1.8 + acak(Math.floor(t * 10)) * 3.2; const u = (t - mm.kedip) / .16, tk = u > 0 && u < 1 ? sin(u * PI) : 0, bk = 1 - Math.max(tk, .42 * L, .55 * r * (r > .5 ? 1 : 0)) * .94; for (const n of ['Ka', 'Ki']) if (J['mata' + n]) { const e = J['mata' + n]; e.userData.s ??= e.scale.y; e.scale.y = e.userData.s * Math.max(.07, bk); const kl = J['kelopak' + n]; kl.scale.y = e.userData.s * lerp(-.25, 1, Math.max(0, bk)); }
};
