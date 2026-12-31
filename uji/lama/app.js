'use strict';
{
/* ---------- alat kecil ---------- */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const coba = (f, d) => { try { return f(); } catch { return d; } };
const jepit = (x, a, b) => Math.min(b, Math.max(a, x));
const p2 = n => String(n).padStart(2, '0');
const ribu = n => Math.round(n).toLocaleString('id-ID');
const ik = n => `<svg class="ik" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const tenang = matchMedia('(prefers-reduced-motion:reduce)');
$('#defs').innerHTML = Object.entries(IKON).map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24">${v}</symbol>`).join('');

/* ---------- data tersimpan ---------- */
const KUNCI = 'ttbb1', WAJIB = ['subuh', 'dzuhur', 'ashar', 'maghrib', 'isya'];
const setelan = () => ({ kota: 'Depok', hij: 0, kor: {}, off: AMALAN.filter(a => a.off).map(a => a.id), add: [], target: 60, depan: 1, bunyi: 1, lv: 1, ing: { subuh: 1, dzuhur: 1, ashar: 1, maghrib: 1, isya: 1 }, ics: { menit: 0, malam: 1, dzikir: 0, puasa: 1 }, m: 0 });
let S = coba(() => { const x = JSON.parse(localStorage.getItem(KUNCI)); return x && x.hari ? { set: { ...setelan(), ...x.set }, hari: x.hari } : null; }) || { set: setelan(), hari: {} };
const H = k => S.hari[k] ||= { a: {}, p: [], u: 0, m: 0 };
const lokal = () => coba(() => localStorage.setItem(KUNCI, JSON.stringify(S)));
const simpan = k => {
  if (k === 'atur') S.set.m = Date.now(); else H(k).m = Date.now();
  lokal(); kirim(k === 'atur' ? 'atur' : 'bulan-' + k.slice(0, 7));
};

/* ---------- waktu, jadwal shalat, hijriah ---------- */
const kota = () => KOTA.find(k => k[0] === S.set.kota) || KOTA[0];
const ZONA = { 7: 'WIB', 8: 'WITA', 9: 'WIT' };
const kini = () => { const d = new Date(Date.now() + kota()[3] * 36e5); return { k: d.toISOString().slice(0, 10), m: d.getUTCHours() * 60 + d.getUTCMinutes() + d.getUTCSeconds() / 60 }; };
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
let simpanJadwal = {};
const jadwal = k => { const c = kota(); return simpanJadwal[k + c[0]] ||= hitungJadwal(k, c[1], c[2], c[3]); };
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
let PETA = {};
const susunPeta = () => { PETA = {}; for (const a of AMALAN) PETA[a.id] = a; for (const c of S.set.add) PETA[c.id] = { id: c.id, g: 'sendiri', n: c.n, s: 'Buatan sendiri', ar: '', t: 'cek', x: [0, 5, 10, 20, 40][c.tk], tk: c.tk, arsip: c.x }; };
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
const butuh = n => 150 + 50 * (n - 1);
const level = t => { let n = 1; while (t >= butuh(n)) { t -= butuh(n); n++; } return { n, isi: t, dari: butuh(n) }; };
const NOL = { w: 0, s: 0, p: 0, b: 0, f: 0, j: 0, tot: 0, run: 0 };

/* ---------- rasa: getar, bunyi, magnet, EXP terbang ---------- */
const getar = (() => {
  const l = document.createElement('label'), i = document.createElement('input'); i.type = 'checkbox'; i.setAttribute('switch', ''); l.append(i); l.style.display = 'none'; document.head.append(l);
  return () => coba(() => navigator.vibrate ? navigator.vibrate(9) : l.click());
})();
let suara = null;
const lonceng = () => coba(() => {
  if (!S.set.bunyi) return; suara ||= new (self.AudioContext || self.webkitAudioContext)(); suara.resume();
  [[392, 0], [523.25, .32], [659.25, .64], [523.25, 1.25]].forEach(([f, t]) => { const o = suara.createOscillator(), g = suara.createGain(), a = suara.currentTime + t; o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(.2, a + .03); g.gain.exponentialRampToValueAtTime(.0008, a + 1.7); o.connect(g).connect(suara.destination); o.start(a); o.stop(a + 1.8); });
});
let tempel = null;
const tarikMagnet = e => {
  const { el, r } = tempel, k = +el.dataset.m || .15, x = e.clientX - r.left, y = e.clientY - r.top;
  el.style.setProperty('--mx', x + 'px'); el.style.setProperty('--my', y + 'px');
  if (!tenang.matches) el.style.transform = `translate3d(${jepit((x - r.width / 2) * k, -14, 14)}px,${jepit((y - r.height / 2) * k, -14, 14)}px,0) scale(${k > .1 ? 1.05 : 1.008})`;
};
const lepasMagnet = () => { if (!tempel) return; tempel.el.classList.remove('mg'); tempel.el.style.transform = ''; tempel = null; };
const tempelMagnet = (el, e) => { lepasMagnet(); tempel = { el, r: el.getBoundingClientRect() }; el.classList.add('mg'); tarikMagnet(e); };
document.addEventListener('pointerdown', e => { const el = e.target.closest?.('[data-m]'); if (el && e.pointerType !== 'mouse') tempelMagnet(el, e); }, { passive: true });
document.addEventListener('pointermove', e => {
  if (e.pointerType === 'mouse') { const el = e.target.closest?.('[data-m]'); if (!el) return lepasMagnet(); if (tempel?.el !== el) return tempelMagnet(el, e); }
  if (tempel) tarikMagnet(e);
}, { passive: true });
for (const t of ['pointerup', 'pointercancel', 'scroll', 'blur']) addEventListener(t, e => { if (e.pointerType !== 'mouse') lepasMagnet(); }, { passive: true, capture: true });

const lapis = () => $('#lembar').open ? $('#lembar') : document.body;
const terbang = (a, x) => {
  if (tenang.matches || !a) return;
  const b = $('#lv').getBoundingClientRect(), x0 = jepit(a.left + a.width / 2, 20, innerWidth - 20), y0 = jepit(a.top + a.height / 2, 20, innerHeight - 20);
  const x1 = b.left + b.width / 2, y1 = b.bottom < 0 ? -20 : b.top + b.height / 2, w = lapis();
  const t = document.createElement('div'); t.className = 'plus num'; t.textContent = '+' + x; w.append(t);
  t.animate([{ transform: `translate(${x0 - 16}px,${y0 - 10}px) scale(.6)`, opacity: 0 }, { transform: `translate(${x0 - 16}px,${y0 - 46}px) scale(1.1)`, opacity: 1, offset: .3 }, { transform: `translate(${x0 - 16}px,${y0 - 74}px) scale(1)`, opacity: 0 }], { duration: 1050, easing: 'ease-out' }).finished.then(() => t.remove(), () => t.remove());
  for (let i = 0; i < 7; i++) {
    const d = document.createElement('i'), s = Math.random() * 6.28, q = 20 + Math.random() * 30; d.className = 'tetes'; w.append(d);
    d.animate([{ transform: `translate(${x0}px,${y0}px) scale(.3)` }, { transform: `translate(${x0 + Math.cos(s) * q}px,${y0 + Math.sin(s) * q}px) scale(1)`, offset: .32, easing: 'cubic-bezier(.75,0,.95,.5)' }, { transform: `translate(${x1}px,${y1}px) scale(.4)` }], { duration: 700 + i * 55, easing: 'cubic-bezier(.2,.8,.4,1)' }).finished.then(() => { d.remove(); if (!i) { const l = $('#lv'); l.classList.remove('deg'); void l.offsetWidth; l.classList.add('deg'); } }, () => d.remove());
  }
};
let tkabar;
const kabar = (t, aksi, f) => { const k = $('#kabar'); lapis().append(k); k.innerHTML = `<span></span>${aksi ? '<button></button>' : ''}`; k.firstChild.textContent = t; if (aksi) { k.lastChild.textContent = aksi; k.lastChild.onclick = () => { k.classList.remove('on'); f(); }; } void k.offsetWidth; k.classList.add('on'); clearTimeout(tkabar); tkabar = setTimeout(() => k.classList.remove('on'), aksi ? 5200 : 2600); };

/* ---------- keadaan layar ---------- */
let TAB = 'beranda', K = kini().k, R = null, PIL = null, tpil, GR = 'semua';
const P = { mode: 'minggu', off: 0, pilih: null, contoh: false };
const NAV = [['beranda', 'Beranda'], ['amalan', 'Amalan'], ['performa', 'Performa'], ['pengingat', 'Pengingat'], ['atur', 'Atur']];
$('#nav').innerHTML = NAV.map(([i, n]) => `<button data-tab="${i}" data-m=".16">${ik(i)}<span>${n}</span></button>`).join('');
const seni = (x = '') => `<div class="seni" aria-hidden="true"><svg viewBox="0 0 496 340">${['o1', 'o2', 'o3', 'bar'].map(i => `<path d="${SENI[i]}"/>`).join('')}</svg><svg viewBox="0 0 496 340" class="i1"><path d="${SENI.i1}"/></svg><svg viewBox="0 0 496 340" class="i2"><path d="${SENI.i2}"/></svg><svg viewBox="0 0 496 340" class="i3"><path d="${SENI.wash}" opacity=".45"/><path d="${SENI.blob}"/></svg>${x}</div>`;
$('#seni-depan').outerHTML = seni();
$('#hr-g').innerHTML = seni('<i class="jatuh"></i><b class="num" id="n-exp"></b><span class="ket k1"><b class="num" id="k-w"></b>Wajib</span><span class="ket k2"><b class="num" id="k-s"></b>Sunnah</span><span class="ket k3" id="k-e"></span>');

const hitungUlang = () => { R = rekap(S.hari, kini().k); };
const ubah = (k, id, v, el) => {
  const h = H(k), v0 = h.a[id] || 0; if (v === v0) return;
  const asal = el?.getBoundingClientRect(), l0 = level(R.total).n, x0 = nilai(id, v0, k); h.a[id] = v; simpan(k); hitungUlang();
  const dx = nilai(id, v, k) - x0; getar(); cat();
  if (dx > 0) { terbang(asal, dx); if (PETA[id].t === 'shalat' && k === kini().k) { const j = $('.jatuh'); j.classList.remove('jln'); void j.offsetWidth; j.classList.add('jln'); } }
  const l1 = level(R.total).n; if (l1 > l0 && l1 > S.set.lv) { S.set.lv = l1; simpan('atur'); setTimeout(() => naikLevel(l1), 950); }
};
const naikLevel = n => {
  const d = document.createElement('div'); d.id = 'level'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Naik level ' + n);
  d.innerHTML = `<div class="g"><b class="num">${n}</b></div><h2>Naik level</h2><p>EXP cuma ngukur rutinnya. Yang nilai tetap Allah, jadi jangan ujub.</p><button class="tb" data-m=".15">Lanjut</button>`;
  lapis().append(d); const b = $('button', d); b.focus(); b.onclick = () => d.remove(); getar();
};

