'use strict';
// Hitungan inti: jadwal shalat, hijriah, puasa, dan EXP.
// Jalan di HP (pakai S global) dan di server notifikasi (dibungkus alat/rakit.mjs jadi lib/inti.js).

const coba = (f, d) => { try { return f(); } catch { return d; } };
const jepit = (x, a, b) => Math.min(b, Math.max(a, x));
const p2 = n => String(n).padStart(2, '0');
const ribu = n => Math.round(n).toLocaleString('id-ID');
const WAJIB = ['subuh', 'dzuhur', 'ashar', 'maghrib', 'isya'];

const setelan = () => ({
  kota: 'Depok', gps: null, hij: 0, kor: {}, off: AMALAN.filter(a => a.off).map(a => a.id), add: [], target: 60, nama: '', depan: 1, bunyi: 1, tk: 1, polos: 0,
  ing: { subuh: 1, dzuhur: 1, ashar: 1, maghrib: 1, isya: 1 },
  push: { susul: 1, tahajud: 1, dzikir: 1, dhuha: 1, quran: 1, puasa: 1, rekap: 1, rapor: 1 }, qjam: 'maghrib', hal: {}, baca: {}, m: 0
});
// Jam pengingat: menit sebelum waktunya habis (susul), sebelum atau sesudah shalat, atau menit dari tengah malam
const JEDA = { susul: { subuh: 25, dzuhur: 45, ashar: 45, maghrib: 20 }, jumat: 60, tahajud: 70, pagi: 25, petang: 30, dhuha: 480, puasa: 1200, rekap: 1290 };
const lengkapi = x => { const d = setelan(); return { ...d, ...x, ing: { ...d.ing, ...x?.ing }, push: { ...d.push, ...x?.push } }; };

