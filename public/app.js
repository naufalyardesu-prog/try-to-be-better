'use strict';
/* ---------- alat kecil ---------- */
const DI_CLAUDE = document.documentElement.dataset.rumah === 'claude'; // versi yang jalan di dalam Claude: tanpa server, catatannya ikut akun Claude
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ik = n => `<svg class="ik" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const gambar = (n, w = 200, h = 150) => `<img src="coret/${n}.svg" width="${w}" height="${h}" alt="">`;
const bk = (a, b) => `<div class="bk"><span>${a}</span><b class="num">${b}</b></div>`;
const tenang = matchMedia('(prefers-reduced-motion:reduce)');
$('#defs').innerHTML = Object.entries(IKON).map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24">${v}</symbol>`).join('');

/* ---------- data tersimpan ---------- */
const KUNCI = 'ttbb1';
let S = coba(() => { const x = JSON.parse(localStorage.getItem(KUNCI)); return x && x.hari ? { set: lengkapi(x.set), hari: x.hari } : null; }) || { set: setelan(), hari: {} };
const H = k => S.hari[k] ||= { a: {}, p: [], u: 0, m: 0 };
const lokal = () => coba(() => localStorage.setItem(KUNCI, JSON.stringify(S)));
const simpan = k => {
  if (k === 'atur') S.set.m = Date.now(); else H(k).m = Date.now();
  lokal(); kirim(k === 'atur' ? 'atur' : 'hari:' + k);
};

// Garis fokus cuma muncul buat yang pakai keyboard. Tanpa ini iPhone ngegambarnya sendiri tiap ada lembar yang ditutup
const papan = on => document.documentElement.classList.toggle('papan', on);
addEventListener('keydown', e => { if (/^(Tab|Arrow|Home|End|Page)/.test(e.key)) papan(true); }, true); addEventListener('pointerdown', () => papan(false), true);
document.addEventListener('touchstart', () => {}, { passive: true }); // Safari baru ngasih :active kalau ada yang dengerin sentuhan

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