/* ---------- slider status shalat ---------- */
const relHTML = (id, k, kunci) => {
  const v = S.hari[k]?.a[id] || 0, a = PETA[id], lb = STATUS.map((s, i) => `<span><b>${s}</b>${i ? `<small class="num">+${a.x[i]}</small>` : ''}</span>`).join('');
  return `<div class="rel" role="slider" tabindex="0" data-rel="${id}" data-v="${v}" style="--p:${v}" aria-label="Status shalat ${info(id, k).n}" aria-valuemin="0" aria-valuemax="4" aria-valuenow="${v}" aria-valuetext="${STATUS_P[v]}"${kunci ? ' aria-disabled="true"' : ''}><div class="lb">${lb}</div><div class="kn" aria-hidden="true"><div>${lb}</div></div></div>`;
};
const kDari = el => el.closest('[data-k]')?.dataset.k || kini().k;
let tr = null;
const goyang = el => { el.classList.remove('goyang'); void el.offsetWidth; el.classList.add('goyang'); };
document.addEventListener('pointerdown', e => {
  const el = e.target.closest?.('.rel'); if (!el || e.button) return;
  if (el.getAttribute('aria-disabled')) { goyang(el); kabar('Belum masuk waktunya. Lagi jamak? Nyalain udzur di tab Amalan.'); return; }
  coba(() => el.setPointerCapture(e.pointerId)); tr = { el, r: el.getBoundingClientRect(), x0: e.clientX, v0: +el.dataset.v, n: +el.dataset.v, gerak: false }; el.classList.add('tarik');
});
document.addEventListener('pointermove', e => {
  if (!tr) return; if (!tr.gerak && Math.abs(e.clientX - tr.x0) < 5) return; tr.gerak = true;
  const u = (tr.r.width - 8) / 5, p = jepit((e.clientX - tr.r.left - 4) / u - .5, 0, 4), n = Math.round(p), f = p - n;
  tr.el.style.setProperty('--p', n + Math.sign(f) * Math.pow(Math.abs(f) * 2, 2.6) / 2); // makin dekat posisi, makin ketarik
  if (n !== tr.n) { tr.n = n; tr.el.dataset.v = n; getar(); }
});
const lepasRel = (e, batal) => {
  if (!tr) return; const { el, r, v0 } = tr, n = batal ? v0 : tr.gerak ? tr.n : jepit(Math.floor((e.clientX - r.left - 4) / ((r.width - 8) / 5)), 0, 4);
  tr = null; el.classList.remove('tarik'); el.style.setProperty('--p', n); el.dataset.v = n; if (!batal) setRel(el, n);
};
addEventListener('pointerup', e => lepasRel(e)); addEventListener('pointercancel', e => lepasRel(e, true));
const setRel = (el, n) => {
  const id = el.dataset.rel, k = kDari(el);
  if (el.closest('#hero')) { PIL = id; clearTimeout(tpil); tpil = setTimeout(() => { PIL = null; if (!tr) hero(); }, 5000); }
  ubah(k, id, n, el);
};
document.addEventListener('keydown', e => {
  const el = e.target.closest?.('.rel'); if (!el || el.getAttribute('aria-disabled')) return;
  const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key], v = +el.dataset.v, n = e.key === 'Home' ? 0 : e.key === 'End' ? 4 : d ? jepit(v + d, 0, 4) : null;
  if (n === null) return; e.preventDefault(); setRel(el, n);
});

/* ---------- beranda ---------- */
const pilihShalat = () => {
  const n = kini(), j = jadwal(n.k), a = S.hari[n.k]?.a || {}, masuk = WAJIB.filter(i => j[i] <= n.m);
  const kosong = masuk.filter(i => !a[i]).pop(); if (kosong) return kosong;
  return WAJIB.find(i => j[i] > n.m) || 'isya';
};
const terkunci = (id, k) => k === kini().k && jadwal(k)[id] > kini().m && !S.hari[k]?.a[id] && !S.hari[k]?.u; // udzur membuka kunci buat yang menjamak
let heroK = '';
const hero = () => {
  const n = kini(), j = jadwal(n.k), id = PIL || pilihShalat(), v = S.hari[n.k]?.a[id] || 0, r = R.hr[n.k] || NOL, belum = j[id] > n.m, ah = akhirWaktu(id, n.k);
  $('#hr-n').textContent = `${info(id, n.k).n} ${jam(j[id])}`;
  $('#hr-s').textContent = v ? `${STATUS_P[v]}, +${nilai(id, v, n.k)} EXP` : belum ? `${lama(j[id] - n.m)} lagi` : n.m < ah ? `Sisa ${lama(ah - n.m)}` : 'Waktunya lewat, belum dicatat';
  const kunci = terkunci(id, n.k), tanda = id + n.k + kunci, el = $('#hr-r'); el.dataset.k = n.k;
  if (heroK !== tanda) { heroK = tanda; el.innerHTML = relHTML(id, n.k, kunci); } else catRel(el);
  const q = Math.min(1, r.s / S.set.target), g = $('#hr-g .seni');
  g.style.setProperty('--a', (12 + 160 * r.f / 5) / 3.4 + '%'); g.style.setProperty('--b', (60 + 46 * q) / 3.4 + '%');
  g.style.setProperty('--z', r.tot ? .56 + .44 * Math.min(1, r.tot / (PENUH + S.set.target)) : .13);
  $('#n-exp').textContent = r.tot || ''; $('#k-w').textContent = r.f + '/5'; $('#k-s').textContent = `${r.s}/${S.set.target}`;
  $('#k-e').innerHTML = r.tot ? 'EXP<br>hari ini' : 'Belum ada<br>EXP hari ini';
  if ($('#lima').dataset.k !== n.k) { $('#lima').dataset.k = n.k; $('#lima').innerHTML = WAJIB.map(i => `<button data-pilih="${i}"><i class="g" data-m=".22">${ik(i)}<u hidden>${ik('cek')}</u></i><span>${info(i, n.k).n}</span><small class="num"></small></button>`).join(''); }
  $$('#lima button').forEach(b => {
    const i = b.dataset.pilih, w = S.hari[n.k]?.a[i], lw = !w && ahLewat(i, n), u = $('u', b);
    b.setAttribute('aria-pressed', i === id); b.setAttribute('aria-label', `${info(i, n.k).n} ${jam(j[i])}, ${w ? STATUS_P[w] : lw ? 'lewat, belum dicatat' : j[i] > n.m ? 'belum masuk' : 'belum dicatat'}`);
    u.hidden = !w && !lw; u.className = lw ? 'lw' : ''; $('small', b).textContent = jam(j[i]);
  });
};
const ahLewat = (i, n) => n.m >= akhirWaktu(i, n.k);
const catRel = w => $$('.rel', w).forEach(el => { if (tr?.el === el) return; const v = S.hari[kDari(el)]?.a[el.dataset.rel] || 0; el.dataset.v = v; el.style.setProperty('--p', v); el.setAttribute('aria-valuenow', v); el.setAttribute('aria-valuetext', STATUS_P[v]); });
const strip = () => {
  const l = level(R.total), r = R.hr[kini().k] || NOL;
  $('#lv-n').textContent = l.n; $('#lv').setAttribute('aria-label', `Level ${l.n}, ${l.isi} dari ${l.dari} EXP`); $('#lv .is').setAttribute('stroke-dashoffset', 100 - 100 * l.isi / l.dari); $('#lv .is').style.opacity = l.isi ? 1 : 0;
  if (!$('#strip .pj')) $('#strip').innerHTML = '<span class="br"><span class="sr"></span><small class="num"></small></span><span class="pj"><i></i></span><span class="br"><small></small><small></small></span>';
  const [a, b, c, d] = $$('#strip .sr,#strip small'); a.textContent = 'Level ' + l.n; b.textContent = `${ribu(l.isi)} / ${ribu(l.dari)} EXP`; $('#strip .pj i').style.setProperty('--l', 100 * l.isi / l.dari + '%');
  c.textContent = `Hari ini +${r.tot}`; d.textContent = R.runtun ? `Istiqomah ${R.runtun} hari` : 'Istiqomah mulai dari 5 waktu lengkap';
};
const JAMNYA = { malam: ['tahajud', 'witir', 'istighfar', 'tilawah'], subuh: ['qbl_subuh', 'dz_pagi', 'dz_shalat', 'puasa', 'tilawah'], pagi: ['dhuha', 'puasa', 'dz_pagi', 'tilawah', 'murojaah', 'sedekah'], dzuhur: ['qbl_dzuhur', 'bdy_dzuhur', 'puasa', 'dz_shalat', 'tilawah', 'sedekah'], ashar: ['dz_petang', 'puasa', 'dz_shalat', 'tilawah', 'istighfar', 'ortu'], maghrib: ['bdy_maghrib', 'dz_petang', 'dz_shalat', 'tilawah', 'murojaah'], isya: ['bdy_isya', 'tarawih', 'witir', 'mulk', 'murojaah', 'tilawah', 'istighfar'] };
const masa = () => { const n = kini(), j = jadwal(n.k); return n.m < j.subuh ? 'malam' : n.m < j.terbit ? 'subuh' : n.m < j.dzuhur ? 'pagi' : n.m < j.ashar ? 'dzuhur' : n.m < j.maghrib ? 'ashar' : n.m < j.isya ? 'maghrib' : 'isya'; };
const saran = () => {
  const n = kini(), a = aktif(n.k), m = masa(), q = puasa(n.k), h = S.hari[n.k]?.a || {};
  let l = JAMNYA[m].slice(); if (hariKe(n.k) === 5 && m !== 'malam' && m !== 'isya') l.unshift('kahfi');
  l.push(...S.set.add.filter(c => !c.x).map(c => c.id));
  return l.filter(i => a.includes(i) && !beres(i, h[i]) && (i !== 'puasa' || q.st !== 'bebas'));
};
const arab = x => x.ar ? `<span class="ar" lang="ar">${x.ar}</span>` : `<span style="font-family:var(--serif)">${esc(x.n.slice(0, 1).toUpperCase())}</span>`;
const kartu = (id, k) => { const x = info(id, k); return `<div class="kartu g" data-id="${id}" data-m=".05"><button class="mk ar" data-buka="${id}" aria-label="Buka ${esc(x.n)}">${arab(x)}</button><div class="nm">${esc(x.n)}</div><div class="bw"><span class="xp num"></span><button class="cek" data-aksi="${id}" data-m=".35"></button></div></div>`; };
const deret = () => { const l = saran(), k = kini().k, d = $('#deret'); d.dataset.k = k; d.innerHTML = l.length ? l.map(i => kartu(i, k)).join('') : '<div class="g kosong" style="flex:1"><b>Yang pas buat jam ini udah beres</b>Sisanya ada di tab Amalan.</div>'; };
const logHTML = k => hidup(S.hari[k]?.p).slice().reverse().map(p => `<div class="g log"><span><b>${esc(p.t)}</b>${p.n ? `<small>Niat: ${esc(p.n)}</small>` : ''}</span><span class="xp num">+${BERAT[p.d] || 0}</span><button class="bl" data-buang="${esc(p.i)}" aria-label="Hapus ${esc(p.t)}">${ik('hapus')}</button></div>`).join('');
const logs = () => { const k = kini().k, l = $('#logs'); l.dataset.k = k; l.innerHTML = logHTML(k); };
const susul = () => {
  const n = kini(), y = geser(n.k, -1), h = S.hari[y], el = $('#susul'), kos = 5 - (R.hr[y]?.f || 0);
  el.hidden = !(R.awal <= y && kos > 0 && !h?.u); if (!el.hidden) el.innerHTML = `<span>Kemarin ada ${kos} shalat yang belum dicatat.</span><button class="pil" data-hari="${y}" data-m=".2">Isi</button>`;
};
const kepala = () => { const n = kini(); $('#h-hij').textContent = hijriTeks(n.k); $('#h-mas').textContent = `${HARI[hariKe(n.k)]}, ${pendek(n.k)} ${n.k.slice(0, 4)} di ${kota()[0]}`; };