/* ---------- waktu, jadwal shalat, hijriah ---------- */
// Lokasi: [nama, lintang, bujur, zona waktu]. 'gps' berarti titik dari HP, dibulatkan ke sekitar 1 km.
const kota = () => S.set.kota === 'gps' && S.set.gps ? S.set.gps : KOTA.find(k => k[0] === S.set.kota) || KOTA[0];
const ZONA = { 7: 'WIB', 8: 'WITA', 9: 'WIT' };
const terdekat = (lat, lng) => KOTA.reduce((a, k) => { const d = Math.hypot(k[1] - lat, (k[2] - lng) * Math.cos(lat * Math.PI / 180)); return d < a[1] ? [k, d] : a; }, [KOTA[0], 1e9]);
const kini = (t = Date.now()) => { const d = new Date(t + kota()[3] * 36e5); return { k: d.toISOString().slice(0, 10), m: d.getUTCHours() * 60 + d.getUTCMinutes() + d.getUTCSeconds() / 60 }; };
const saat = (k, m) => tgl(k).getTime() + (m - kota()[3] * 60) * 6e4; // tanggal + menit lokal jadi waktu dunia (ms)
const tgl = k => new Date(k + 'T00:00:00Z');
const geser = (k, n) => { const d = tgl(k); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const selisih = (a, b) => Math.round((tgl(b) - tgl(a)) / 864e5);
const hariKe = k => tgl(k).getUTCDay();
const jam = m => { m = ((Math.round(m) % 1440) + 1440) % 1440; return p2(m / 60 | 0) + '.' + p2(m % 60); };
const lama = m => { m = Math.max(1, Math.ceil(m)); const j = m / 60 | 0, s = m % 60; return [j && j + ' jam', s && s + ' menit'].filter(Boolean).join(' '); };
const tanggal = (k, th) => { const [y, m, d] = k.split('-').map(Number); return `${d} ${BULAN[m - 1]}${th ? ' ' + y : ''}`; };
const pendek = k => { const [, m, d] = k.split('-').map(Number); return `${d} ${BULAN[m - 1].slice(0, 3)}`; };

// Kriteria Kemenag: Subuh 20 derajat, Isya 18 derajat, bayangan Ashar 1x. Menit pengaman dicocokkan ke tabel Depok Januari 2027.
const AMAN = { subuh: 2.2, terbit: -3.5, dhuha: 2.2, dzuhur: 3.2, ashar: 2.3, maghrib: 2.9, isya: 2.15 };
const hitungJadwal = (k, lat, lng, z) => {
  const R = Math.PI / 180, sin = x => Math.sin(x * R), cos = x => Math.cos(x * R), md = (a, m) => ((a % m) + m) % m;
  const J = tgl(k) / 864e5 + 2440587.5 - lng / 360;
  const mata = h => {
    const D = J + h / 24 - 2451545, g = md(357.529 + .98560028 * D, 360), q = md(280.459 + .98564736 * D, 360);
    const L = q + 1.915 * sin(g) + .02 * sin(2 * g), e = 23.439 - .00000036 * D;
    let t = q / 15 - md(Math.atan2(cos(e) * sin(L), cos(L)) / R / 15, 24);
    if (t > 12) t -= 24; if (t < -12) t += 24;
    return { t, d: Math.asin(sin(e) * sin(L)) / R };
  };
  const siang = h => 12 - mata(h).t + z - lng / 15;
  const sudut = (a, h, pagi) => { const d = mata(h).d, v = Math.acos((-sin(a) - sin(d) * sin(lat)) / (cos(d) * cos(lat))) / R / 15; return siang(h) + (pagi ? -v : v); };
  const ashar = () => { const d = mata(15.5).d; return sudut(-Math.atan(1 / (1 + Math.tan(Math.abs(lat - d) * R))) / R, 15.5); };
  const u = { subuh: sudut(20, 5, 1), terbit: sudut(.8333, 6, 1), dhuha: sudut(-4.5, 6.5, 1), dzuhur: siang(12), ashar: ashar(), maghrib: sudut(.8333, 18), isya: sudut(18, 19) };
  const o = {}; for (const i in u) o[i] = Math.ceil(u[i] * 60 + AMAN[i]) + (S.set.kor[i] || 0);
  o.imsak = o.subuh - 10; return o;
};
const simpanJadwal = {};
const jadwal = k => { const c = kota(); return simpanJadwal[[k, c[1], c[2], c[3], ...WAJIB.map(i => S.set.kor[i] || 0)].join()] ||= hitungJadwal(k, c[1], c[2], c[3]); };
const sepertiga = k => { const s = jadwal(k).subuh, m = jadwal(geser(k, -1)).maghrib; return Math.round(s - (s + 1440 - m) / 3); };
const akhirWaktu = (id, k) => { const j = jadwal(k); return id === 'subuh' ? j.terbit : id === 'dzuhur' ? j.ashar : id === 'ashar' ? j.maghrib : id === 'maghrib' ? j.isya : 1440 + jadwal(geser(k, 1)).subuh; };

const hijri = k => {
  const q = geser(k, S.set.hij); let b = null;
  for (const x of HIJRI) if (x[0] <= q) b = x;
  if (b && q <= HIJRI_AKHIR) return { d: selisih(b[0], q) + 1, b: b[1], t: b[2] };
  return coba(() => { const o = {}; new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC' }).formatToParts(tgl(q)).forEach(x => o[x.type] = parseInt(x.value)); return { d: o.day, b: o.month, t: o.year }; }, { d: 1, b: 1, t: 1448 });
};
const hijriTeks = (k, th = 1) => { const h = hijri(k); return `${h.d} ${BULAN_H[h.b]}${th ? ' ' + h.t : ''}`; };

const puasa = k => {
  const h = hijri(k), w = hariKe(k), P = (st, n, ar, d, r, x = 40, s = '') => ({ st, n, ar, d, r, x, s });
  if (h.b === 9) return P('wajib', 'Puasa Ramadan', 'صيام رمضان', 'Siapa puasa Ramadan karena iman dan berharap pahala, dosanya yang lalu diampuni.', 'HR. Bukhari 38', 60, 'Wajib sebulan penuh');
  if ((h.b === 10 && h.d === 1) || (h.b === 12 && h.d === 10)) return P('haram', h.b === 10 ? 'Idul Fitri' : 'Idul Adha', 'العيد', 'Hari raya, dilarang puasa.', 'HR. Bukhari 1991');
  if (h.b === 12 && h.d > 10 && h.d < 14) return P('haram', 'Hari Tasyrik', 'التشريق', 'Hari makan, minum, dan dzikir.', 'HR. Muslim 1141');
  if (h.b === 12 && h.d === 9) return P('anjur', 'Puasa Arafah', 'صيام عرفة', 'Puasa Arafah diharapkan menghapus dosa setahun lalu dan setahun ke depan.', 'HR. Muslim 1162', 40, 'Buat yang tidak sedang haji');
  if (h.b === 1 && h.d === 9) return P('anjur', "Puasa Tasu'a", 'صيام تاسوعاء', 'Nabi ﷺ berniat puasa tanggal 9 Muharram juga kalau sampai umur tahun berikutnya.', 'HR. Muslim 1134', 40, '9 Muharram');
  if (h.b === 1 && h.d === 10) return P('anjur', 'Puasa Asyura', 'صيام عاشوراء', 'Puasa Asyura diharapkan menghapus dosa setahun yang lalu.', 'HR. Muslim 1162', 40, '10 Muharram');
  const senkam = w === 1 ? 'Senin' : w === 4 ? 'Kamis' : '';
  if (h.d >= 13 && h.d <= 15) return P('anjur', 'Ayyamul bidh', 'الأيام البيض', 'Kalau puasa tiga hari dalam sebulan, pilih tanggal 13, 14, dan 15.', 'HR. Tirmidzi 761', 40, `${h.d} ${BULAN_H[h.b]}${senkam ? ', sekaligus hari ' + senkam : ''}`);
  if (senkam) return P('anjur', 'Puasa ' + senkam, w === 1 ? 'صيام الاثنين' : 'صيام الخميس', 'Amal dihadapkan setiap Senin dan Kamis, dan Nabi ﷺ suka amalnya dihadapkan saat beliau berpuasa.', 'HR. Tirmidzi 747', 40, 'Dari Subuh sampai Maghrib');
  if (h.b === 10) return P('bebas', 'Puasa Syawal', 'ست من شوال', 'Puasa Ramadan lalu diikuti enam hari Syawal seperti puasa setahun.', 'HR. Muslim 1164', 40, 'Enam hari, boleh tidak berurutan');
  if (h.b === 8 && h.d < 29) return P('bebas', "Puasa Sya'ban", 'صيام شعبان', "Di luar Ramadan, Nabi ﷺ paling banyak puasa di bulan Sya'ban.", 'HR. Bukhari 1969', 40, w === 5 ? 'Jumat saja makruh, gandeng Kamis atau Sabtu' : 'Bulan yang paling banyak dipuasai Nabi');
  return P('bebas', 'Puasa lain', 'الصيام', 'Puasa sunnah yang paling dicintai Allah adalah puasa Daud, sehari puasa dan sehari tidak.', 'HR. Bukhari 1131', 40, w === 5 ? 'Jumat saja makruh, gandeng Kamis atau Sabtu' : 'Daud, qadha, atau nadzar');
};

/* ---------- amalan dan EXP ---------- */
const PETA = {};
const susunPeta = () => { for (const i in PETA) delete PETA[i]; for (const a of AMALAN) PETA[a.id] = a; for (const c of S.set.add) PETA[c.id] = { id: c.id, g: 'sendiri', n: c.n, s: 'Buatan sendiri', ar: '', t: 'cek', x: [0, 5, 10, 20, 40][c.tk], tk: c.tk, arsip: c.x }; };
const info = (id, k) => {
  const a = PETA[id], w = hariKe(k);
  if (id === 'puasa') { const q = puasa(k); return { ...a, ...q, t: 'puasa', nm: q.n }; }
  if (w === 5 && id === 'dzuhur') return { ...a, ...JUMAT };
  if (w === 5 && id === 'qbl_dzuhur') return { ...a, n: 'Sunnah sebelum Jumat', s: '2 rakaat sekali salam, sebisanya', ar: 'قبل الجمعة', d: 'Shalat sunnah sebisanya, lalu diam saat imam berkhutbah: diampuni dosanya sampai Jumat berikutnya.', r: 'HR. Bukhari 883' };
  if (w === 5 && id === 'bdy_dzuhur') return { ...a, n: "Ba'diyah Jumat", s: '4 rakaat, atau 2 kalau di rumah', ar: 'بعد الجمعة', d: 'Kalau shalat sunnah setelah Jumat, kerjakan empat rakaat.', r: 'HR. Muslim 881' };
  return a;
};
const aktif = k => {
  const h = hijri(k), w = hariKe(k), q = puasa(k);
  return Object.values(PETA).filter(a => !a.arsip && !S.set.off.includes(a.id) && (a.hanya !== 'ramadan' || h.b === 9) && (a.hanya !== 'jumat' || w === 5) && (a.id !== 'puasa' || q.st !== 'haram')).map(a => a.id);
};
const nilai = (id, v, k) => {
  const a = PETA[id]; if (!a || !v) return 0;
  switch (a.t) {
    case 'shalat': return a.x[v] || 0;
    case 'rakaat': return a.x + a.a * (Math.min(v, a.max) / 2 - 1);
    case 'halaman': return a.x * Math.min(v, a.cap);
    case 'kali': return a.x * Math.min(v, a.max);
    case 'hitung': return Math.floor(a.x * Math.min(1, v / a.max));
    case 'puasa': return puasa(k).x;
    default: return a.x;
  }
};
const beres = (id, v) => { const a = PETA[id]; return a.t === 'hitung' || a.t === 'kali' ? v >= a.max : v > 0; };
const BERAT = [0, 5, 10, 20], CAP_P = 60, PENUH = 171;
const hidup = p => (p || []).filter(x => !x.x);
const hitungHari = (k, hari) => {
  const h = hari[k], r = { w: 0, s: 0, p: 0, b: 0, f: 0, j: 0, tot: 0, run: 0 }; if (!h) return r;
  for (const id in h.a) {
    const v = h.a[id], x = nilai(id, v, k); if (!v || !PETA[id]) continue;
    if (PETA[id].t === 'shalat') { r.w += x; r.f++; if (v === 4) r.j++; } else if (id === 'puasa' && puasa(k).st === 'wajib') r.w += x; else r.s += x;
  }
  r.p = Math.min(CAP_P, hidup(h.p).reduce((t, x) => t + (BERAT[x.d] || 0), 0));
  return r;
};
const berisi = h => h && (h.u || hidup(h.p).length || Object.values(h.a).some(Boolean));
const rekap = (hari, T) => {
  const ks = Object.keys(hari).filter(k => k <= T && berisi(hari[k])).sort(), o = { hr: {}, total: 0, runtun: 0, terpanjang: 0, awal: ks[0] || T };
  let run = 0;
  if (ks.length) for (let k = ks[0]; k <= T; k = geser(k, 1)) {
    const r = hitungHari(k, hari);
    if (r.f === 5) { run++; r.b = Math.min(50, run * 5); } else if (!hari[k]?.u && k !== T) run = 0;
    r.run = run; r.tot = r.w + r.s + r.p + r.b; o.total += r.tot; o.hr[k] = r; o.terpanjang = Math.max(o.terpanjang, run);
  }
  o.runtun = run; return o;
};
// Tujuh pangkat. Kebuka kalau runtutan terpanjang DAN total EXP-nya kena. Sekali kebuka ga ditarik lagi. h = hari istiqomah, x = EXP
const PANGKAT = [
  { n: 'Bronze', g: 'Rekrut', h: 0, x: 0 }, { n: 'Silver', g: 'Prajurit', h: 3, x: 400 }, { n: 'Gold', g: 'Ksatria', h: 7, x: 1000 }, { n: 'Platinum', g: 'Kapten', h: 14, x: 2500 },
  { n: 'Diamond', g: 'Panglima', h: 30, x: 6000 }, { n: 'Emerald', g: 'Ulama Ksatria', h: 60, x: 12500 }, { n: 'Al-Mukhlis', g: 'Panglima Tertinggi', h: 100, x: 22000 }
];
const pangkat = r => { let i = 1; while (i < 7 && r.terpanjang >= PANGKAT[i].h && r.total >= PANGKAT[i].x) i++; return i; };
const kapanPangkat = r => { const o = ['', r.awal]; let t = 0, m = 0; for (const k of Object.keys(r.hr).sort()) { t += r.hr[k].tot; m = Math.max(m, r.hr[k].run); while (o.length < 8 && m >= PANGKAT[o.length - 1].h && t >= PANGKAT[o.length - 1].x) o.push(k); } return o; };
const NOL = { w: 0, s: 0, p: 0, b: 0, f: 0, j: 0, tot: 0, run: 0 };

const rapi = o => Array.isArray(o) ? o.map(rapi) : o && typeof o === 'object' ? Object.fromEntries(Object.keys(o).sort().filter(k => o[k] !== undefined).map(k => [k, rapi(o[k])])) : o;
const sama = (a, b) => JSON.stringify(rapi(a)) === JSON.stringify(rapi(b));
const gabung = (a, b) => {
  const n = x => ({ a: x?.a || {}, p: x?.p || [], u: x?.u || 0, m: x?.m || 0 }); a = n(a); b = n(b); const [t, y] = a.m >= b.m ? [b, a] : [a, b], p = new Map();
  for (const x of [...t.p, ...y.p]) { const z = p.get(x.i); p.set(x.i, z && z.x && !x.x && !(x.v > (z.v || 0)) ? z : x); }
  return { a: { ...t.a, ...y.a }, p: [...p.values()], u: y.u, m: Math.max(a.m, b.m) };
};
const jml = (ks, r) => ks.reduce((o, k) => { const x = r.hr[k] || NOL; o.w += x.w + x.b; o.s += x.s; o.p += x.p; o.tot += x.tot; o.f += x.f; o.j += x.j; if (x.f === 5) o.penuh++; return o; }, { w: 0, s: 0, p: 0, tot: 0, f: 0, j: 0, penuh: 0 });