const lapis = () => $('#lembar').open ? $('#lembar') : $('#baca').open ? $('#baca') : document.body;
const terbang = (a, x) => {
  if (tenang.matches || !a) return;
  const b = $($('#baca').open ? '#bc-j' : '#s-exp').getBoundingClientRect(), x0 = jepit(a.left + a.width / 2, 20, innerWidth - 20), y0 = jepit(a.top + a.height / 2, 20, innerHeight - 20);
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
const POSE = { wajib: 'sajadah', rawatib: 'rumah', malam: 'malam', quran: 'mushaf', dzikir: 'tasbih', puasa: 'kurma', sesama: 'kotak', sendiri: 'meja' };
$('#nav').innerHTML = NAV.map(([i, n]) => `<button data-tab="${i}" aria-label="${n}" data-m=".16">${coret('n_' + i)}<i></i></button>`).join('');
const hitungUlang = () => { R = rekap(S.hari, kini().k); };
const segarkan = () => { if (!tr && !L.open && !/INPUT|SELECT/.test(document.activeElement?.tagName)) aturDiam(); else { susunPeta(); hitungUlang(); cat(); } if (BC.open) catBaca(); }; // data masuk dari perangkat lain
const ubah = (k, id, v, el) => {
  const h = H(k), v0 = h.a[id] || 0; if (v === v0) return;
  const asal = el?.getBoundingClientRect(), x0 = nilai(id, v0, k); h.a[id] = v; simpan(k); hitungUlang();
  const dx = nilai(id, v, k) - x0; getar(); cat();
  if (dx > 0) { terbang(asal, dx); nyaut(); cekPangkat(); }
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
  ubah(k, id, n, el); catStruk();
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
  $('#hr-s').textContent = v ? `+${nilai(id, v, n.k)} EXP` : belum ? `${lama(j[id] - n.m)} lagi` : n.m < ah ? `Sisa ${lama(ah - n.m)}` : 'Waktunya udah lewat';
  $('#hr-c').textContent = v ? STATUS_P[v] : belum ? 'Belum masuk' : 'Belum dicatat';
  const kunci = terkunci(id, n.k), tanda = id + n.k + kunci, el = $('#hr-r'); el.dataset.k = n.k;
  if (heroK !== tanda) { heroK = tanda; el.innerHTML = relHTML(id, n.k, kunci); } else catRel(el);
  $('#n-exp').textContent = r.tot; $('#k-w').textContent = r.f + '/5'; $('#k-s').textContent = `${r.s}/${S.set.target}`;
  if ($('#lima').dataset.k !== n.k) { $('#lima').dataset.k = n.k; $('#lima').innerHTML = WAJIB.map(i => `<button data-pilih="${i}"><i data-m=".22">${coret(i)}<u hidden>${ik('cek')}</u></i><span>${info(i, n.k).n}</span><small class="num"></small></button>`).join(''); }
  $$('#lima button').forEach(b => {
    const i = b.dataset.pilih, w = S.hari[n.k]?.a[i], lw = !w && ahLewat(i, n), u = $('u', b);
    b.setAttribute('aria-pressed', i === id); b.setAttribute('aria-label', `${info(i, n.k).n} ${jam(j[i])}, ${w ? STATUS_P[w] : lw ? 'lewat, belum dicatat' : j[i] > n.m ? 'belum masuk' : 'belum dicatat'}`);
    u.hidden = !w && !lw; u.className = lw ? 'lw' : ''; $('small', b).textContent = jam(j[i]);
  });
};
const ahLewat = (i, n) => n.m >= akhirWaktu(i, n.k);
const catRel = w => $$('.rel', w).forEach(el => { if (tr?.el === el) return; const v = S.hari[kDari(el)]?.a[el.dataset.rel] || 0; el.dataset.v = v; el.style.setProperty('--p', v); el.setAttribute('aria-valuenow', v); el.setAttribute('aria-valuetext', STATUS_P[v]); });
const JAMNYA = { malam: ['tahajud', 'witir', 'istighfar', 'tilawah'], subuh: ['qbl_subuh', 'dz_pagi', 'dz_shalat', 'puasa', 'tilawah'], pagi: ['dhuha', 'puasa', 'dz_pagi', 'tilawah', 'murojaah', 'sedekah'], dzuhur: ['qbl_dzuhur', 'bdy_dzuhur', 'puasa', 'dz_shalat', 'tilawah', 'sedekah'], ashar: ['dz_petang', 'puasa', 'dz_shalat', 'tilawah', 'istighfar', 'ortu'], maghrib: ['bdy_maghrib', 'dz_petang', 'dz_shalat', 'tilawah', 'murojaah'], isya: ['bdy_isya', 'tarawih', 'witir', 'mulk', 'murojaah', 'tilawah', 'istighfar'] };
const masa = () => { const n = kini(), j = jadwal(n.k); return n.m < j.subuh ? 'malam' : n.m < j.terbit ? 'subuh' : n.m < j.dzuhur ? 'pagi' : n.m < j.ashar ? 'dzuhur' : n.m < j.maghrib ? 'ashar' : n.m < j.isya ? 'maghrib' : 'isya'; };
const saran = () => {
  const n = kini(), a = aktif(n.k), m = masa(), q = puasa(n.k), h = S.hari[n.k]?.a || {};
  let l = JAMNYA[m].slice(); if (hariKe(n.k) === 5 && m !== 'malam' && m !== 'isya') l.unshift('kahfi');
  l.push(...S.set.add.filter(c => !c.x).map(c => c.id));
  return l.filter(i => a.includes(i) && !beres(i, h[i]) && (i !== 'puasa' || q.st !== 'bebas'));
};
const lambang = x => x.ar ? `<span class="ar${x.ar.split(' ').some(w => w.length > 7) ? ' pjg' : ''}" lang="ar">${x.ar}</span>` : `<span class="hrf">${esc([...x.n][0].toUpperCase())}</span>`;
const BANYAK = ['rakaat', 'halaman', 'kali'], satuan = x => x.u || 'rakaat', langkah = x => x.t === 'rakaat' ? 2 : 1;
const baris = (id, k, ringkas) => {
  const x = info(id, k), n = esc(x.n), sh = x.t === 'shalat', step = !ringkas && BANYAK.includes(x.t);
  const kanan = sh ? '<span class="xp num"></span>' : step ? `<span class="step"><button data-kurang="${id}" aria-label="Kurangi ${n}">${ik('kurang')}</button><b class="num"></b><button data-aksi="${id}" aria-label="Tambah ${n}">${ik('tambah')}</button></span>` : `<button class="xp cek num" data-aksi="${id}" data-m=".3"></button>`;
  return `<div class="brs${sh ? ' sh' : ''}" data-id="${id}"><button class="mk" data-buka="${id}" aria-label="Buka ${n}">${sh ? coret(id) : lambang(x)}</button><button class="nm" data-buka="${id}" tabindex="-1"><b>${n}</b><small></small></button>${kanan}${sh ? relHTML(id, k, terkunci(id, k)) : ''}</div>`;
};
const deret = () => { const l = saran(), k = kini().k, d = $('#deret'); d.dataset.k = k; d.innerHTML = l.length ? l.map(i => baris(i, k, 1)).join('') : `<div class="kosong">${gambar('malam')}<b>Yang pas buat jam ini udah beres</b>Sisanya ada di tab Amalan.</div>`; };
const logHTML = k => hidup(S.hari[k]?.p).slice().reverse().map(p => `<button class="brs ok" data-struk="${esc(p.i)}" data-m=".02"><span class="mk"><span class="hrf">${esc([...p.t][0].toUpperCase())}</span></span><span class="nm"><b>${esc(p.t)}</b><small>${esc(p.n ? 'Niat: ' + p.n : TINGKAT[p.d])}</small></span><span class="xp num">+${BERAT[p.d] || 0}</span></button>`).join('');
const logs = () => { const k = kini().k, l = $('#logs'), h = logHTML(k); l.dataset.k = k; l.innerHTML = h; l.hidden = !h; };
const susul = () => {
  const n = kini(), y = geser(n.k, -1), h = S.hari[y], el = $('#susul'), kos = 5 - (R.hr[y]?.f || 0);
  el.hidden = !(R.awal <= y && kos > 0 && !h?.u); if (!el.hidden) el.innerHTML = `<span>Kemarin ada ${kos} shalat yang belum dicatat.</span><button class="pil" data-hari="${y}" data-m=".2">Isi</button>`;
};
const kepala = () => { const n = kini(), b = TAB === 'beranda'; $('#judul').textContent = b ? "Assalamu'alaikum" + (S.set.nama ? ', ' + S.set.nama : '') : NAV.find(x => x[0] === TAB)[1]; $('#h-p').hidden = !b; $('#h-hij').textContent = hijriTeks(n.k); $('#h-mas').textContent = `${HARI[hariKe(n.k)]}, ${pendek(n.k)} ${n.k.slice(0, 4)}`; };

/* ---------- tab amalan ---------- */
const amalan = () => {
  const T = kini().k; if (K > T) K = T;
  $('#am-j').textContent = K === T ? 'Hari ini' : K === geser(T, -1) ? 'Kemarin' : `${HARI[hariKe(K)]}, ${tanggal(K)}`;
  $('#am-tgl').max = T; $('#am-tgl').value = K; $('#am-uz').checked = !!S.hari[K]?.u; $('#am-uz').parentElement.dataset.k = K;
  const aw = selisih(K, T) > 13 ? geser(K, -3) : geser(T, -13);
  $('#tgls').innerHTML = Array.from({ length: 14 }, (_, i) => geser(aw, i)).filter(k => k <= T).map(k => `<button data-hari="${k}" aria-pressed="${k === K}" aria-label="${HARI[hariKe(k)]} ${tanggal(k)}">${HARI3[hariKe(k)]}<b class="num">${+k.slice(8)}</b><i></i></button>`).join('');
  const a = aktif(K), g = GRUP.filter(([i]) => i === 'produktif' || a.some(x => PETA[x].g === i));
  if (!g.some(([i]) => i === GR)) GR = 'semua';
  $('#chips').innerHTML = [['semua', 'Semua'], ...g].map(([i, n]) => `<button data-grup="${i}" aria-pressed="${i === GR}">${n}</button>`).join('');
  const d = $('#daftar'); d.dataset.k = K;
  d.innerHTML = g.filter(([i]) => GR === 'semua' || GR === i).map(([i, n]) => `<div class="grup" data-g="${i}"><div class="jd"><h2>${n}</h2><small class="num"></small></div>${i === 'produktif' ? `<button class="brs cari" data-buka="produktif" data-m=".02"><span class="mk">${ik('tambah')}</span><span class="nm"><b>Catat amalan produktif</b><small>5 sampai 20 EXP, maksimal ${CAP_P} sehari</small></span><span class="xp">Catat</span></button>${logHTML(K)}` : a.filter(x => PETA[x].g === i).map(x => baris(x, K)).join('')}</div>`).join('');
};

// Bacaan yang belum kelar bilang sendiri mau dilanjut dari mana
const sampaiMana = (id, k) => {
  if (HALAMAN[id]?.[1] === 604) { const h = S.set.hal?.[id]; return h > 1 ? `Lanjut halaman ${h}, ${namaRentang(h).split(' - ')[0]}` : ''; }
  if (k !== kini().k || !BACAAN[id]) return ''; const n = ingatBaca().dz[id], j = n ? n.filter((x, i) => x >= BACAAN[id][i].x).length : 0; return j ? `${j} dari ${n.length} dibaca` : '';
};

/* ---------- cat ulang angka tanpa membangun ulang elemen ---------- */
const cat = () => {
  hero(); kartuPangkat(); aturTokoh(); susul(); lencanaApp();
  $$('[data-id]').forEach(el => {
    const id = el.dataset.id, k = kDari(el), x = info(id, k), v = S.hari[k]?.a[id] || 0, ok = beres(id, v), e = nilai(id, v, k), b = BANYAK.includes(x.t), c = $('.cek', el), s = $('.step b', el), xp = $('.xp', el);
    el.classList.toggle('ok', ok);
    $('.nm small', el).textContent = x.t === 'shalat' ? jam(jadwal(k)[id]) + (v ? ', ' + STATUS_P[v].toLowerCase() : terkunci(id, k) ? ', belum masuk' : '') : b && v ? `${v} ${satuan(x)}, +${e} EXP` : !ok && bisaBaca(id) && sampaiMana(id, k) ? sampaiMana(id, k) : x.t === 'halaman' && s ? `+${x.x} EXP per halaman, sampai\u00a0${x.cap}` : x.t === 'kali' && s ? `+${x.x} EXP per shalat, sampai\u00a0${x.max}` : x.t === 'rakaat' && s ? `${x.s}, mulai +${x.x} EXP` : x.s || '';
    if (s) s.textContent = v;
    if (x.t === 'shalat') { xp.hidden = !v; xp.textContent = '+' + e; }
    if (c) {
      c.innerHTML = b ? v ? v + ik('tambah') : '+' + nilai(id, langkah(x), k) : ok ? ik('cek') + x.x : x.t === 'hitung' && v ? `${v}/${x.max}` : '+' + x.x;
      c.setAttribute('aria-label', b ? `Tambah ${x.n}` : x.t === 'hitung' ? `Hitung ${x.n}` : `Tandai ${x.n} selesai`); if (!b && x.t !== 'hitung') c.setAttribute('aria-pressed', ok);
    }
  });
  catRel($('#daftar')); const lb = $('#isi'); if (lb.dataset.k) catRel(lb);
  if (TAB === 'amalan') {
    $$('.grup').forEach(g => { const i = g.dataset.g, a = aktif(K).filter(x => PETA[x].g === i), n = i === 'produktif' ? hidup(S.hari[K]?.p).length : a.filter(x => beres(x, S.hari[K]?.a[x] || 0)).length; $('.jd small', g).textContent = i === 'produktif' ? (n ? `+${R.hr[K]?.p || 0} EXP` : '') : `${n} dari ${a.length}`; });
    $$('#tgls [data-hari]').forEach(b => $('i', b).style.setProperty('--f', (R.hr[b.dataset.hari]?.f || 0) * 20 + '%'));
  }
};
const aksi = (id, k, el) => {
  const x = info(id, k), v = S.hari[k]?.a[id] || 0;
  if (x.t === 'hitung') return buka(id, k);
  if (BANYAK.includes(x.t)) return v >= x.max ? kabar(`Mentok di ${x.max}.`) : ubah(k, id, v + langkah(x), el);
  ubah(k, id, v ? 0 : 1, el);
};

/* ---------- lembar bawah ---------- */
const L = $('#lembar');
const tampil = (h, k, id) => { const i = $('#isi'); i.innerHTML = `<button class="pg" data-tutup aria-label="Tutup"></button>${h}`; if (k) i.dataset.k = k; else delete i.dataset.k; i.dataset.buka = id || ''; if (!L.open) { L.showModal(); $('#isi').scrollTop = 0; } document.activeElement?.blur?.(); if (!$('#pg-galeri')) aturTokoh(); };
const tutup = () => { if (L.open) L.close(); };
L.addEventListener('close', () => { if (L.open) return; delete $('#isi').dataset.k; $('#isi').style.animation = ''; lapis().append($('#kabar')); aturTokoh(); if (BC.open) catBaca(); }); // 'close' datangnya belakangan, bisa keburu dibuka lagi
L.addEventListener('click', e => { if (e.target === L) tutup(); });
{ let y0 = null, dy = 0; const i = $('#isi');
  i.addEventListener('pointerdown', e => { if (!e.target.closest('.pg')) return; y0 = e.clientY; dy = 0; i.style.animation = 'none'; i.style.transition = 'none'; coba(() => e.target.closest('.pg').setPointerCapture(e.pointerId)); });
  i.addEventListener('pointermove', e => { if (y0 === null) return; dy = Math.max(0, e.clientY - y0); i.style.transform = `translate(-50%,${dy}px)`; });
  const ls = () => { if (y0 === null) return; y0 = null; i.style.transition = 'transform .4s var(--pegas)'; i.style.transform = ''; if (dy > 90) tutup(); };
  i.addEventListener('pointerup', ls); i.addEventListener('pointercancel', ls); }

const jejak = id => { const T = kini().k, ks = Array.from({ length: 14 }, (_, i) => geser(T, i - 13)), n = ks.filter(x => S.hari[x]?.a[id]).length; return `${bk('14 hari terakhir', n ? n + ' hari' : 'Belum ada')}<div class="jejak" aria-hidden="true">${ks.map(x => `<i class="${S.hari[x]?.a[id] ? 'ya' : ''}"></i>`).join('')}</div>`; };
// Detail amalan, bentuknya struk: status di pil hitam, angkanya di baris, dalilnya di kartu dalam
const isiStruk = (id, k) => {
  const x = info(id, k), v = S.hari[k]?.a[id] || 0, e = nilai(id, v, k), sh = x.t === 'shalat', b = BANYAK.includes(x.t);
  const exp = sh ? `${x.x[1]} sampai ${x.x[4]}` : x.t === 'rakaat' ? `${x.x} sampai ${x.x + x.a * (x.max / 2 - 1)}` : x.t === 'halaman' ? `${x.x} per halaman` : x.t === 'kali' ? `${x.x} per shalat` : x.x;
  return [sh ? STATUS_P[v] : b ? v ? `${v} ${satuan(x)}` : 'Belum dicatat' : beres(id, v) ? 'Beres' : x.t === 'hitung' && v ? `${v} dari ${x.max}` : 'Belum dicatat', e ? '+' + e : exp];
};
const catStruk = () => { const i = $('#isi'), id = i.dataset.buka, k = i.dataset.k; if (!L.open || !k || !PETA[id]) return; const [c, x] = isiStruk(id, k); $('.cap', i).textContent = c; $('.bk b', i).textContent = x; $('.jjk', i).innerHTML = jejak(id); };
const buka = (id, k = kini().k) => id === 'exp' ? lembarPangkat() : id === 'produktif' ? tampil(lembarProduktif(), k) : bisaBaca(id) ? bacaan(id, k) : rincian(id, k); // yang berupa bacaan langsung ke bacaannya
const rincian = (id, k) => {
  const x = info(id, k), v = S.hari[k]?.a[id] || 0, sh = x.t === 'shalat', b = BANYAK.includes(x.t), [cap, exp] = isiStruk(id, k), hari = k === kini().k ? 'Hari ini' : `${HARI[hariKe(k)]}, ${tanggal(k)}`;
  let alat = '', tombol = '<button class="tb" data-tutup data-m=".06">Selesai</button>';
  if (sh) alat = relHTML(id, k, terkunci(id, k));
  else if (b) alat = `<div class="sorot"><div class="step gede"><button data-kurang="${id}" aria-label="Kurangi">${ik('kurang')}</button><b class="num">${v}</b><button data-aksi="${id}" aria-label="Tambah">${ik('tambah')}</button></div>${x.t === 'halaman' ? `<div class="dua"><button class="pil" data-lompat="${id}:5">+5 halaman</button><button class="pil" data-lompat="${id}:20">+1 juz</button></div>` : ''}</div>`;
  else tombol = `<button class="tb" data-aksi="${id}" data-m=".06">${v ? 'Batalin' : 'Tandai selesai'}</button><button class="teks" data-tutup>Tutup</button>`;
  tampil(`<div class="dtl"><h2>${esc(x.n)}</h2>${sh || x.s ? `<small>${sh ? jam(jadwal(k)[id]) : esc(x.s)}</small>` : ''}<div class="pose">${gambar(POSE[x.g] || 'meja')}</div>
  <div class="struk utuh"><span class="cap num">${cap}</span>${alat}${bk('EXP', exp)}${bk('Tingkat', TINGKAT[x.tk])}${bk('Tanggal', hari)}${x.d ? `<div class="sela">${saw(x.d)}<small>${x.r}</small></div>` : ''}${DOA[id] ? `<div class="sela doa"><b>${DOA[id].n}</b><p class="lfz" lang="ar" dir="rtl">${DOA[id].ar}</p>${DOA[id].t}<small>${DOA[id].r}</small></div>` : ''}<div class="jjk">${jejak(id)}</div>${sh ? '<p class="cat">Ketiduran atau lupa? Shalat begitu ingat, terus pilih Qadha. HR.&nbsp;Muslim&nbsp;684</p>' : ''}</div>${tombol}</div>`, k, id);
};
const bukaStruk = (i, k) => { const p = S.hari[k]?.p.find(x => x.i === i && !x.x); if (p) tampil(`<div class="dtl"><h2>Amalan produktif</h2><div class="pose">${gambar('meja')}</div><div class="struk utuh"><span class="cap">Tercatat</span>${bk('EXP', '+' + (BERAT[p.d] || 0))}<div class="sela"><b>${esc(p.t)}</b>${p.n ? `<small>Niat: ${esc(p.n)}</small>` : ''}</div>${bk('Tingkat', TINGKAT[p.d])}${bk('Tanggal', tanggal(k, 1))}</div><button class="tb" data-tutup data-m=".06">Selesai</button><button class="teks bh" data-buang="${esc(i)}">Hapus catatan ini</button></div>`, k); };
const segarLembar = () => { const i = $('#isi'); if (L.open && i.dataset.buka && i.dataset.k) { const s = i.scrollTop; i.style.animation = 'none'; rincian(i.dataset.buka, i.dataset.k); i.scrollTop = s; } };
let draf = { t: '', n: '', d: '1' };
const CEPAT = ['Belajar', 'Kerja', 'Ngajar', 'Olahraga', 'Bantu orang', 'Beresin rumah'];
const lembarProduktif = () => `<form class="dtl" id="f-prod"><h2>Amalan produktif</h2><label class="fld"><span>Barusan ngerjain apa?</span><input type="text" id="p-t" maxlength="80" autocomplete="off" placeholder="Belajar Airflow 1 jam" value="${esc(draf.t)}"></label><div class="chips">${CEPAT.map(c => `<button type="button" data-cepat="${c}">${c}</button>`).join('')}</div><label class="fld"><span>Niatnya buat apa? Boleh kosong</span><input type="text" id="p-n" maxlength="100" autocomplete="off" placeholder="Biar bisa nafkahin keluarga" value="${esc(draf.n)}"></label><fieldset><legend>Seberapa berat?</legend><div class="rad">${[1, 2, 3].map(i => `<label>${TINGKAT[i]}<small class="num">+${BERAT[i]} EXP</small><input type="radio" name="p-d" id="p-d${i}" value="${i}"${draf.d == i ? ' checked' : ''}></label>`).join('')}</div></fieldset><button class="tb" data-m=".06">Catat</button><p class="niat">Amal tergantung niatnya. Kerjaan biasa pun bisa bernilai ibadah. HR.&nbsp;Bukhari&nbsp;1</p></form>`;