/* ---------- tab amalan ---------- */
const baris = (id, k) => {
  const x = info(id, k), sh = x.t === 'shalat', masukBelum = sh && terkunci(id, k);
  const kanan = sh ? '<span class="xp num"></span>' : ['rakaat', 'halaman', 'kali'].includes(x.t) ? `<span class="step"><button data-kurang="${id}" aria-label="Kurangi ${esc(x.n)}">${ik('kurang')}</button><b class="num"></b><button data-aksi="${id}" aria-label="Tambah ${esc(x.n)}">${ik('tambah')}</button></span>` : `<button class="cek" data-aksi="${id}" data-m=".35"></button>`;
  return `<div class="baris g${sh ? ' sh' : ''}" data-id="${id}" data-m=".02"><button class="mk ar" data-buka="${id}" aria-label="Buka ${esc(x.n)}">${arab(x)}</button><button class="nm" data-buka="${id}" tabindex="-1"><b>${esc(x.n)}</b><small>${sh ? jam(jadwal(k)[id]) + (masukBelum ? ', belum masuk' : '') : esc(x.s || '')}</small>${sh ? '' : '<small class="xp num"></small>'}</button>${kanan}${sh ? relHTML(id, k, masukBelum) : ''}</div>`;
};
const amalan = () => {
  const T = kini().k; if (K > T) K = T;
  $('#am-j').textContent = K === T ? 'Hari ini' : K === geser(T, -1) ? 'Kemarin' : `${HARI[hariKe(K)]}, ${tanggal(K)}`;
  $('#am-tgl').max = T; $('#am-tgl').value = K; $('#am-uz').checked = !!S.hari[K]?.u; $('#am-uz').parentElement.dataset.k = K;
  const aw = selisih(K, T) > 13 ? geser(K, -3) : geser(T, -13);
  $('#tgls').innerHTML = Array.from({ length: 14 }, (_, i) => geser(aw, i)).filter(k => k <= T).map(k => `<button class="g" data-hari="${k}" aria-pressed="${k === K}" aria-label="${HARI[hariKe(k)]} ${tanggal(k)}">${HARI3[hariKe(k)]}<b class="num">${+k.slice(8)}</b><i></i></button>`).join('');
  const a = aktif(K), g = GRUP.filter(([i]) => i === 'produktif' || a.some(x => PETA[x].g === i));
  if (!g.some(([i]) => i === GR)) GR = 'semua';
  $('#chips').innerHTML = [['semua', 'Semua'], ...g].map(([i, n]) => `<button data-grup="${i}" aria-pressed="${i === GR}">${n}</button>`).join('');
  const d = $('#daftar'); d.dataset.k = K;
  d.innerHTML = g.filter(([i]) => GR === 'semua' || GR === i).map(([i, n]) => `<div class="grup" data-g="${i}"><div class="jd"><h2>${n}</h2><small class="num"></small></div>${i === 'produktif' ? `<button class="g cari" data-buka="produktif" data-m=".03"><span>Catat amalan produktif</span><i>${ik('tambah')}</i></button>${logHTML(K)}` : a.filter(x => PETA[x].g === i).map(x => baris(x, K)).join('')}</div>`).join('');
};

/* ---------- cat ulang angka tanpa membangun ulang elemen ---------- */
const cat = () => {
  hero(); strip(); susul();
  $$('[data-id]').forEach(el => {
    const id = el.dataset.id, k = kDari(el), x = info(id, k), v = S.hari[k]?.a[id] || 0, ok = beres(id, v), e = nilai(id, v, k); el.classList.toggle('ok', ok);
    const xp = $('.xp', el), dasar = x.t === 'halaman' ? `+${x.x} EXP per halaman` : x.t === 'kali' ? `+${x.x} EXP per shalat` : x.t === 'rakaat' ? `Mulai +${x.x} EXP` : x.t === 'shalat' ? '' : `+${x.x} EXP`;
    if (xp) xp.textContent = v && x.t === 'shalat' ? `+${e}` : v ? `+${e} EXP` : el.classList.contains('kartu') ? (x.t === 'halaman' || x.t === 'kali' ? '+2' : '+' + x.x) + ' EXP' : dasar;
    const c = $('.cek', el); if (c) { const plus = ['halaman', 'kali', 'rakaat'].includes(x.t); c.innerHTML = plus && v ? `<b class="num">${v}</b>` : x.t === 'hitung' ? `<b class="num" style="font-size:14px">${v}</b>` : ik(plus ? 'tambah' : 'cek'); c.setAttribute('aria-label', plus ? `Tambah ${x.n}` : x.t === 'hitung' ? `Hitung ${x.n}` : `Tandai ${x.n} selesai`); if (!plus && x.t !== 'hitung') c.setAttribute('aria-pressed', ok); }
    const s = $('.step b', el); if (s) s.textContent = v;
  });
  catRel($('#daftar')); const lb = $('#isi'); if (lb.dataset.k) catRel(lb);
  if (TAB === 'amalan') {
    $$('.grup').forEach(g => { const i = g.dataset.g, a = aktif(K).filter(x => PETA[x].g === i), n = i === 'produktif' ? hidup(S.hari[K]?.p).length : a.filter(x => beres(x, S.hari[K]?.a[x] || 0)).length; $('.jd small', g).textContent = i === 'produktif' ? (n ? `+${R.hr[K]?.p || 0} EXP` : '') : `${n} dari ${a.length}`; });
    $$('#tgls [data-hari]').forEach(b => $('i', b).style.setProperty('--f', (R.hr[b.dataset.hari]?.f || 0) * 20 + '%'));
  }
};
const langkah = x => x.t === 'rakaat' ? 2 : 1;
const aksi = (id, k, el) => {
  const x = info(id, k), v = S.hari[k]?.a[id] || 0;
  if (x.t === 'hitung') return buka(id, k);
  if (['rakaat', 'halaman', 'kali'].includes(x.t)) return v >= x.max ? kabar(`Mentok di ${x.max}.`) : ubah(k, id, v + langkah(x), el);
  ubah(k, id, v ? 0 : 1, el);
};

/* ---------- lembar bawah ---------- */
const L = $('#lembar');
const tampil = (h, k, id) => { const i = $('#isi'); i.innerHTML = `<button class="pg" data-tutup aria-label="Tutup"></button>${h}`; if (k) i.dataset.k = k; else delete i.dataset.k; i.dataset.buka = id || ''; if (!L.open) { L.showModal(); $('#isi').scrollTop = 0; } document.activeElement?.blur?.(); };
const tutup = () => { if (L.open) L.close(); };
L.addEventListener('close', () => { delete $('#isi').dataset.k; document.body.append($('#kabar')); });
L.addEventListener('click', e => { if (e.target === L) tutup(); });
{ let y0 = null, dy = 0; const i = $('#isi');
  i.addEventListener('pointerdown', e => { if (!e.target.closest('.pg')) return; y0 = e.clientY; dy = 0; i.style.animation = 'none'; i.style.transition = 'none'; coba(() => e.target.closest('.pg').setPointerCapture(e.pointerId)); });
  i.addEventListener('pointermove', e => { if (y0 === null) return; dy = Math.max(0, e.clientY - y0); i.style.transform = `translate(-50%,${dy}px)`; });
  const ls = () => { if (y0 === null) return; y0 = null; i.style.transition = 'transform .4s var(--pegas)'; i.style.transform = ''; if (dy > 90) tutup(); };
  i.addEventListener('pointerup', ls); i.addEventListener('pointercancel', ls); }

const jejak = (id, k) => { const T = kini().k, ks = Array.from({ length: 14 }, (_, i) => geser(T, i - 13)); return `<div><div class="jejak" role="img" aria-label="Dikerjakan ${ks.filter(x => S.hari[x]?.a[id]).length} dari 14 hari terakhir">${ks.map(x => `<i class="${S.hari[x]?.a[id] ? 'ya' : ''}"></i>`).join('')}</div><div class="br" style="margin-top:6px"><small>14 hari terakhir</small><small>Hari ini</small></div></div>`; };
const buka = (id, k = kini().k) => {
  if (id === 'exp') return tampil(lembarExp());
  if (id === 'produktif') return tampil(lembarProduktif(), k);
  const x = info(id, k), v = S.hari[k]?.a[id] || 0, e = nilai(id, v, k), hr = k === kini().k ? '' : `<span>${HARI[hariKe(k)]}, ${tanggal(k)}</span>`;
  const exp = x.t === 'shalat' ? `${x.x[1]} sampai ${x.x[4]} EXP` : x.t === 'rakaat' ? `${x.x} sampai ${x.x + x.a * (x.max / 2 - 1)} EXP` : x.t === 'halaman' ? `${x.x} EXP per halaman` : x.t === 'kali' ? `${x.x} EXP per shalat` : `${x.x} EXP`;
  let alat = '';
  if (x.t === 'shalat') { const b = terkunci(id, k); alat = `<div class="baris g sh" style="display:block;padding:10px">${relHTML(id, k, b)}</div><p style="font-size:15px;color:var(--redup)">${id === 'subuh' || id === 'isya' ? 'Subuh dan Isya dikasih EXP lebih tinggi karena paling berat dijaga. ' : ''}Statusnya dipilih sendiri, tidak ditebak dari jam mencatat. Ketiduran atau lupa? Langsung shalat begitu ingat, lalu pilih Qadha. HR. Muslim 684.</p>`; }
  else if (x.t === 'hitung') alat = `<button class="orb g" data-tasbih="${id}" data-m=".22"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="47" stroke="rgba(255,255,255,.12)"/><circle class="is" cx="50" cy="50" r="47" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${100 - Math.min(100, 100 * v / x.max)}"/></svg><b class="num">${v}</b><small>dari ${x.max}, ketuk buat nambah</small></button><button class="pil" style="justify-self:center" data-nol="${id}">Ulang dari nol</button>`;
  else if (['rakaat', 'halaman', 'kali'].includes(x.t)) alat = `<div class="step gede"><button data-kurang="${id}" aria-label="Kurangi">${ik('kurang')}</button><b class="num">${v}</b><button data-aksi="${id}" aria-label="Tambah">${ik('tambah')}</button></div>${x.t === 'halaman' ? `<div class="dua"><button class="pil" data-lompat="${id}:5">+5 halaman</button><button class="pil" data-lompat="${id}:20">+1 juz</button></div>` : ''}`;
  else alat = `<button class="tb${v ? ' dua' : ''}" data-aksi="${id}" data-segar data-m=".08">${v ? 'Batalkan' : 'Tandai selesai'}</button>`;
  tampil(`<div class="dtl" data-id-l="${id}"><div class="bsr ar">${arab(x)}</div><div><h2>${esc(x.n)}</h2><div class="mt"><b>${v ? `+${e} EXP tercatat` : exp}</b><span>${TINGKAT[x.tk]}</span>${hr}${x.s ? `<span>${esc(x.s)}</span>` : ''}</div></div>${alat}${x.d ? `<div class="g dalil">${x.d.replace('ﷺ', '<span class="saw">ﷺ</span>')}<small>${x.r}</small></div>` : ''}${jejak(id, k)}</div>`, k, id);
};
const segarLembar = () => { const i = $('#isi'); if (L.open && i.dataset.buka && i.dataset.k) { const s = i.scrollTop; i.style.animation = 'none'; buka(i.dataset.buka, i.dataset.k); i.scrollTop = s; } };
L.addEventListener('close', () => { $('#isi').style.animation = ''; });
const lembarExp = () => {
  const l = level(R.total), k = kini().k;
  return `<div class="dtl"><h2>Cara EXP dihitung</h2><div class="g strip" style="cursor:default"><span class="br"><span class="sr">Level ${l.n}</span><small class="num">${ribu(l.dari - l.isi)} EXP lagi ke level ${l.n + 1}</small></span><span class="pj"><i style="--l:${100 * l.isi / l.dari}%"></i></span><span class="br"><small>Total ${ribu(R.total)} EXP</small><small>Runtutan terpanjang ${R.terpanjang} hari</small></span></div>
  <p>Makin berat amalannya, makin gede EXP-nya. Tapi yang wajib selalu di atas: tidak ada sunnah yang ngalahin Subuh berjamaah, karena yang wajib paling dicintai Allah. <small>HR.&nbsp;Bukhari&nbsp;6502</small></p>
  <p>Lima waktu lengkap berturut-turut dapat bonus istiqomah, +5 per hari sampai mentok +50. Amal yang paling dicintai Allah itu yang rutin walau sedikit. <small>HR.&nbsp;Bukhari&nbsp;6464</small></p>
  <p>Gambar di beranda: tinta di badan yang berdiri surut tiap shalat wajib dicatat, tinta di badan yang rukuk surut tiap sunnah dicatat, dan yang jatuh ke bawah itu EXP hari ini. Idenya dari hadits dosa yang berjatuhan saat rukuk dan sujud. <small>HR.&nbsp;Ibnu&nbsp;Hibban&nbsp;1734</small> Ini cuma visual. Soal dosa dan pahala, itu urusan Allah.</p>
  <div class="tbl">${Object.values(PETA).filter(a => !a.arsip).map(a => `<div><b>${esc(a.n)}</b><small>${TINGKAT[a.tk]}</small><span class="xp num">${a.t === 'shalat' ? a.x[1] + '-' + a.x[4] : a.t === 'rakaat' ? a.x + '-' + (a.x + a.a * (a.max / 2 - 1)) : a.t === 'halaman' ? a.x + ' /hal' : a.t === 'kali' ? a.x + ' /shalat' : a.x}</span></div>`).join('')}<div><b>Amalan produktif</b><small>Maks ${CAP_P} sehari</small><span class="xp num">5-20</span></div></div></div>`;
};
let draf = { t: '', n: '', d: '1' };
const CEPAT = ['Belajar', 'Kerja', 'Ngajar', 'Olahraga', 'Bantu orang', 'Beresin rumah'];
const lembarProduktif = () => `<form class="dtl" id="f-prod"><h2>Amalan produktif</h2><label class="fld"><span>Barusan ngerjain apa?</span><input type="text" id="p-t" maxlength="80" autocomplete="off" placeholder="Belajar Airflow 1 jam" value="${esc(draf.t)}"></label><div class="chips" style="margin:-6px -20px 0!important;padding-inline:20px">${CEPAT.map(c => `<button type="button" data-cepat="${c}">${c}</button>`).join('')}</div><label class="fld"><span>Niatnya buat apa? Boleh kosong</span><input type="text" id="p-n" maxlength="100" autocomplete="off" placeholder="Biar bisa nafkahin keluarga" value="${esc(draf.n)}"></label><fieldset><legend>Seberapa berat?</legend><div class="rad">${[1, 2, 3].map(i => `<label>${TINGKAT[i]}<small class="num">+${BERAT[i]} EXP</small><input type="radio" name="p-d" id="p-d${i}" value="${i}"${draf.d == i ? ' checked' : ''}></label>`).join('')}</div></fieldset><button class="tb" data-m=".08">Catat</button><div class="g dalil">Amal tergantung niatnya. Kerjaan biasa pun bisa bernilai ibadah.<small>HR. Bukhari 1</small></div></form>`;

