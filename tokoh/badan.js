// Badan dasar: sendi, kepala, wajah, tangan, kaki, dan potongan baju yang dipakai bareng
import { Group, SphereGeometry, CapsuleGeometry, TorusGeometry, CylinderGeometry, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { PI, sin, cos, halus, lerp, jepit, jadi, loft, pipa, taruh } from './alat.js';
import { kulit, kulitSapi, kainB, nyala } from './bahan.js';
export const datar = (R, r, a = 28, b = 8) => { const g = new TorusGeometry(R, r, Math.max(5, b - 2), Math.round(a * .8)); g.rotateX(PI / 2); return g; };
export const bola = (r = 1, a = 20, b = 14) => new SphereGeometry(r, a, b), kapsul = (r, p, s = 10) => new CapsuleGeometry(r, p, 5, s), kotak = (x, y, z, r = .01, s = 2) => new RoundedBoxGeometry(x, y, z, s, Math.min(r, x / 2.01, y / 2.01, z / 2.01)), cincin = (R, r, a = 28, b = 8, u = 2 * PI) => new TorusGeometry(R, r, Math.max(5, b - 2), Math.max(8, Math.round(a * .8)), u), tabung = (a, b, h, s = 20, buka = false) => new CylinderGeometry(a, b, h, s, 1, buka);

export const rangka = ({ paha = .43, betis = .41, tapak = .085, lebarPinggul = .108, bahu = .225, lengan = .265, hasta = .24, skala = 1, kepala = 1, kaki = [.135, .02], putarKaki = .28 } = {}) => {
  const J = { ukuran: { paha, betis, tapak, lengan, hasta } }, g = (n, induk, x, y, z) => { const o = new Group(); o.name = n; o.position.set(x, y, z); induk?.add(o); return J[n] = o; };
  g('akar', null, 0, 0, 0).scale.set(skala * 1.07, skala, skala * 1.07); g('pinggul', J.akar, 0, tapak + betis + paha - .004, 0); g('rok', J.pinggul, 0, 0, 0); g('perut', J.pinggul, 0, .11, 0); g('dada', J.perut, 0, .17, 0); g('leher', J.dada, 0, .232, .004); g('kepala', J.leher, 0, .040, .010); J.kepala.scale.set(kepala * 1.10, kepala * 1.14, kepala * 1.10); g('muka', J.kepala, 0, .19, .012);
  for (const [n, s] of [['Ka', -1], ['Ki', 1]]) {
    g('pundak' + n, J.dada, s * bahu, .185, -.004); g('bahu' + n, J.dada, s * bahu, .185, -.004); g('siku' + n, J['bahu' + n], 0, -lengan, 0); g('tangan' + n, J['siku' + n], 0, -hasta, 0);
    g('paha' + n, J.pinggul, s * lebarPinggul, -.012, 0); g('lutut' + n, J['paha' + n], 0, -paha, 0); g('kaki' + n, J['lutut' + n], 0, -betis, 0); J['kaki' + n].userData.tuju = new Vector3(s * kaki[0], tapak, kaki[1] * s); J['kaki' + n].userData.putar = s * putarKaki;
  }
  J.pinggul.userData.y0 = J.pinggul.position.y; return J;
};

/* ---------- kepala ---------- */
const TENGKORAK = [[-.212, .030, .030, .020, 0, .062, 2], [-.200, .064, .052, .050, 0, .050, 2.1], [-.170, .100, .084, .090, 0, .032, 2.3], [-.120, .127, .119, .125, 0, .014, 2.4], [-.060, .145, .142, .145, 0, .004, 2.3], [0, .155, .152, .155, 0, 0, 2.2], [.050, .160, .154, .162, 0, 0, 2.2], [.100, .162, .156, .168, 0, -.004, 2.1], [.150, .150, .146, .160, 0, -.010, 2.05], [.195, .115, .112, .125, 0, -.016, 2], [.222, .060, .058, .065, 0, -.020, 2], [.232, .004, .004, .004, 0, -.020, 2]];
const irisan = y => { const K = TENGKORAK; let i = 0; while (i < K.length - 2 && y > K[i + 1][0]) i++; const t = jepit((y - K[i][0]) / (K[i + 1][0] - K[i][0])), a = K[Math.max(0, i - 1)], b = K[i], c = K[i + 1], d = K[Math.min(K.length - 1, i + 2)]; return b.map((_, k) => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)); };
const g2 = (u, s, v = 0, r = 1) => Math.exp(-((u / s) ** 2) - ((v / r) ** 2));
const ukir = (x, y) => { const ax = Math.abs(x), up = halus(.075, -.026, y), pot = 1 - halus(-.030, -.070, y), n = .031 * up * pot * g2(x, lerp(.012, .023, up)); return n + .007 * g2(ax - .021, .011, y + .043, .011) - .012 * g2(ax - .060, .036, y - .008, .026) + .007 * g2(ax - .055, .045, y - .056, .016) + .006 * g2(ax - .088, .036, y + .048, .030) + .006 * g2(x, .034, y + .092, .009) + .008 * g2(x, .028, y + .113, .010) - .004 * g2(x, .036, y + .1025, .005) + .007 * g2(x, .036, y + .168, .026); };
const titikMuka = (a, y, tebal = 0) => { const [, rx, f, b, , z0, n] = irisan(y), c = cos(a), s = sin(a), e = 2 / n; let x = rx * Math.sign(c) * Math.abs(c) ** e, z = z0 + (s > 0 ? f : b) * Math.sign(s) * Math.abs(s) ** e; if (s > 0) z += ukir(x, y) * halus(.1, .5, s); const L = Math.hypot(x, z - z0) || 1; return [x + x / L * tebal, y, z + (z - z0) / L * tebal]; };
export const zMuka = (x, y) => { const [, rx, f, , , z0, n] = irisan(y); return z0 + f * Math.max(0, 1 - Math.abs(x / rx) ** n) ** (1 / n) + ukir(x, y); };
// kulit kepala atau cangkang di atasnya (rambut, janggut): tebal(a, y, x) dalam satuan, negatif = ngumpet di bawah kulit
export const cangkang = (tebal, { y0 = -.212, y1 = .232, nu = 52, nv = 46, a0 = 0, a1 = 2 * PI, turun } = {}) => {
  const pos = [], uv = [], idx = [], jahit = [], penuh = a1 - a0 > 6.2; for (let i = 0; i <= nv; i++) { const y = lerp(y0, y1, i / nv); for (let j = 0; j <= nu; j++) { const a = a0 + (a1 - a0) * j / nu, q = titikMuka(a, y), t = tebal ? tebal(a, y, q[0]) : 0, p = t ? titikMuka(a, y, t) : q; if (turun && t > 0) turun(p, a, y, t); pos.push(...p); uv.push(j / nu, i / nv); } if (penuh) jahit.push([i * (nu + 1), i * (nu + 1) + nu]); }
  for (let i = 0; i < nv; i++) for (let j = 0; j < nu; j++) { const a = i * (nu + 1) + j, b = a + 1, c = a + nu + 1, d = c + 1; idx.push(a, c, b, b, c, d); } return jadi(pos, uv, idx, jahit);
};
const PUTIH = () => kulitSapi('#fbf6ef', { roughness: .25 });
export const kepala = (J, { warna = '#c98d62', rambut = '#2a1c14', iris = '#4a2c17', mata = 1, alis = [.012, .2], janggut = 0, kumis = janggut, rambutAtas = 0, senyum = 1 } = {}) => {
  const M = J.muka, K = kulit(warna), H = kainB(rambut, { roughness: .7, nm: 'rambut' }), gelap = kulitSapi('#24140d', { roughness: .5 });
  taruh(M, cangkang(), K); taruh(J.leher, loft([[-.06, .078, .07, .075], [.02, .064, .060, .064], [.10, .062, .058, .064]], { seg: 16 }), K);
  for (const s of [-1, 1]) { taruh(M, bola(1, 14, 10), K, [s * .158, -.012, -.014], [0, s * .35, s * -.12], [.018, .040, .028]); taruh(M, bola(1, 10, 8), kulit('#a86c48'), [s * .165, -.012, -.004], [0, s * .35, 0], [.010, .024, .015]); }
  const W = J.wajah = new Group(); W.name = 'wajah'; M.add(W);
  for (const [n, s] of [['Ka', -1], ['Ki', 1]]) {
    const E = J['mata' + n] = new Group(); E.position.set(s * .0605, .006, zMuka(.0605, .006) - .0125); E.rotation.y = s * .30; E.scale.setScalar(mata * 1.16); W.add(E);
    taruh(E, bola(1, 18, 12), PUTIH(), [0, 0, 0], [0, 0, 0], [.036, .0255, .019]);
    taruh(E, bola(1, 18, 12), kulitSapi(iris, { roughness: .12 }), [s * -.004, .001, .0085], [0, 0, 0], [.0215, .0228, .0125]); taruh(E, bola(1, 14, 10), nyala('#0d0806'), [s * -.004, .001, .0120], [0, 0, 0], [.0125, .0135, .0098]); taruh(E, bola(1, 8, 6), nyala('#ffffff'), [s * -.004 + .008, .0095, .0190], [0, 0, 0], .0050);
    const B = J['kelopak' + n] = new Group(); B.position.copy(E.position); B.rotation.copy(E.rotation); B.scale.copy(E.scale); W.add(B);
    taruh(B, pipa([[-.038, -.002, .004], [-.026, .0165, .014], [0, .0262, .0185], [.026, .0165, .014], [.039, -.001, .003]], t => .0066 * (.45 + .75 * sin(PI * (s > 0 ? t * .8 + .15 : 1.05 - t * .8 - .1))), { seg: 6, n: 18 }), gelap);
    const x0 = s * .022, x1 = s * .106, y0 = .058 + alis[1] * .016, y1 = .061 - alis[1] * .012, pt = [0, .33, .7, 1].map(t => { const x = lerp(x0, x1, t), y = lerp(y0, y1, t) + .012 * sin(PI * t); return [x, y, zMuka(x, y) + .0055]; });
    J['alis' + n] = new Group(); W.add(J['alis' + n]); taruh(J['alis' + n], pipa(pt, t => alis[0] * 1.12 * (.55 + .6 * sin(PI * Math.min(1, t * .85 + .12))), { seg: 8, n: 16, gepeng: [.62, 1.12], atas: [0, 1, 0] }), H);
  }
  const mt = [-1, -.5, 0, .5, 1].map(t => { const x = t * .044, y = -.1025 + senyum * .0115 * t * t - .002; return [x, y, zMuka(x, y) + .0015]; }); taruh(W, pipa(mt, t => .0046 * (.35 + sin(PI * t)), { seg: 6, n: 16 }), kulitSapi('#7c3a2b'));
  if (janggut || kumis) {
    const f = (a, y, x) => { const ax = Math.abs(x), s = sin(a); if (s < -.25) return -.012; const garis = lerp(-.134, -.052, halus(.030, .132, ax)) + (ax > .140 ? .10 * halus(.140, .154, ax) : 0), rahang = (garis - y) / .012, ks = kumis ? (1 - Math.max(Math.abs(y + .079 + ax * .22) / .0105, ax / .062)) * 2.2 : -9, sisi = janggut ? (1 - Math.max(Math.abs(ax - .058) / .013, Math.abs(y + .110) / .036)) * 2.2 : -9; const m = Math.max(janggut ? rahang : -9, ks, sisi); return lerp(-.012, .0105 + .005 * janggut * halus(-.12, -.19, y), halus(-.2, 1, m)); };
    taruh(M, cangkang(f, { y1: .06, nu: 92, nv: 66, a0: -.36 * PI, a1: 1.36 * PI, turun: (p, a, y, t) => { if (y < -.12 && sin(a) > 0) { const w = halus(-.12, -.205, y) * halus(.13, .02, Math.abs(p[0])); p[1] -= janggut * .030 * w; p[2] += janggut * .010 * w; } } }), H);
  }
  if (rambutAtas) { const f = (a, y, x) => { const s = sin(a), dahi = lerp(.118, .040, halus(.10, -.05, s)) - .055 * halus(.05, -.5, s) - .08 * halus(-.5, -1, s) + .010 * sin(x * 95), cam = Math.abs(x) > .138 && s > -.1 ? (1 - Math.max(Math.abs(y - .02) / .07, 0)) * 3 : -9; return lerp(-.012, .016, halus(-.1, .9, Math.max((y - dahi) / .012, cam))); }; taruh(M, cangkang(f, { y0: -.14 }), H); }
  return J;
};

