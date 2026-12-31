// Perlengkapan: zirah, helm, sorban, jubah, panji, dan alas berdiri
import { MeshDepthMaterial, Group, OctahedronGeometry, IcosahedronGeometry, PlaneGeometry, ConeGeometry, PointLight, Vector3 } from 'three';
import { PI, sin, cos, halus, lerp, loft, pipa, putar, pelat, lengkung, segi, bintang, kain, taruh } from './alat.js';
import { logam, kainB, kulitSapi, kristal, nyala, tekstur, rantai, sulur, sisik, kotakan, DoubleSide } from './bahan.js';
import { bola, kapsul, kotak, cincin, datar, tabung, radBadan, cangkang } from './badan.js';
export const waktu = { value: 0 }, angin = { value: 1 };
// kain yang melambai: beratnya dari uv.y, makin jauh dari jahitan makin goyang. z: 1 cuma ke depan (panji), -1 cuma ke belakang (jubah)
export const lambai = (b, kuat = .03, dariAtas = 0, laju = 1.7, z = 0) => { if (b.userData.lambai) return b; b.userData.lambai = [kuat, dariAtas, laju, z]; b.side = DoubleSide; const ubah = s => { s.uniforms.uT = waktu; s.uniforms.uA = angin; s.vertexShader = 'uniform float uT, uA;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\nfloat bw = ${dariAtas ? 'uv.y' : '1. - uv.y'}; bw *= bw; float bq = uT * ${laju.toFixed(2)} + position.x * 6. + position.y * 4.; transformed += vec3(sin(bq) * .55, 0., ${z ? `(cos(bq * .83 + 1.3) * .5 + .5) * ${z.toFixed(1)}` : 'cos(bq * .83 + 1.3)'}) * bw * ${kuat.toFixed(3)} * uA;`); }, d = b.userData.bayang = new MeshDepthMaterial({ side: DoubleSide }); for (const x of [b, d]) { x.onBeforeCompile = ubah; x.customProgramCacheKey = () => 'lambai' + kuat + dariAtas + laju + z; } return b; }; // bayangannya ikut goyang, kalau engga kainnya kena bayangan sendiri
// pelisir yang goyang bareng kainnya: bahannya dikasih ombak yang sama, uv.y-nya disamain. fv: jarak sepanjang pelisir (0 sampai 1) jadi uv.y kain
const GOYANG = new WeakMap();
export const ikutGoyang = (g, b, tepi, fv) => {
  const w = b.userData.lambai; if (!w) return [g, tepi]; const U = g.attributes.uv, n = U.count, k = w.join(); for (let i = 0; i < n; i++) U.setY(i, fv(i === n - 2 ? 0 : i === n - 1 ? 1 : U.getX(i)));
  let M = GOYANG.get(tepi); if (!M) GOYANG.set(tepi, M = new Map()); if (!M.has(k)) M.set(k, lambai(tepi.clone(), ...w)); return [g, M.get(k)];
};
export const permata = (r = .05, w = '#8fd8ff', s = .5) => [new OctahedronGeometry(r, 0), kristal(w, s)];
const tajam = g => { const h = g.index ? g.toNonIndexed() : g; h.computeVertexNormals(); return h; };

/* ---------- zirah ---------- */
export const pundak = (J, n, b, pinggir, { r = .105, lapis = 3, k = 1, runcing = 0 } = {}) => { // pelat bahu berlapis, ikut miring dikit pas lengan diangkat
  const s = n === 'Ka' ? -1 : 1, B = J['pundak' + n]; for (let i = lapis - 1; i >= 0; i--) { const q = r * k * (1.06 + i * .02), y = .030 - i * .042 * k, x = s * (.004 + i * .016), m = [0, 0, s * (-.30 - i * .20)], K = []; for (let a = 0; a <= 8; a++) { const t = a / 8 * PI * .50; K.push([Math.max(.001, sin(t) * q), cos(t) * q * .80]); } taruh(B, putar(K, 26), b, [x, y, 0], m, [1.04, 1, 1.02]); taruh(B, datar(q, .0085 * k, 30, 6), pinggir, [x, y, 0], m, [1.04, 1, 1.02]); }
  taruh(B, bola(1, 14, 10), pinggir, [s * .030, .030 + r * k * .82, 0], [0, 0, s * -.3], [.022, .016, .022]); if (runcing) taruh(B, new ConeGeometry(.020, .075, 8), pinggir, [s * .042, .062 + r * k * .82, 0], [0, 0, s * -.3]); };
export const gelangBesi = (J, n, b, pinggir, { r = 1, polos = 0 } = {}) => { const { hasta: H } = J.ukuran, S = J['siku' + n]; taruh(S, loft([[-H * .28, .054 * r, .052 * r], [-H * .34, .056 * r, .054 * r], [-H * .66, .048 * r, .046 * r], [-H * .93, .043 * r, .041 * r]], { seg: 20 }), b); if (pinggir) for (const [y, q] of [[-.30, .0565], [-.91, .0445]]) taruh(S, cincin(q * r, .0055, 24, 6), pinggir, [0, H * y, 0], [PI / 2, 0, 0]); };
export const pelindungKaki = (J, n, b, pinggir, { lutut = 1, sepatu = 0, r = 1, permataW } = {}) => { r *= 1.10;
  const B = J.ukuran.betis, L = J['lutut' + n], t = J.ukuran.tapak; taruh(L, loft([[-.055, .070 * r, .074 * r, .076 * r], [-B * .30, .068 * r, .068 * r, .080 * r], [-B * .62, .054 * r, .056 * r, .060 * r], [-B + .015, .050 * r, .056 * r, .056 * r]], { seg: 22 }), b);
  if (pinggir) { for (const [y, a, c] of [[-.060, .0715, .076], [-B + .03, .0515, .058]]) taruh(L, cincin(a * r, .006, 26, 6), pinggir, [0, y, 0], [PI / 2, 0, 0], [1, c / a, 1]); taruh(L, pipa([[0, -.075, .078 * r], [0, -B * .4, .069 * r], [0, -B + .04, .060 * r]], .0055, { seg: 6, n: 8 }), pinggir); }
  if (lutut) { taruh(L, bola(1, 20, 14), b, [0, .004, .034 * r], [0, 0, 0], [.066 * r, .068 * r, .052 * r]); taruh(L, pelat([[0, .068], [.050, .008], [0, -.058], [-.050, .008]], .012, .005), pinggir || b, [0, .004, .083 * r]); if (permataW) taruh(L, new OctahedronGeometry(1, 0), permataW, [0, .006, .092 * r], [0, 0, 0], [.022, .034, .014]); }
  if (sepatu) { const F = J['kaki' + n]; taruh(F, loft([[-t, .054 * r, .152 * r, .068 * r, 0, .006, 2.5], [-t + .030, .057 * r, .152 * r, .069 * r, 0, .006, 2.4], [-t + .062, .052 * r, .116 * r, .066 * r, 0, .004, 2.2], [0, .049 * r, .066 * r, .060 * r], [.045, .051 * r, .056 * r, .058 * r]], { seg: 24 }), b); for (const z of [.060, .095, .128]) taruh(F, pipa([[-.054 * r, -t + .02, z - .012], [0, -t + .082 - (z - .06) * .55, z], [.054 * r, -t + .02, z - .012]], .0055, { seg: 6, n: 10 }), pinggir || b); }
};
export const zirahDada = (J, b, pinggir, { k = 1.10, bawah = .02, motif = 1 } = {}) => {
  const P = [[-.12, .150, .112, .108], [-.02, .172, .134, .116], [.08, .196, .152, .126], [.16, .208, .146, .126], [.225, .190, .118, .112], [.262, .130, .090, .092]].map(([y, a, c, d]) => [y, a * k, c * k, d * k]);
  taruh(J.dada, loft(P, { seg: 34, sub: 5, ubah: (p, a) => { if (sin(a) > 0) { const y = p[1], x = p[0]; p[2] += .020 * Math.exp(-(((Math.abs(x) - .078) / .062) ** 2) - ((y - .125) / .062) ** 2) - .012 * Math.exp(-((x / .022) ** 2) - ((y - .115) / .09) ** 2); } return p; } }), b);
  if (pinggir) { taruh(J.dada, cincin(1, .010 / .13, 34, 8), pinggir, [0, .252, 0], [PI / 2, 0, 0], [.142 * k, .100 * k, .13]); taruh(J.dada, pipa([[-.150, .02, .110], [-.075, -.040, .150], [0, -.062, .158], [.075, -.040, .150], [.150, .02, .110]].map(([x, y, z]) => [x * k, y, z * k + .004]), .0075, { seg: 8, n: 26 }), pinggir); }
};
/* ---------- jubah, syal, sorban, helm ---------- */
export const jubah = (J, b, { panjang = 1.02, lebar = .37, dalam = .30, lipit = .020, tepi, bahu = .200, sambung = 1 } = {}) => {
  const f = (u, v) => { const th = lerp(-.06, 1.06, u) * PI, e = v ** .8, X = lerp(bahu, lebar, e), Z = lerp(.118, dalam, e), l = lipit * e * cos(th * 9 + 1.2 * v), q = (n => n)(1 + l * 2.2); return [X * cos(th) * q, .205 - v * panjang + .030 * sin(th) * (1 - v), -Z * sin(th) * q - .018 - .02 * v]; };
  taruh(J.dada, kain(f, 34, 22), b); if (tepi) taruh(J.dada, ...ikutGoyang(pipa(Array.from({ length: 25 }, (_, i) => f(i / 24, .985)), .0085, { seg: 6, n: 60 }), b, tepi, () => .015));
  if (tepi) for (const u of [0, 1]) taruh(J.dada, ...ikutGoyang(pipa(Array.from({ length: 9 }, (_, i) => f(u, i / 8 * .985)), .0075, { seg: 6, n: 24 }), b, tepi, t => 1 - t * .985));
  if (sambung) for (const s of [-1, 1]) taruh(J.dada, bola(1, 16, 12), tepi || b, [s * .150, .222, .078], [0, 0, 0], [.027, .027, .016]);
};
export const syal = (J, b, { depan = .10, turunD = .06 } = {}) => { // kerudung syal: nutup samping kepala, melingkar di leher
  taruh(J.dada, loft([[.10, .165, .150, .135], [.16, .185, .158, .140], [.215, .165, .138, .128], [.262, .120, .110, .108], [.292, .098, .098, .096]], { seg: 32, ubah: (p, a, v) => { if (sin(a) > 0) p[1] -= turunD * sin(a) ** 2 * (1 - v); const w = .008 * sin(a * 7 + v * 9); p[0] += cos(a) * w; p[2] += sin(a) * w; return p; } }), b);
  taruh(J.leher, pipa([[-.10, .02, .03], [-.07, -.012, .085], [0, -.030, .108], [.07, -.012, .085], [.10, .02, .03], [.07, .03, -.06], [0, .035, -.09], [-.07, .03, -.06]], .034, { seg: 10, n: 48, lingkar: true, gepeng: [1, .8] }), b);
  taruh(J.muka, loft([[-.255, .150, .098, .150, 0, -.006], [-.17, .162, .062, .166, 0, -.016], [-.05, .176, .040, .178, 0, -.022], [.07, .180, .050, .180, 0, -.020], [.15, .165, .080, .165, 0, -.016]], { seg: 36, busur: [PI * .86, PI * 2.14] }), b);
};
export const sorban = (J, b, { r = 1, lilit = 6, permataG, hias, garis, puncak = 1 } = {}) => {
  const M = J.muka; taruh(M, loft([[.075, .168 * r, .170 * r, .176 * r, 0, -.008], [.14, .172 * r, .172 * r, .178 * r, 0, -.012], [.20, .140 * r, .140 * r, .145 * r, 0, -.018], [.245, .080 * r, .080 * r, .085 * r, 0, -.020], [.262, .01, .01, .01, 0, -.02]], { seg: 26 }), b);
  for (let i = 0; i < lilit; i++) { const t = i / (lilit - 1), y = lerp(.085, .205, t), R = lerp(.178, .138, t ** 1.6) * r, m = (i % 2 ? 1 : -1) * (.20 - .05 * t), P = []; for (let a = 0; a < 14; a++) { const q = a / 14 * 2 * PI; P.push([R * cos(q), y + m * .55 * cos(q) * .28 + .020 * sin(q) * (1 - t) + .012 * sin(q * 2 + i), R * 1.03 * sin(q) - .012]); } taruh(M, pipa(P, .030 * (1 - .15 * t), { seg: 10, n: 56, lingkar: true, gepeng: [1, .72], atas: [0, 1, 0] }), garis && i % 2 ? garis : b); }
  if (permataG) { taruh(M, bola(1, 18, 12), hias, [0, .155, .172 * r], [-.12, 0, 0], [.036, .046, .014]); taruh(M, new OctahedronGeometry(1, 0), permataG, [0, .155, .186 * r], [-.12, 0, 0], [.024, .036, .016]); }
  if (puncak) { taruh(M, putar([[.001, .075], [.012, .055], [.022, .030], [.014, .012], [.030, 0], [.034, -.012], [.001, -.014]], 14), hias || b, [0, .272, -.018]); }
};
export const helmKerucut = (J, b, pinggir, { pipi = 1, r = 1, tinggi = .17, motif } = {}) => {
  const M = J.muka, K = [[.180 * r, .060], [.184 * r, .080], [.180 * r, .120], [.160 * r, .175], [.118 * r, .225], [.066 * r, .225 + tinggi * .32], [.026, .225 + tinggi * .62], [.012, .225 + tinggi * .8]]; taruh(M, putar(K, 32), b, [0, 0, -.010], [0, 0, 0], [1, 1, 1.05]);
  taruh(M, putar([[.001, .085], [.006, .060], [.014, .038], [.021, .020], [.012, .004], [.024, -.010], [.001, -.016]], 14), pinggir, [0, .225 + tinggi * .84, -.010]);
  taruh(M, loft([[.056, .186 * r, .192 * r, .192 * r, 0, -.010], [.062, .192 * r, .199 * r, .199 * r, 0, -.010], [.096, .191 * r, .198 * r, .198 * r, 0, -.010], [.102, .185 * r, .191 * r, .191 * r, 0, -.010]], { seg: 32, sub: 1 }), pinggir);
  for (let i = 0; i < 8; i++) { const a = PI / 2 + i * PI / 4; taruh(M, pipa([[.186, .105], [.166, .172], [.122, .224], [.030, .225 + tinggi * .6]].map(([q, y]) => [q * r * cos(a), y, q * r * 1.05 * sin(a) - .010]), t => .0062 * (1 - .4 * t), { seg: 6, n: 14, atas: [cos(a), .3, sin(a)] }), pinggir); }
  taruh(M, pelat(lengkung([[0, .060], [.030, .010], [.018, -.030], [0, -.042], [-.018, -.030], [-.030, .010]]), .012, .005), pinggir, [0, .128, .188 * r], [-.20, 0, 0]);
  if (pipi) for (const s of [-1, 1]) taruh(M, loft([[.075, .012, .058, .060, 0, 0, 2.6], [.0, .013, .056, .058, 0, 0, 2.6], [-.07, .013, .046, .050, 0, .006, 2.6], [-.118, .010, .022, .026, 0, .016, 2.4]], { seg: 18 }), b, [s * .176 * r, 0, .018], [0, s * .10, s * .02]);
};
export const tudungRantai = (J, b, { bahu = 1 } = {}) => { taruh(J.muka, loft([[-.26, .152, .118, .150, 0, -.002], [-.20, .150, .090, .152, 0, -.008], [-.10, .170, .048, .172, 0, -.018], [.02, .180, .038, .180, 0, -.018], [.10, .180, .06, .180, 0, -.014]], { seg: 36, busur: [PI * .80, PI * 2.20] }), b); taruh(J.muka, loft([[-.27, .148, .128, .140], [-.232, .118, .112, .120, 0, .010], [-.205, .100, .088, .105, 0, .012]], { seg: 30 }), b); if (bahu) taruh(J.dada, loft([[.095, .238, .150, .138], [.150, .236, .150, .138], [.210, .196, .132, .126], [.262, .125, .108, .108], [.30, .105, .100, .102]], { seg: 34 }), b); };
/* ---------- panji dan tongkat ---------- */
export const tongkat = (T, b, h, r = .0135) => taruh(T, tabung(r, r * 1.12, h, 12), b, [0, h / 2, 0]);
export const panji = (T, y, { kainP, besi, lebar = .30, tinggi = .44, gambar, ujung = 1, rumbai } = {}) => {
  taruh(T, tabung(.0115, .0115, lebar + .10, 10), besi, [0, y, 0], [0, 0, PI / 2]); for (const s of [-1, 1]) taruh(T, new ConeGeometry(.018, .045, 8), besi, [s * (lebar / 2 + .068), y, 0], [0, 0, -s * PI / 2]);
  const f = (u, v) => { const x = (u - .5) * lebar, bw = tinggi * (1 + (ujung ? .24 * (1 - Math.abs(u - .5) * 2) : 0)); return [x, y - .012 - v * bw, .020 + .012 * sin(u * 9 + v * 5) * v]; }; taruh(T, kain(f, 14, 20), kainP);
  if (besi) taruh(T, pipa(Array.from({ length: 13 }, (_, i) => f(i / 12, 1)), .0062, { seg: 6, n: 26 }), besi);
};
export const bulanSabit = (T, b, y, r = .062) => { const P = []; for (let i = 0; i <= 26; i++) { const a = PI / 2 + .50 + (2 * PI - 1.0) * i / 26; P.push([r * cos(a), r * sin(a)]); } for (let i = 26; i >= 0; i--) { const a = PI / 2 + .62 + (2 * PI - 1.24) * i / 26; P.push([r * .76 * cos(a), r * .76 * sin(a) + r * .17]); } taruh(T, pelat(P, .012, .004), b, [0, y + r + .02, 0]); taruh(T, putar([[.001, .03], [.010, .022], [.018, .006], [.010, -.01], [.014, -.03]], 12), b, [0, y, 0]); };
/* ---------- alas heksagon ---------- */
export const alas = (no, w) => {
  const A = new Group(), R = .66, hx = P => tajam(putar(P, 6)), rot = [0, PI / 6, 0]; // sisi datarnya ngadep depan
  taruh(A, hx([[.001, -.40], [R + .07, -.40], [R + .085, -.385], [R + .085, -.345], [R + .055, -.325], [R - .005, -.318]]), w.gelap, [0, 0, 0], rot); taruh(A, hx([[R - .005, -.320], [R - .015, -.312], [R - .015, -.092], [R - .005, -.085]]), w.sisi, [0, 0, 0], rot); taruh(A, hx([[R - .005, -.088], [R + .055, -.078], [R + .075, -.060], [R + .075, -.018], [R + .058, 0], [R - .055, 0], [R - .062, -.010], [.001, -.010]]), w.muka, [0, 0, 0], rot);
  const ap = (R - .015) * cos(PI / 6); for (let i = 0; i < 6; i++) { const a = i * PI / 3, S = new Group(); S.rotation.y = a; A.add(S); if (i) { taruh(S, pelat(segi(4, .082), .012, .006, segi(4, .058)), w.hias, [0, -.205, ap], [0, 0, 0], [1.5, 1, 1]); taruh(S, new OctahedronGeometry(1, 0), w.batu, [0, -.205, ap + .004], [0, 0, 0], [.062, .042, .020]); } for (const s of [-1, 1]) taruh(S, kotak(.018, .185, .014, .005), w.hias, [s * .235, -.203, ap]); }
  const B = new Group(); B.name = 'lencana'; B.position.set(0, -.185, ap + .055); A.add(B); const hex = r => segi(6, r, PI / 2);
  taruh(B, pelat(hex(.158), .035, .010), w.hias, [0, 0, 0]); taruh(B, pelat(hex(.128), .020, .006), w.batu2 || w.batu, [0, 0, .022]);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) taruh(B, pelat(lengkung([[0, .020], [.070, .046], [.150 - i * .022, .058], [.118 - i * .02, .010], [.05, -.022], [0, -.02]].map(([x, y]) => [x * s, y])), .014, .005), w.hias, [s * .105, .058 - i * .052, -.012 - i * .004], [0, 0, s * (.10 - i * .12)]);
  const angka = tekstur(128, 128, (x) => { x.clearRect(0, 0, 128, 128); x.font = '800 100px "Plus Jakarta Sans",system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = w.angka; x.fillText(no, 64, 70); }); const m = nyala('#fff', { nm: 'angka' + no, map: angka, transparent: true }); taruh(B, new PlaneGeometry(.20, .20), m, [0, 0, .041]);
  return A;
};
export { OctahedronGeometry, IcosahedronGeometry, PlaneGeometry, ConeGeometry, PointLight, Group, Vector3, tajam };