/* ---------- performa ---------- */
const contohHari = () => {
  const T = kini().k, h = {}; let s = 7; const acak = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 66; i >= 0; i--) {
    const k = geser(T, -i), a = {}, w = hariKe(k), g = .62 + .3 * (1 - i / 66), q = puasa(k);
    WAJIB.forEach((id, n) => { const u = acak(), b = id === 'subuh' ? g - .16 : g; a[id] = u < b * .62 ? 4 : u < b * .86 ? 3 : u < b * 1.02 ? 2 : u < b * 1.08 ? 1 : 0; });
    for (const [id, p, v] of [['qbl_subuh', .55, 1], ['qbl_dzuhur', .4, 1], ['bdy_dzuhur', .5, 1], ['bdy_maghrib', .72, 1], ['bdy_isya', .5, 1], ['dhuha', .42, 2], ['witir', .4, 1], ['dz_pagi', .5, 1], ['dz_petang', .4, 1], ['tahajud', .16, 4], ['sedekah', .25, 1], ['ortu', .4, 1]]) if (acak() < p * g * 1.25) a[id] = v;
    if (acak() < g) a.tilawah = 1 + Math.floor(acak() * 7); a.dz_shalat = Math.floor(acak() * 6); if (w === 5 && acak() < .7) a.kahfi = 1; if (q.st === 'anjur' && acak() < .45) a.puasa = 1;
    h[k] = { a, p: acak() < .6 ? [{ i: 'c' + i, t: 'Contoh', d: 1 + Math.floor(acak() * 3) }] : [], u: 0, m: 1 };
  }
  const t = h[T]; for (const id of WAJIB) if (jadwal(T)[id] > kini().m) t.a[id] = 0; return h;
};
let dContoh = null;
const sumber = () => P.contoh ? { hari: dContoh ||= contohHari(), r: rekap(dContoh, kini().k) } : { hari: S.hari, r: R };
const rentang = off => {
  const T = kini().k;
  if (P.mode === 'minggu') { const s = geser(T, -((hariKe(T) + 6) % 7) + off * 7); return Array.from({ length: 7 }, (_, i) => geser(s, i)); }
  const [y, m] = T.split('-').map(Number), d = new Date(Date.UTC(y, m - 1 + off, 1)), n = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate(), a = d.toISOString().slice(0, 8);
  return Array.from({ length: n }, (_, i) => a + p2(i + 1));
};
const jml = (ks, r) => ks.reduce((o, k) => { const x = r.hr[k] || NOL; o.w += x.w + x.b; o.s += x.s; o.p += x.p; o.tot += x.tot; o.f += x.f; o.j += x.j; if (x.f === 5) o.penuh++; return o; }, { w: 0, s: 0, p: 0, tot: 0, f: 0, j: 0, penuh: 0 });
const WARNA = [['w', 'Wajib', 'var(--cw)'], ['s', 'Sunnah', 'var(--cs)'], ['p', 'Produktif', 'var(--cp)']];
const atasan = m => [50, 100, 150, 200, 300, 400, 500, 600, 800, 1000, 1200, 1500, 2000, 2500, 3000, 4000, 5000].find(x => x >= m) || Math.ceil(m / 1000) * 1000;
const rinci = o => `<b class="num">${ribu(o.tot)} EXP</b> ` + WARNA.map(([i, n, c]) => `<span><i style="background:${c}"></i>${n} <b class="num">${ribu(o[i])}</b></span> `).join('');
const grafik = (it, id) => {
  const mx = atasan(Math.max(...it.map(x => x.tot), 1)), n = it.length, pil = P.pilih?.[id] ?? it.reduce((b, x, i) => x.tot && !x.nt ? i : b, 0);
  return `<div class="baca" aria-live="polite"><b>${it[pil].j}</b><br>${rinci(it[pil])}</div><div class="grafik" style="--k:${n}">${[1, .5].map(f => `<div class="gr" style="bottom:${f * 100}%"><span class="num">${ribu(mx * f)}</span></div>`).join('')}${it.map((x, i) => `<button class="kol" data-kol="${id}:${i}" aria-pressed="${i === pil}" aria-label="${x.j}: ${x.tot} EXP"><div style="--h:${x.tot / mx * 100}%">${WARNA.slice().reverse().filter(([c]) => x[c]).map(([c, , w]) => `<s style="--v:${x[c]};--c:${w}"></s>`).join('')}</div></button>`).join('')}</div><div class="sumbu" style="--k:${n}">${it.map(x => `<span>${x.l}</span>`).join('')}</div><div class="leg">${WARNA.map(([, n, c]) => `<span><i style="--c:${c}"></i>${n}</span>`).join('')}</div>`;
};
const legS = `<div class="leg"><span><i style="--c:var(--o4)"></i>Jamaah</span><span><i style="--c:var(--o3)"></i>Awal waktu</span><span><i style="--c:var(--o2)"></i>Akhir waktu</span><span><i style="--c:var(--o1)"></i>Qadha</span><span><i class="kos"></i>Kosong</span></div>`;
const TIPS = { subuh: () => 'Benahi jam tidurnya dulu, bukan alarmnya.', dzuhur: () => 'Biasanya kegeser kerjaan. Taruh shalat sebelum makan siang.', ashar: () => 'Jam ngantuk. Shalat dulu, baru rebahan.', maghrib: () => `Waktunya paling sempit, cuma sekitar ${jadwal(kini().k).isya - jadwal(kini().k).maghrib} menit. Jangan ditunda.`, isya: () => 'Kebanyakan ditunda sampai ketiduran. Kerjakan sebelum buka HP lagi.' };
const jujur = (lalu, jln, { hari, r }) => {
  const o = [], sah = lalu.filter(k => !hari[k]?.u), kos = Object.fromEntries(WAJIB.map(i => [i, sah.filter(k => !hari[k]?.a[i]).length])), tk = Object.values(kos).reduce((a, b) => a + b, 0);
  if (!sah.length) o.push('Belum ada satu hari penuh yang bisa dinilai. Besok angkanya mulai jujur.');
  else if (tk) { const w = WAJIB.reduce((a, b) => kos[b] > kos[a] ? b : a); o.push(`${PETA[w].n} paling sering kosong: ${kos[w]} dari ${sah.length} hari. ${TIPS[w]()}`); }
  else o.push(`Lima waktu lengkap ${sah.length} dari ${sah.length} hari. Ini fondasinya, jaga.`);
  const t = jml(jln, r); if (t.f >= 5) { const pc = Math.round(100 * t.j / t.f); o.push(pc < 50 ? `Jamaah baru ${pc}% dari shalat yang dicatat. Pilih satu waktu dulu buat dirutinkan ke masjid.` : `Jamaah ${pc}% dari shalat yang dicatat. Pertahankan.`); }
  if (tk >= 4 && t.s > t.w * .5) o.push('Sunnahnya jalan, tapi yang wajib masih bolong. Beresin yang wajib dulu, itu yang paling dicintai Allah.');
  const hl = jln.reduce((a, k) => a + (hari[k]?.a.tilawah || 0), 0), rt = hl / Math.max(1, jln.length);
  if (jln.length >= 2) o.push(hl ? `Baca Al-Qur'an rata-rata ${rt.toLocaleString('id-ID', { maximumFractionDigits: 1 })} halaman sehari. Dengan ritme ini, sekali khatam butuh sekitar ${ribu(Math.ceil(604 / rt))} hari.` : "Al-Qur'an belum kebuka di periode ini. Mulai satu halaman habis Maghrib.");
  if (jln.length >= 5 && !S.set.off.includes('tahajud')) { const n = jln.filter(k => hari[k]?.a.tahajud).length; o.push(n ? `Tahajud ${n} malam.` : 'Tahajud masih nol. Coba sekali dulu, dua rakaat cukup.'); }
  return o.slice(0, 4);
};
const performa = () => {
  const el = $('#t-performa'), T = kini().k, src = sumber(), { hari, r } = src, ks = rentang(P.off), jln = ks.filter(k => k <= T && k >= r.awal), lalu = jln.filter(k => k < T), mg = P.mode === 'minggu', t = jml(ks, r), ada = Object.keys(r.hr).length;
  const seb = rentang(P.off - 1).slice(0, P.off ? undefined : ks.filter(k => k <= T).length), ts = jml(seb, r), bd = ts.tot ? Math.round(100 * (t.tot - ts.tot) / ts.tot) : null, nm = mg ? 'minggu' : 'bulan';
  const per = mg ? `${pendek(ks[0])} - ${pendek(ks[6])}` : `${BULAN[+ks[0].slice(5, 7) - 1]} ${ks[0].slice(0, 4)}`;
  const kepalaP = `${P.contoh ? '<div class="conto"><span>Ini data contoh, bukan data asli.</span><button class="pil" data-contoh="0">Tutup</button></div>' : ''}<div class="g seg" style="--i:${mg ? 0 : 1}"><button data-mode="minggu" aria-pressed="${mg}">Mingguan</button><button data-mode="bulan" aria-pressed="${!mg}">Bulanan</button></div><div class="prd"><button class="bl" data-mundur="-1" aria-label="${nm} sebelumnya">${ik('kiri')}</button><b>${per}</b><button class="bl" data-mundur="1" aria-label="${nm} berikutnya"${P.off >= 0 ? ' disabled style="opacity:.35"' : ''}>${ik('kanan')}</button></div>`;
  if (!ada) { el.innerHTML = kepalaP + `<div class="g kosong" style="padding:44px 22px"><b>Belum ada yang dicatat</b>Begitu shalat pertama ditandai, grafiknya mulai jalan di sini.<div class="dua" style="margin-top:18px"><button class="tb" data-tab="beranda" data-m=".1">Catat sekarang</button><button class="tb dua" data-contoh="1" data-m=".1">Lihat contoh</button></div></div>`; return; }
  const o1 = [0, 'var(--o1)', 'var(--o2)', 'var(--o3)', 'var(--o4)'];
  const kolom = mg ? ks.map(k => { const x = r.hr[k] || NOL; return { l: HARI3[hariKe(k)], j: `${HARI[hariKe(k)]}, ${tanggal(k)}`, w: x.w + x.b, s: x.s, p: x.p, tot: x.tot, nt: k > T }; })
    : ks.reduce((a, k) => { if (!a.length || hariKe(k) === 1) a.push([]); a[a.length - 1].push(k); return a; }, []).map(g => ({ ...jml(g, r), l: `${+g[0].slice(8)}-${+g[g.length - 1].slice(8)}`, j: `${pendek(g[0])} sampai ${pendek(g[g.length - 1])}`, nt: g[0] > T }));
  const hl = jln.reduce((a, k) => a + (hari[k]?.a.tilawah || 0), 0), pj = Math.max(0, ...ks.map(k => r.hr[k]?.run || 0));
  const angka = [[`${t.penuh}`, 'hari 5 waktu lengkap'], [t.f ? Math.round(100 * t.j / t.f) + '%' : '0%', 'shalat berjamaah'], [ribu(hl), "halaman Qur'an"], [jln.filter(k => hari[k]?.a.tahajud).length, 'malam tahajud'], [jln.filter(k => hari[k]?.a.puasa).length, 'hari puasa'], [pj, 'hari istiqomah']];
  const nanti = (k, i) => k === T && jadwal(k)[i] > kini().m, penyebut = i => jln.filter(k => hari[k]?.a[i] || !nanti(k, i)).length;
  const baca = P.pilih?.sel, matriks = () => `<div class="mat"><span></span>${ks.map(k => `<span class="tl">${['Ah', 'Sn', 'Sl', 'Rb', 'Km', 'Jm', 'Sb'][hariKe(k)]}</span>`).join('')}<span></span>${WAJIB.map(i => `<span>${PETA[i].n}</span>${ks.map(k => { const v = hari[k]?.a[i] || 0, nt = !v && (k > T || k < r.awal || nanti(k, i)); return `<button data-sel="${k}|${i}" class="${nt ? 'nt' : v ? '' : 'kos'}" style="--c:${v ? o1[v] : 'transparent'}" aria-pressed="${baca === k + '|' + i}" aria-label="${PETA[i].n}, ${HARI[hariKe(k)]} ${tanggal(k)}: ${v ? STATUS_P[v] : hari[k]?.u ? 'udzur' : 'kosong'}">${!v && hari[k]?.u ? '-' : ''}</button>`; }).join('')}<span class="hs num">${penyebut(i) ? jln.filter(k => hari[k]?.a[i]).length + '/' + penyebut(i) : ''}</span>`).join('')}</div>`;
  const kalender = () => { const m0 = (hariKe(ks[0]) + 6) % 7, pn = PENUH + S.set.target; return `<div class="kal">${['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Ahd'].map(x => `<span>${x}</span>`).join('')}${'<span></span>'.repeat(m0)}${ks.map(k => { const x = r.hr[k]?.tot || 0, q = !x ? 0 : x >= pn ? 4 : x >= pn * .66 ? 3 : x >= pn * .33 ? 2 : 1; return `<button data-sel="${k}" class="${k > T ? 'nt' : q ? '' : 'kos'}${k === T ? ' kini' : ''}" style="--c:${q ? o1[q] : 'transparent'};--t:${q > 2 ? 'var(--tinta)' : 'var(--teks)'}" aria-pressed="${baca === k}" aria-label="${tanggal(k)}: ${x} EXP">${+k.slice(8)}</button>`; }).join('')}</div><div class="leg"><span>Sedikit</span>${[1, 2, 3, 4].map(q => `<span><i style="--c:var(--o${q})"></i></span>`).join('')}<span>Penuh</span></div>`; };
  const bilahS = () => `<div class="bat">${WAJIB.map(i => { const c = [4, 3, 2, 1].map(v => [v, jln.filter(k => hari[k]?.a[i] === v).length]); return `<span>${PETA[i].n}</span><span class="tr" role="img" aria-label="${c.map(([v, n]) => STATUS_P[v] + ' ' + n).join(', ')}">${c.filter(x => x[1]).map(([v, n]) => `<i style="--l:${100 * n / jln.length}%;--c:${o1[v]}"></i>`).join('')}</span><span class="hs num">${c.reduce((a, x) => a + x[1], 0)}/${penyebut(i)}</span>`; }).join('')}</div>`;
  const sun = [...new Set([...jln.flatMap(aktif)])].filter(i => PETA[i] && PETA[i].t !== 'shalat').map(i => { const e = jln.filter(k => i === 'puasa' ? puasa(k).st !== 'bebas' && puasa(k).st !== 'haram' : aktif(k).includes(i)); return [i, jln.filter(k => hari[k]?.a[i]).length, e.length]; }).filter(x => x[2]).sort((a, b) => b[1] / b[2] - a[1] / a[2] || b[1] - a[1]), rajin = sun.filter(x => x[1]).slice(0, mg ? 7 : 9), sepi = sun.filter(x => !x[1]).map(x => PETA[x[0]].n);
  const pilihan = baca ? (() => { const [k, i] = baca.split('|'), x = r.hr[k] || NOL; return i ? `<b>${PETA[i].n}, ${HARI[hariKe(k)]} ${tanggal(k)}</b><br>${hari[k]?.a[i] ? `${STATUS_P[hari[k].a[i]]}, +${nilai(i, hari[k].a[i], k)} EXP` : hari[k]?.u ? 'Udzur' : k > T || nanti(k, i) ? 'Belum masuk waktunya' : k < r.awal ? 'Sebelum mulai mencatat' : 'Kosong'}` : `<b>${HARI[hariKe(k)]}, ${tanggal(k)}</b><br>${x.tot} EXP, shalat ${x.f}/5${hari[k]?.a.tilawah ? `, ${hari[k].a.tilawah} halaman` : ''}`; })() : mg ? 'Ketuk kotaknya buat lihat detail.' : 'Ketuk tanggalnya buat lihat detail.';
  el.innerHTML = kepalaP + `<div class="temuan"><h2 class="num">${ribu(t.tot)} EXP</h2><p>${bd === null ? `Belum ada ${nm} sebelumnya buat dibandingin.` : bd === 0 ? `Sama persis dengan ${nm} lalu di titik yang sama.` : `${bd > 0 ? 'Naik' : 'Turun'} ${Math.abs(bd)}% dari ${nm} lalu${P.off ? '' : ' di hari yang sama'}.`}</p></div>
  <div class="g angka">${angka.map(([a, b]) => `<div><b class="num">${a}</b><small>${b}</small></div>`).join('')}</div>
  <div class="g panel"><h3>Catatan jujur</h3><ul class="jujur">${jujur(lalu, jln, src).map(x => `<li>${x}</li>`).join('')}</ul></div>
  <div class="g panel"><h3>${mg ? 'EXP per hari' : 'EXP per pekan'}</h3>${grafik(kolom, 'kol')}</div>
  <div class="g panel"><h3>${mg ? 'Lima waktu' : 'Kalender bulan ini'}</h3><div class="baca" aria-live="polite">${pilihan}</div>${mg ? matriks() + legS : kalender()}</div>
  ${mg ? '' : `<div class="g panel"><h3>Lima waktu</h3>${bilahS()}${legS}</div>`}
  <div class="g panel"><h3>Sunnah paling rutin</h3><div class="bat">${rajin.map(([i, n, e]) => `<span>${esc(PETA[i].n)}</span><span class="tr"><i style="--l:${100 * Math.min(1, n / e)}%;--c:var(--cs)"></i></span><span class="hs num">${n}/${e}</span>`).join('')}</div>${sepi.length ? `<p class="sisa">Belum kesentuh: ${esc(sepi.slice(0, 8).join(', '))}${sepi.length > 8 ? `, dan ${sepi.length - 8} lagi` : ''}.</p>` : ''}</div>
  <details><summary>Lihat sebagai tabel</summary><div class="scroll"><table><thead><tr><th>Tanggal</th><th>Shalat</th><th>Wajib</th><th>Sunnah</th><th>Produktif</th><th>Total</th></tr></thead><tbody>${jln.map(k => { const x = r.hr[k] || NOL; return `<tr class="num"><td>${pendek(k)}</td><td>${x.f}/5</td><td>${x.w + x.b}</td><td>${x.s}</td><td>${x.p}</td><td>${x.tot}</td></tr>`; }).join('')}</tbody></table></div></details>`;
};