/* ---------- tangan ---------- */
export const kepal = (J, n, warna, s = n === 'Ka' ? -1 : 1) => { // menggenggam, sumbu genggamnya z lokal
  const T = J['tangan' + n], K = kulit(warna); taruh(T, kotak(.066, .070, .088, .026, 4), K, [s * .012, -.046, 0]); taruh(T, loft([[0, .034, .038], [-.03, .036, .042]], { seg: 14 }), K);
  for (let i = 0; i < 4; i++) { const z = (i - 1.5) * .0215; taruh(T, cincin(.026, .0125, 12, 8, PI * 1.15), K, [s * -.012, -.062, z], [0, 0, s > 0 ? PI * .42 : -PI * .57 + PI], [1, 1, 1]); }
  taruh(T, kapsul(.0135, .040), K, [s * -.030, -.040, .040], [.9, 0, s * .5]); return T;
};
export const telapak = (J, n, warna, lentik = .35, s = n === 'Ka' ? -1 : 1) => { // santai, jari agak nekuk
  const T = J['tangan' + n], K = kulit(warna); taruh(T, loft([[.01, .032, .026], [-.03, .036, .024], [-.075, .034, .020]].map(([y, a, b]) => [y, b, a]), { seg: 14 }), K);
  for (let i = 0; i < 4; i++) { const z = (i - 1.5) * .0175, p = [.040, .046, .043, .034][i]; taruh(T, pipa([[0, -.068, z], [s * -.006, -.068 - p * .5, z * 1.05], [s * -lentik * .06, -.068 - p, z * 1.05]], t => .0105 - .002 * t, { seg: 8, n: 6 }), K); }
  taruh(T, pipa([[0, -.022, .026], [s * -.012, -.046, .046], [s * -.018, -.068, .046]], .0115, { seg: 8, n: 6 }), K); return T;
};
/* ---------- potongan baju ---------- */
export const lenganBaju = (J, n, b, { r = 1, pendek = 0, bawah = b } = {}) => { const { lengan: L, hasta: H } = J.ukuran; taruh(J['bahu' + n], loft([[.045, .030 * r, .030 * r], [.030, .058 * r, .056 * r], [-.02, .070 * r, .066 * r], [-L * .55, .058 * r, .056 * r], [-L - .01, .052 * r, .050 * r]], { seg: 16 }), b); if (!pendek) taruh(J['siku' + n], loft([[.035, .050 * r, .048 * r], [0, .053 * r, .052 * r], [-H * .45, .049 * r, .047 * r], [-H, .040 * r, .038 * r]], { seg: 16 }), bawah); };
export const lenganKulit = (J, n, w) => { const { hasta: H } = J.ukuran; taruh(J['siku' + n], loft([[.02, .042, .040], [-H * .3, .043, .040], [-H * .75, .034, .031], [-H, .031, .029]], { seg: 14 }), kulit(w)); };
// mulai: buat yang jubahnya panjang. Paha dan lututnya ga usah dibikin, jadi ga ada yang bisa nembus kain
export const celana = (J, n, b, { r = 1, gelembung = 0, mulai = 0 } = {}) => { r *= 1.10; const { paha: P, betis: B } = J.ukuran; if (mulai) { taruh(J['lutut' + n], loft([[-B * mulai, .060 * r + gelembung, .058 * r + gelembung, .070 * r + gelembung], [-B * .62, .050 * r + gelembung, .050 * r + gelembung], [-B * .70, .046 * r, .046 * r]], { seg: 18 }), b); return; } taruh(J['paha' + n], loft([[.05, .080 * r, .085 * r, .090 * r], [-.06, .098 * r, .100 * r, .105 * r], [-P * .55, .083 * r, .085 * r, .086 * r], [-P, .066 * r, .068 * r, .066 * r]], { seg: 18 }), b); taruh(J['lutut' + n], loft([[.05, .062 * r, .064 * r], [0, .068 * r, .070 * r], [-B * .30, .066 * r + gelembung, .062 * r + gelembung, .076 * r + gelembung], [-B * .62, .050 * r + gelembung, .050 * r + gelembung], [-B * .70, .046 * r, .046 * r]], { seg: 18 }), b); };
export const sepatu = (J, n, b, sol, { tinggi = .16, r = 1, ujung = 0, lipat } = {}) => { r *= 1.12;
  const F = J['kaki' + n], t = J.ukuran.tapak; taruh(F, loft([[-t + .018, .047 * r, .140 * r, .060 * r, 0, .006, 2.4], [-t + .045, .051 * r, .142 * r, .062 * r, 0, .006, 2.3], [-t + .070, .047 * r, .108 * r, .060 * r, 0, .004, 2.2], [0, .043 * r, .062 * r, .054 * r], [.04, .045 * r, .050 * r, .054 * r]], { seg: 22, ubah: ujung ? (p, a, v) => { if (p[2] > .09) p[1] += ujung * (p[2] - .09) * 3; return p; } : null }), b);
  taruh(F, loft([[-t, .050 * r, .146 * r, .064 * r, 0, .006, 2.5], [-t + .020, .052 * r, .149 * r, .066 * r, 0, .006, 2.5]], { seg: 22, sub: 1 }), sol);
  if (tinggi) taruh(J['lutut' + n], loft([[-J.ukuran.betis - .01, .048 * r, .052 * r, .056 * r], [-J.ukuran.betis + tinggi * .5, .053 * r, .055 * r, .062 * r], [-J.ukuran.betis + tinggi, .061 * r, .062 * r, .068 * r]], { seg: 18 }), b);
  if (lipat) taruh(J['lutut' + n], loft([[-J.ukuran.betis + tinggi - .035, .064 * r, .066 * r, .071 * r], [-J.ukuran.betis + tinggi + .006, .068 * r, .070 * r, .075 * r]], { seg: 18, sub: 1 }), lipat);
};
// badan atas: penampang pinggang, dada, bahu
export const BADAN = [[-.02, .150, .108, .102], [.06, .146, .106, .098], [.17, .172, .124, .112], [.28, .196, .136, .122], [.36, .204, .126, .118], [.42, .176, .100, .102], [.455, .110, .080, .084], [.475, .076, .066, .070]]; // y dari sendi perut
export const batang = (J, b, k = 1, x = {}) => { const P = BADAN.map(([y, a, c, d]) => [y, a * k, c * k, d * k]), bw = P.filter(p => p[0] <= .20), at = P.filter(p => p[0] >= .13).map(([y, ...s]) => [y - .17, ...s]); taruh(J.perut, loft(bw, { seg: 24, ...x }), b); taruh(J.dada, loft(at, { seg: 26, ...x }), b); };
export const radBadan = (y, a, k = 1) => { const K = BADAN; let i = 0; while (i < K.length - 2 && y > K[i + 1][0]) i++; const t = jepit((y - K[i][0]) / (K[i + 1][0] - K[i][0])), rx = lerp(K[i][1], K[i + 1][1], t) * k, rz = lerp(sin(a) > 0 ? K[i][2] : K[i][3], sin(a) > 0 ? K[i + 1][2] : K[i + 1][3], t) * k; return [rx * cos(a), y, rz * sin(a)]; };
// selempang: dari bahu ke pinggul seberang, nempel di badan
export const selempang = (J, b, { dari = 1, k = 1.1, lebar = .022, turun = -.03 } = {}) => { const P = []; for (let i = 0; i <= 10; i++) { const t = i / 10, a = lerp(dari > 0 ? .34 * PI : .66 * PI, dari > 0 ? .98 * PI : .02 * PI, t); P.push(radBadan(lerp(.440, turun, t), a, k)); } for (let i = 1; i < 10; i++) { const t = i / 10, a = lerp(dari > 0 ? .98 * PI : .02 * PI, dari > 0 ? 1.66 * PI : -.66 * PI, t); P.push(radBadan(lerp(turun, .440, t), a, k)); } P.forEach(p => { p[1] -= .17; }); taruh(J.dada, pipa(P, 1, { seg: 8, n: 60, gepeng: [lebar, .007], atas: [0, 0, 1], lingkar: true }), b); };
export const sabuk = (J, b, kepalaS, { y = .035, k = 1.08, t = .05, hias } = {}) => { const [rx, , rf] = [BADAN[1][1] * k, 0, BADAN[1][2] * k], rb = BADAN[1][3] * k; taruh(J.perut, loft([[y - t / 2, rx, rf, rb], [y - t / 2 + .006, rx + .008, rf + .008, rb + .008], [y + t / 2 - .006, rx + .008, rf + .008, rb + .008], [y + t / 2, rx, rf, rb]], { seg: 28, sub: 1 }), b); if (kepalaS) taruh(J.perut, kotak(.062, t * 1.25, .018, .008), kepalaS, [0, y, rf + .010]); if (hias) taruh(J.perut, bola(1, 14, 10), hias, [0, y, rf + .020], [0, 0, 0], [.016, .016, .010]); };
// rok baju: dari pinggang ke bawah, belahan depan opsional
export const lebarkan = K => K.map(([y, a, c, d, ...s]) => { const f = 1 + .17 * halus(.10, -.12, y); return [y, a * (f + .02), c * f, d * (f + .02), ...s]; });
export const rok = (J, b, K, x = {}) => taruh(J.rok, loft(lebarkan(K), { seg: 40, sub: 4, tutup: [0, 0], ...x }), b);