/* ---------- pengingat ---------- */
const berikut = () => { const n = kini(), j = jadwal(n.k), i = WAJIB.find(x => j[x] > n.m); return i ? { i, k: n.k, m: j[i], sisa: j[i] - n.m } : { i: 'subuh', k: geser(n.k, 1), m: jadwal(geser(n.k, 1)).subuh, sisa: 1440 + jadwal(geser(n.k, 1)).subuh - n.m }; };
const pengingat = () => {
  const n = kini(), j = jadwal(n.k), b = berikut(), c = kota(), skr = WAJIB.filter(i => j[i] <= n.m && n.m < akhirWaktu(i, n.k)).pop();
  const br = [['imsak', 'Imsak'], ['subuh', 'Subuh'], ['terbit', 'Matahari terbit'], ['dhuha', 'Dhuha mulai'], ['dzuhur', info('dzuhur', n.k).n], ['ashar', 'Ashar'], ['maghrib', 'Maghrib'], ['isya', 'Isya']];
  const ps = []; for (let i = 0, k = n.k; i < 50 && ps.length < 6; i++, k = geser(k, 1)) { const q = puasa(k); if (q.st === 'anjur') ps.push([k, q]); if (q.st === 'wajib') { ps.push([k, q]); break; } }
  let rm = null; for (let i = 1, k = n.k; i < 360; i++) { k = geser(k, 1); const h = hijri(k); if (h.b === 9 && h.d === 1) { rm = [k, i]; break; } }
  $('#t-pengingat').innerHTML = `<div class="jam"><h2>${info(b.i, b.k).n}</h2><div class="bes num">${jam(b.m)}</div><p><span id="pg-s">${lama(b.sisa)} lagi</span> di ${c[0]}</p></div>
  <div class="g waktu">${br.map(([i, t]) => WAJIB.includes(i) ? `<div class="${i === skr ? 'skr' : ''}">${ik(i)}<span>${t}</span><b class="num">${jam(j[i])}</b><input type="checkbox" role="switch" id="ing-${i}" data-ing="${i}" aria-label="Pengingat ${t}"${S.set.ing[i] ? ' checked' : ''}></div>` : `<div><span></span><span class="kc">${t}</span><b class="num">${jam(j[i])}</b><span></span></div>`).join('')}<div><span></span><span class="kc">Sepertiga malam terakhir</span><b class="num">${jam(sepertiga(geser(n.k, 1)))}</b><span></span></div></div>
  <div class="g bagian"><h3>Selama aplikasinya kebuka</h3><p>Pas masuk waktu, muncul banner dan bunyi lonceng buat shalat yang sakelarnya nyala.</p><button class="pil" style="justify-self:start" data-tesbunyi>Coba bunyinya</button></div>
  <div class="g bagian" id="bg-laptop" hidden></div>
  <div class="g bagian"><h3>Waktu aplikasinya ditutup</h3><p>Halaman web ga bisa bangunin HP kalau lagi ditutup. Jalan keluarnya: masukin jadwalnya ke kalender, biar kalender HP yang bunyi. File ini isinya 30 hari jadwal ${c[0]}, tepat per menit.</p>
  <div class="plh"><label>Shalat 5 waktu, diingatkan<select id="ics-m" style="width:auto;min-width:172px">${[[0, 'pas masuk'], [5, '5 menit sebelum'], [10, '10 menit sebelum'], [15, '15 menit sebelum']].map(([v, t]) => `<option value="${v}"${S.set.ics.menit == v ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
  ${[['malam', 'Tahajud, sepertiga malam terakhir'], ['dzikir', 'Dzikir pagi dan petang'], ['puasa', 'Puasa sunnah, malam sebelumnya']].map(([i, t]) => `<label>${t}<input type="checkbox" role="switch" id="ics-${i}" data-ics="${i}"${S.set.ics[i] ? ' checked' : ''}></label>`).join('')}</div>
  <button class="tb" id="b-ics" data-m=".08">${ik('unduh')}Unduh jadwal .ics</button><p id="ics-n" style="font-size:15px">Cara paling aman: impor file ini di Google Calendar lewat laptop, nanti pengingatnya ikut muncul di HP. Kalau dibuka langsung di iPhone, file .ics sering tidak mau masuk ke app Kalender.</p></div>
  <div class="g bagian"><h3>Puasa berikutnya</h3><div class="dt">${ps.map(([k, q]) => `<div><b class="num">${pendek(k)}</b><span>${q.n}</span><small>${/Senin|Kamis/.test(q.n) ? '' : HARI[hariKe(k)] + ', '}${hijriTeks(k, 0)}</small></div>`).join('')}</div>${rm ? `<p>Ramadan ${hijri(rm[0]).t} H diperkirakan ${HARI[hariKe(rm[0])]}, ${tanggal(rm[0], 1)}. <b>${rm[1]} hari lagi.</b> Awal resminya nunggu sidang isbat.</p>` : ''}</div>`;
  laptopUI();
};
const ics = () => {
  const c = kota(), T = kini().k, o = S.set.ics, L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Try to be better//ID', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Try to be better']; let jm = 0;
  const cap = d => d.toISOString().replace(/[-:]|\.\d{3}/g, ''), sk = cap(new Date());
  const ev = (k, m, dur, t, d, dulu) => { const a = new Date(tgl(k).getTime() + (m - c[3] * 60) * 6e4); if (a < Date.now()) return; jm++; L.push('BEGIN:VEVENT', `UID:${k}-${t.replace(/\W/g, '')}@ttbb`, 'DTSTAMP:' + sk, 'DTSTART:' + cap(a), 'DTEND:' + cap(new Date(+a + dur * 6e4)), 'SUMMARY:' + t, 'DESCRIPTION:' + d, 'TRANSP:TRANSPARENT', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + t, `TRIGGER:-PT${dulu}M`, 'END:VALARM', 'END:VEVENT'); };
  for (let i = 0; i <= 30; i++) {
    const k = geser(T, i), j = jadwal(k);
    for (const s of WAJIB) ev(k, j[s], 10, `${info(s, k).n} ${jam(j[s])}`, `Jadwal ${c[0]}`, o.menit);
    if (o.malam) ev(k, sepertiga(k), 20, 'Tahajud', 'Sepertiga malam terakhir', 0);
    if (o.dzikir) { ev(k, j.subuh + 20, 10, 'Dzikir pagi', 'Setelah Subuh', 0); ev(k, j.ashar + 20, 10, 'Dzikir petang', 'Setelah Ashar', 0); }
    const q = puasa(geser(k, 1)); if (o.puasa && q.st === 'anjur') ev(k, 20 * 60, 10, `Besok ${q.n}`, 'Siapin sahur', 0);
  }
  L.push('END:VCALENDAR'); return { teks: L.join('\r\n') + '\r\n', jm };
};
let UNDUH = null, LAPTOP = null, laptopS = '';
const unduh = async (filename, data) => {
  if (!UNDUH) return kabar('Unduhan cuma jalan kalau halaman ini dibuka di Claude.');
  try { await UNDUH.save({ filename, data }); kabar('File tersimpan.'); return true; } catch (e) { if (e?.code !== 'declined') kabar(e?.code === 'host_unavailable' ? 'HP ini belum bisa nyimpen filenya. Coba buka di laptop.' : 'Filenya gagal disimpan. Coba sekali lagi.'); }
};
const laptopUI = () => {
  const el = $('#bg-laptop'); if (!el || !laptopS) return; el.hidden = false;
  el.innerHTML = laptopS === 'tawar' ? `<h3>Notifikasi di laptop</h3><p>Pasang aplikasi ini di laptop, nanti notifikasi shalatnya muncul langsung dari sistem.</p><button class="tb" data-laptop="pasang" data-m=".08">${ik('laptop')}Pasang di laptop</button>` : laptopS === 'minta' ? `<h3>Notifikasi di laptop</h3><p>Izinkan notifikasi biar pas masuk waktu langsung muncul, walau jendelanya ketutup aplikasi lain.</p><button class="tb" data-laptop="izin" data-m=".08">Izinkan notifikasi</button>` : '<h3>Notifikasi di laptop</h3><p>Aktif. Selama aplikasinya jalan, notifikasi muncul tiap masuk waktu shalat.</p>';
};
let sudah = coba(() => localStorage.getItem('ttbb-ingat'), '') || '';
const cekWaktu = () => {
  const n = kini(), j = jadwal(n.k), i = WAJIB.find(x => j[x] <= n.m && n.m - j[x] < 2); if (!i || !S.set.ing[i] || S.hari[n.k]?.a[i]) return;
  const t = n.k + i; if (sudah === t) return; sudah = t; coba(() => localStorage.setItem('ttbb-ingat', t));
  const x = info(i, n.k), b = $('#masuk'); lapis().append(b); b.innerHTML = `<span><b>Udah masuk ${x.n}</b><small>${jam(j[i])} di ${kota()[0]}</small></span><button class="ttp" aria-label="Tutup pengingat">${ik('tutup')}</button><button class="pil">Catat</button>`;
  $('.ttp', b).onclick = () => b.classList.remove('on');
  $('.pil', b).onclick = () => { b.classList.remove('on'); tutup(); PIL = i; pindah('beranda'); }; void b.offsetWidth; b.classList.add('on'); setTimeout(() => b.classList.remove('on'), 6e5);
  lonceng(); getar(); LAPTOP?.notification.show({ body: `Udah masuk ${x.n}, ${jam(j[i])} di ${kota()[0]}` }).catch(() => {});
};

/* ---------- atur ---------- */
let statusS = 'lokal';
const saklar = (id, attr, t, s, on) => `<label class="g sk"><span><b>${t}</b>${s ? `<small>${s}</small>` : ''}</span><input type="checkbox" role="switch" id="${id}" ${attr}${on ? ' checked' : ''}></label>`;
const atur = () => {
  const c = kota(), kor = S.set.kor;
  $('#t-atur').innerHTML = `<h2>Atur</h2>
  <div class="g bagian"><h3>Jadwal shalat</h3><label class="fld"><span>Kota</span><select id="s-kota">${[7, 8, 9].map(z => `<optgroup label="${ZONA[z]}">${KOTA.filter(k => k[3] === z).sort((a, b) => a[0] === 'Depok' ? -1 : b[0] === 'Depok' ? 1 : a[0].localeCompare(b[0])).map(k => `<option${k[0] === c[0] ? ' selected' : ''}>${k[0]}</option>`).join('')}</optgroup>`).join('')}</select></label>
  <p>Hitungannya pakai kriteria Kemenag: Subuh 20 derajat, Isya 18 derajat. Kalau adzan masjid dekat rumah beda sedikit, geser di sini.</p>
  <div class="plh">${WAJIB.map(i => `<div class="br" style="align-items:center;min-height:52px"><span>${PETA[i].n} <small class="num">${jam(jadwal(kini().k)[i])}</small></span><span class="step"><button data-kor="${i}:-1" aria-label="${PETA[i].n} mundur satu menit">${ik('kurang')}</button><b class="num" style="min-width:44px">${(kor[i] || 0) > 0 ? '+' : ''}${kor[i] || 0}</b><button data-kor="${i}:1" aria-label="${PETA[i].n} maju satu menit">${ik('tambah')}</button></span></div>`).join('')}
  <div class="br" style="align-items:center;min-height:52px"><span>Tanggal hijriah <small>${hijriTeks(kini().k, 0)}</small></span><span class="step"><button data-hij="-1" aria-label="Hijriah mundur sehari">${ik('kurang')}</button><b class="num" style="min-width:44px">${S.set.hij > 0 ? '+' : ''}${S.set.hij}</b><button data-hij="1" aria-label="Hijriah maju sehari">${ik('tambah')}</button></span></div></div></div>
  <fieldset class="g bagian"><legend style="float:left;width:100%"><h3 style="color:var(--teks)">Target sunnah harian</h3></legend><p>Begitu target ini tercapai, tinta di badan yang rukuk habis.</p><div class="rad">${[[40, 'Santai'], [60, 'Sedang'], [100, 'Ngegas']].map(([v, t]) => `<label>${t}<small class="num">${v} EXP</small><input type="radio" name="target" id="tg${v}" value="${v}"${S.set.target === v ? ' checked' : ''}></label>`).join('')}</div></fieldset>
  <div class="jd"><h2>Amalan yang tampil</h2></div>
  <form class="g bagian" id="f-add"><label class="fld"><span>Tambah amalan sendiri</span><input type="text" id="ad-n" maxlength="40" autocomplete="off" placeholder="Hafalan baru 5 baris"></label><div class="rad" style="--n:4;margin:0">${[1, 2, 3, 4].map(i => `<label style="font-size:14px">${TINGKAT[i]}<small class="num">+${[0, 5, 10, 20, 40][i]}</small><input type="radio" name="ad-t" id="ad-t${i}" value="${i}"${i === 2 ? ' checked' : ''}></label>`).join('')}</div><button class="tb dua">Tambah</button></form>
  ${S.set.add.filter(a => !a.x).map(a => `<div class="g log"><span><b>${esc(a.n)}</b><small>${TINGKAT[a.tk]}</small></span><span class="xp num">+${[0, 5, 10, 20, 40][a.tk]}</span><button class="bl" data-arsip="${esc(a.id)}" aria-label="Hapus ${esc(a.n)}">${ik('hapus')}</button></div>`).join('')}
  <div class="g waktu">${AMALAN.filter(a => a.t !== 'shalat').map(a => `<div style="grid-template-columns:1fr auto"><label for="of-${a.id}">${a.n} <small>${a.hanya === 'jumat' ? 'tiap Jumat' : a.hanya === 'ramadan' ? 'saat Ramadan' : ''}</small></label><input type="checkbox" role="switch" id="of-${a.id}" data-of="${a.id}"${S.set.off.includes(a.id) ? '' : ' checked'}></div>`).join('')}</div>
  ${saklar('s-depan', '', 'Tampilkan halaman depan', 'Tiap aplikasi dibuka', S.set.depan)}${saklar('s-bunyi', '', 'Bunyi lonceng', 'Pas masuk waktu shalat', S.set.bunyi)}
  <div class="g bagian"><h3>Data</h3><p id="st-s">${statusS === 'akun' ? 'Catatan tersimpan di akun ini dan ikut ke perangkat lain. Orang lain tidak bisa lihat.' : 'Catatan tersimpan di perangkat ini.'}</p><div class="dua"><button class="tb dua" data-csv>Unduh CSV</button><button class="tb dua" data-json>Cadangkan</button></div><label class="pil" style="justify-content:center;cursor:pointer">Pulihkan dari cadangan<input type="file" id="f-pulih" accept=".json,application/json" style="position:absolute;opacity:0;width:1px;height:1px"></label><button class="pil bh" style="justify-content:center" data-kosongkan>Hapus semua catatan</button></div>
  <claude-share hidden><button class="tb dua" style="width:100%">Bagikan aplikasinya</button></claude-share>
  <div class="g bagian"><h3>Sumber</h3><p>Awal bulan hijriah ikut Kalender Hijriah Indonesia 2027 dari Kemenag. Terjemah hadits di sini disingkat maknanya, bukan lafal lengkap, jadi buat dijadikan rujukan buka kitabnya sesuai nomor yang tertulis.</p></div>`;
};

/* ---------- pindah tab dan klik ---------- */
const bangun = () => { susunPeta(); hitungUlang(); kepala(); heroK = ''; deret(); logs(); if (TAB === 'amalan') amalan(); if (TAB === 'performa') performa(); if (TAB === 'pengingat') pengingat(); if (TAB === 'atur') atur(); cat(); };
const pindah = (t, atas = 1) => {
  TAB = t; NAV.forEach(([i], n) => { $('#t-' + i).hidden = i !== t; const b = $(`#nav [data-tab="${i}"]`); if (i === t) { b.setAttribute('aria-current', 'page'); $('#nav').style.setProperty('--i', n); } else b.removeAttribute('aria-current'); });
  if (t === 'performa') P.pilih = null; bangun(); if (atas) scrollTo(0, 0);
  if (t === 'amalan') { const a = $('#tgls [aria-pressed=true]'); if (a) $('#tgls').scrollLeft = a.offsetLeft - $('#tgls').clientWidth / 2 + 25; }
};
document.addEventListener('click', e => {
  const b = e.target.closest?.('button,[data-tutup]'); if (!b) return; const d = b.dataset, k = kDari(b);
  if ('tutup' in d) tutup();
  else if (d.tab) { if (d.tab === 'amalan') K = kini().k; pindah(d.tab); getar(); }
  else if (d.buka) { if (d.buka === 'produktif') $('#isi').dataset.kk = TAB === 'amalan' ? K : kini().k; buka(d.buka, d.buka === 'produktif' ? (TAB === 'amalan' ? K : kini().k) : k); }
  else if (d.pilih) { PIL = d.pilih; clearTimeout(tpil); hero(); getar(); }
  else if (d.aksi) { aksi(d.aksi, k, b); if (L.open) segarLembar(); }
  else if (d.kurang) { const x = info(d.kurang, k), v = S.hari[k]?.a[d.kurang] || 0; if (v) ubah(k, d.kurang, Math.max(0, v - langkah(x)), b); if (L.open) segarLembar(); }
  else if (d.lompat) { const [i, n] = d.lompat.split(':'); ubah(k, i, Math.min(PETA[i].max, (S.hari[k]?.a[i] || 0) + +n), b); segarLembar(); }
  else if (d.tasbih) { const i = d.tasbih, m = PETA[i].max, v = (S.hari[k]?.a[i] || 0) + 1; ubah(k, i, v, b); $('b', b).textContent = v; $('.is', b).setAttribute('stroke-dashoffset', 100 - Math.min(100, 100 * v / m)); if (v === m) kabar(`${m} kali. Beres.`); }
  else if (d.nol) { ubah(k, d.nol, 0); segarLembar(); }
  else if (d.hari) { K = d.hari; if (TAB !== 'amalan') pindah('amalan'); else { const s = $('#tgls').scrollLeft; amalan(); cat(); $('#tgls').scrollLeft = s; } }
  else if (d.grup) { GR = d.grup; const s = $('#chips').scrollLeft; amalan(); cat(); $('#chips').scrollLeft = s; const t = $('#tgls [aria-pressed=true]'); if (t) $('#tgls').scrollLeft = t.offsetLeft - $('#tgls').clientWidth / 2 + 25; }
  else if (d.geser) $('#deret').scrollBy({ left: d.geser * 330, behavior: 'smooth' });
  else if (d.cepat) { const t = $('#p-t'); t.value = d.cepat + ' '; draf.t = t.value; t.focus(); }
  else if (d.buang) { const p = S.hari[k]?.p.find(x => x.i === d.buang); if (p) { p.x = 1; simpan(k); bangun(); kabar('Dihapus.', 'Balikin', () => { delete p.x; p.v = Date.now(); simpan(k); bangun(); }); } }
  else if (d.mode) { P.mode = d.mode; P.off = 0; P.pilih = null; performa(); getar(); }
  else if (d.mundur) { P.off = Math.min(0, P.off + +d.mundur); P.pilih = null; performa(); }
  else if (d.contoh) { P.contoh = d.contoh === '1'; P.off = 0; P.pilih = null; performa(); scrollTo(0, 0); }
  else if (d.kol) { const [i, n] = d.kol.split(':'); P.pilih = { ...P.pilih, [i]: +n }; const y = scrollY; performa(); scrollTo(0, y); }
  else if (d.sel) { P.pilih = { ...P.pilih, sel: d.sel }; const y = scrollY; performa(); scrollTo(0, y); }
  else if (d.kor) { const [i, n] = d.kor.split(':'); S.set.kor = { ...S.set.kor, [i]: jepit((S.set.kor[i] || 0) + +n, -15, 15) }; simpanJadwal = {}; simpan('atur'); aturDiam(); }
  else if (d.hij) { S.set.hij = jepit(S.set.hij + +d.hij, -2, 2); simpan('atur'); aturDiam(); }
  else if (d.arsip) { const a = S.set.add.find(x => x.id === d.arsip); a.x = 1; simpan('atur'); aturDiam(); kabar('Dihapus dari daftar. EXP lamanya tetap dihitung.', 'Balikin', () => { delete a.x; simpan('atur'); aturDiam(); }); }
  else if ('tesbunyi' in d) { lonceng(); if (!S.set.bunyi) kabar('Bunyi lonceng lagi dimatikan di tab Atur.'); }
  else if ('csv' in d) unduh('amalan.csv', csv());
  else if ('json' in d) unduh('cadangan-amalan.json', JSON.stringify({ aplikasi: 'Try to be better', ...S }, null, 1));
  else if ('kosongkan' in d) { if (b.dataset.yakin) { const lm = JSON.parse(JSON.stringify(S.hari)); for (const i in S.hari) S.hari[i] = { a: Object.fromEntries(Object.keys(S.hari[i].a).map(x => [x, 0])), p: S.hari[i].p.map(x => ({ ...x, x: 1 })), u: 0, m: Date.now() }; S.set.lv = 1; [...new Set(Object.keys(S.hari).map(x => x.slice(0, 7)))].forEach(x => kirim('bulan-' + x)); simpan('atur'); aturDiam(); kabar('Semua catatan dihapus.', 'Balikin', () => { for (const i in lm) { S.hari[i] = lm[i]; simpan(i); } aturDiam(); }); } else { b.dataset.yakin = 1; b.textContent = 'Yakin? Ketuk sekali lagi buat hapus'; } }
  else if (d.laptop) laptopAksi(d.laptop);
  else if (b.id === 'b-ics') { const x = ics(); unduh('jadwal-shalat.ics', x.teks).then(y => { if (y) $('#ics-n').textContent = `Isinya ${x.jm} pengingat, sampai ${tanggal(geser(kini().k, 30))}. Unduh lagi setelah itu.`; }); }
  else if (b.id === 'b-mulai') masuk();
});
const aturDiam = () => { const y = scrollY; bangun(); scrollTo(0, y); };
document.addEventListener('change', e => {
  const t = e.target, d = t.dataset;
  if (t.id === 'am-uz') { H(K).u = +t.checked; simpan(K); hitungUlang(); const y = $('#tgls').scrollLeft; amalan(); cat(); $('#tgls').scrollLeft = y; kabar(t.checked ? 'Semoga dimudahkan. Runtutannya aman.' : 'Udzur dimatikan.'); }
  else if (t.id === 'am-tgl') { if (t.value && t.value <= kini().k) { K = t.value; amalan(); cat(); } }
  else if (d.ing) { S.set.ing = { ...S.set.ing, [d.ing]: +t.checked }; simpan('atur'); }
  else if (d.ics) { S.set.ics = { ...S.set.ics, [d.ics]: +t.checked }; simpan('atur'); }
  else if (t.id === 'ics-m') { S.set.ics = { ...S.set.ics, menit: +t.value }; simpan('atur'); }
  else if (t.id === 's-kota') { S.set.kota = t.value; S.set.kor = {}; simpanJadwal = {}; simpan('atur'); aturDiam(); kabar(`Jadwal pindah ke ${t.value}.`); }
  else if (t.name === 'target') { S.set.target = +t.value; simpan('atur'); cat(); }
  else if (d.of) { S.set.off = t.checked ? S.set.off.filter(x => x !== d.of) : [...S.set.off, d.of]; simpan('atur'); }
  else if (t.id === 's-depan') { S.set.depan = +t.checked; simpan('atur'); }
  else if (t.id === 's-bunyi') { S.set.bunyi = +t.checked; simpan('atur'); }
  else if (t.name === 'p-d') draf.d = t.value;
  else if (t.id === 'f-pulih' && t.files[0]) t.files[0].text().then(x => { const j = JSON.parse(x); if (!j.hari) throw 0; for (const k in j.hari) if (/^\d{4}-\d\d-\d\d$/.test(k)) { S.hari[k] = gabung(S.hari[k], j.hari[k]); simpan(k); } if (j.set?.add) { S.set.add = [...S.set.add, ...j.set.add.filter(a => !S.set.add.some(b => b.id === a.id))]; simpan('atur'); } aturDiam(); kabar('Cadangan dipulihkan.'); }).catch(() => kabar('File itu bukan cadangan dari aplikasi ini.'));
});
document.addEventListener('input', e => { if (e.target.id === 'p-t') draf.t = e.target.value; if (e.target.id === 'p-n') draf.n = e.target.value; });
document.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.id === 'f-prod') {
    const t = $('#p-t').value.trim(); if (!t) { goyang($('#p-t')); $('#p-t').focus(); return; }
    const k = $('#isi').dataset.k || kini().k, l0 = level(R.total).n, p0 = R.hr[k]?.p || 0, dd = +$('[name=p-d]:checked').value;
    H(k).p.push({ i: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), t, n: $('#p-n').value.trim(), d: dd }); simpan(k); hitungUlang(); draf = { t: '', n: '', d: '1' };
    const dx = (R.hr[k]?.p || 0) - p0; tutup(); bangun(); getar(); if (dx) terbang($('#t-' + TAB + ' .cari')?.getBoundingClientRect(), dx); else kabar(`Tercatat. EXP produktif hari ini udah mentok ${CAP_P}.`);
    const l1 = level(R.total).n; if (l1 > l0 && l1 > S.set.lv) { S.set.lv = l1; simpan('atur'); setTimeout(() => naikLevel(l1), 950); }
  }
  if (e.target.id === 'f-add') { const n = $('#ad-n').value.trim(); if (!n) { goyang($('#ad-n')); return; } S.set.add = [...S.set.add, { id: 'c' + Date.now().toString(36), n, tk: +$('[name=ad-t]:checked').value }]; simpan('atur'); aturDiam(); kabar(`${n} masuk daftar.`); }
});
const csv = () => { const q = s => `"${String(s).replace(/"/g, '""')}"`, o = ['tanggal,hijriah,kategori,amalan,nilai,keterangan,exp']; for (const k of Object.keys(S.hari).sort()) { const h = S.hari[k]; for (const i in h.a) if (h.a[i] && PETA[i]) o.push([k, q(hijriTeks(k)), PETA[i].g, q(info(i, k).n), h.a[i], q(PETA[i].t === 'shalat' ? STATUS_P[h.a[i]] : PETA[i].u || ''), nilai(i, h.a[i], k)].join(',')); for (const p of hidup(h.p)) o.push([k, q(hijriTeks(k)), 'produktif', q(p.t), 1, q(p.n || ''), BERAT[p.d]].join(',')); } return o.join('\n') + '\n'; };

/* ---------- simpan ke akun ---------- */
const rapi = o => Array.isArray(o) ? o.map(rapi) : o && typeof o === 'object' ? Object.fromEntries(Object.keys(o).sort().filter(k => o[k] !== undefined).map(k => [k, rapi(o[k])])) : o;
const sama = (a, b) => JSON.stringify(rapi(a)) === JSON.stringify(rapi(b));
const gabung = (a, b) => {
  const n = x => ({ a: x?.a || {}, p: x?.p || [], u: x?.u || 0, m: x?.m || 0 }); a = n(a); b = n(b); const [t, y] = a.m >= b.m ? [b, a] : [a, b], p = new Map();
  for (const x of [...t.p, ...y.p]) { const z = p.get(x.i); p.set(x.i, z && z.x && !x.x && !(x.v > (z.v || 0)) ? z : x); }
  return { a: { ...t.a, ...y.a }, p: [...p.values()], u: y.u, m: Math.max(a.m, b.m) };
};
let DB = null, siap = false, sibuk = false, tk; const antre = new Set();
const isiBulan = b => Object.fromEntries(Object.entries(S.hari).filter(([k, h]) => 'bulan-' + k.slice(0, 7) === b && h.m));
const kirim = id => { if (!DB) return; antre.add(id); clearTimeout(tk); tk = setTimeout(dorong, 700); };
const status = s => { statusS = s; const e = $('#st-s'); if (e && TAB === 'atur') e.textContent = s === 'akun' ? 'Catatan tersimpan di akun ini dan ikut ke perangkat lain. Orang lain tidak bisa lihat.' : 'Catatan tersimpan di perangkat ini.'; };
const dorong = async () => {
  if (!siap || sibuk || !antre.size) return; sibuk = true;
  while (antre.size) {
    const id = antre.values().next().value; antre.delete(id);
    try { await DB.doc(id).set(JSON.parse(JSON.stringify(id === 'atur' ? S.set : { hari: isiBulan(id) }))); }
    catch (e) { if (['unavailable', 'resource_exhausted'].includes(e?.code)) { antre.add(id); setTimeout(dorong, 9000 + Math.random() * 4000); } else { siap = false; DB = null; status('lokal'); } break; }
  }
  sibuk = false;
};
const terima = q => {
  const pasti = !q.metadata.fromCache; let ubahan = false; const ada = {};
  for (const d of q.docs) {
    const b = d.data(); ada[d.id] = b;
    if (d.id === 'atur') { if ((b.m || 0) > (S.set.m || 0)) { S.set = { ...setelan(), ...JSON.parse(JSON.stringify(b)) }; simpanJadwal = {}; ubahan = true; } }
    else if (d.id.startsWith('bulan-')) for (const k in b.hari || {}) { const g = gabung(S.hari[k], JSON.parse(JSON.stringify(b.hari[k]))); if (!S.hari[k] || !sama(g, gabung(S.hari[k]))) { S.hari[k] = g; ubahan = true; } }
  }
  if (pasti) {
    siap = true; status('akun');
    for (const b of new Set(Object.keys(S.hari).filter(k => S.hari[k].m).map(k => 'bulan-' + k.slice(0, 7)))) if (!sama(isiBulan(b), ada[b]?.hari || {})) antre.add(b);
    if ((S.set.m || 0) > (ada.atur?.m || 0)) antre.add('atur'); if (antre.size) dorong();
  }
  if (ubahan) { lokal(); if (Object.values(S.hari).some(berisi)) $('#t-mulai').textContent = 'Lanjut catat'; if (!tr && !L.open && !/INPUT|SELECT/.test(document.activeElement?.tagName)) { const y = scrollY; bangun(); scrollTo(0, y); } else { susunPeta(); hitungUlang(); cat(); } }
};
const sambung = async () => {
  if (!self.claude?.use) return;
  claude.use('downloads').then(d => { UNDUH = d; }, () => {});
  claude.use('desktop').then(async d => {
    if (!d) return;
    if (d.notification) { ikonLaptop(d); const s = await d.permissions.state('notifications').catch(() => 'unavailable'); if (s === 'granted') { LAPTOP = d; laptopS = 'aktif'; baki(d); } else if (s === 'prompt') { LAPTOP_D = d; laptopS = 'minta'; } }
    else { const s = await d.install?.state().catch(() => ''); LAPTOP_D = d; if (s === 'available') laptopS = 'tawar'; }
    if (TAB === 'pengingat') laptopUI();
  }).catch(() => {});
  const [db, u] = await Promise.all([claude.use('db'), claude.use('user')]).catch(() => []); const id = u && await u.id(); if (!db || !id) return;
  DB = db.collection('data/users/' + id); DB.onSnapshot(terima, () => { siap = false; DB = null; status('lokal'); });
};
let LAPTOP_D = null;
const gambarIkon = (n, w1, w2) => { const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), s = n / 200; if (w2) { const g = x.createLinearGradient(0, 0, n, n); g.addColorStop(0, '#d3ded4'); g.addColorStop(1, '#6f8a7a'); x.fillStyle = g; x.fillRect(0, 0, n, n); } x.scale(s, s); x.translate(-290, -72); x.fillStyle = w1; for (const i of ['o3', 'bar']) x.fill(new Path2D(SENI[i]), 'evenodd'); x.save(); x.translate(428, 184); x.scale(.5, .5); x.translate(-428, -187); x.fill(new Path2D(SENI.blob), 'evenodd'); x.restore(); return c.toDataURL('image/png'); };
const ikonLaptop = d => coba(() => d.app.dock.setIcon(gambarIkon(256, '#08120d', 1)).catch(() => {}));
const baki = d => { const f = () => { const b = berikut(); d.tray?.set({ icon: gambarIkon(64, '#08120d', 1), iconIsTemplate: false, title: `${info(b.i, b.k).n} ${jam(b.m)}`, toolTip: `${info(b.i, b.k).n} ${jam(b.m)}, ${lama(b.sisa)} lagi`, click: () => d.window.show() }).catch(() => {}); }; f(); setInterval(f, 6e4); };
const laptopAksi = async a => {
  const d = LAPTOP_D; if (!d) return;
  try { if (a === 'pasang') { if (await d.install.request() === 'installed') laptopS = ''; } else { const s = await d.permissions.request(['notifications', 'menu-bar']); if (s.notifications === 'granted') { LAPTOP = d; laptopS = 'aktif'; baki(d); } } } catch { kabar('Belum bisa dipasang sekarang. Coba lagi sebentar.'); }
  laptopUI();
};

/* ---------- mulai ---------- */
const masuk = () => { const d = $('#depan'); if (d.classList.contains('pergi')) return; d.classList.add('pergi'); document.documentElement.classList.remove('dikunci'); setTimeout(() => { d.hidden = true; }, 850); getar(); };
// peramban baru mengizinkan suara setelah layar disentuh sekali
addEventListener('pointerup', () => coba(() => { suara ||= new (self.AudioContext || self.webkitAudioContext)(); suara.resume(); }), { once: true });
{ let y0 = null; const d = $('#depan'); d.addEventListener('pointerdown', e => { y0 = e.clientY; }); d.addEventListener('pointerup', e => { if (y0 !== null && y0 - e.clientY > 60) masuk(); y0 = null; }); }
const hot = self.claude?.hot;
coba(() => hot?.snapshot(() => ({ tab: TAB, k: K, draf, depan: !$('#depan').hidden && !$('#depan').classList.contains('pergi') })));
const mulai = d => {
  d ||= {}; susunPeta(); hitungUlang(); if (d.k) K = d.k; if (d.draf) draf = d.draf;
  if (!S.set.depan || d.depan === false) $('#depan').hidden = true; else { document.documentElement.classList.add('dikunci'); if (R.total) $('#t-mulai').textContent = 'Lanjut catat'; }
  pindah(NAV.some(([i]) => i === d.tab) ? d.tab : 'beranda');
  let hr = kini().k; const detak = () => { const n = kini(); if (n.k !== hr) { hr = n.k; if (K > hr) K = hr; if (!L.open) aturDiam(); } else { if (!tr) hero(); const s = $('#pg-s'); if (TAB === 'pengingat' && s) s.textContent = lama(berikut().sisa) + ' lagi'; } cekWaktu(); };
  let ms = masa(); setInterval(() => { detak(); if (masa() !== ms) { ms = masa(); if (!L.open && !tr) { deret(); if (TAB === 'amalan') amalan(); cat(); } } }, 15000); document.addEventListener('visibilitychange', () => { if (!document.hidden) detak(); });
  sambung().catch(() => {});
};
hot?.ready ? hot.ready(mulai) : mulai(hot?.data);
}
