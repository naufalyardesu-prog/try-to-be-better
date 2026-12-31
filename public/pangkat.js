'use strict';
/* ---------- tokoh 3D: satu kanvas dipindah-pindah ke layar yang lagi kebuka ---------- */
let PG = null, muatPG = null, GAL = 1;
// Alasnya berhenti di -.54, jadi bawah bingkainya -.62: utuh, masih ada napasnya
const BINGKAI = { 'pg-beranda': { y: .92, tinggi: 3.08 }, 'pg-depan': { y: .87, tinggi: 2.98 }, 'pg-galeri': { y: .89, tinggi: 3.02 }, 'pg-naik': { y: .92, tinggi: 3.08 } };
const bingkaiTokoh = (id, no) => { const b = BINGKAI[id]; return no > 4 ? { y: b.y + .11, tinggi: b.tinggi + .22 } : b; }; // tongkat dan cahaya di pangkat atas lebih tinggi, biar ga kepotong
const putus = () => !R.runtun && R.awal < kini().k; // runtutannya lagi putus: tokohnya lesu
const potretTokoh = (n, k = '') => `<img class="poster${k}" src="tokoh/${S.set.polos ? 'p' : ''}${n}.webp" width="300" height="460" alt="">`;
const tempatTokoh = () => $('#level') ? ['pg-naik', S.set.tk] : BC.open ? null : L.open ? $('#pg-galeri') && ['pg-galeri', GAL] : !depan.hidden && !depan.classList.contains('pergi') ? ['pg-depan', pangkat(R)] : TAB === 'beranda' && ['pg-beranda', pangkat(R)];
const muatTokoh = () => muatPG ||= new Promise((ya, no) => { if (!coba(() => document.createElement('canvas').getContext('webgl2'))) return no(); const s = document.createElement('script'); s.src = 'tokoh.js'; s.onload = ya; s.onerror = no; document.head.append(s); }).then(() => { PG = new Tokoh.Panggung(); PG.saatMati = () => $$('.tokoh.idup').forEach(x => x.classList.remove('idup')); aturTokoh(); }).catch(() => {}); // tanpa WebGL, gambar diamnya tetap ada
// Begitu udah ada catatan, halaman depan langsung nyebut runtutannya
const kataDepan = () => { if (!R.total) return; const p = pangkat(R), x = PANGKAT[p - 1]; $('#dp-p').textContent = putus() ? 'Runtutannya putus. Mulai lagi dari shalat berikutnya.' : R.runtun ? `${R.runtun} hari istiqomah. ${R.hr[kini().k]?.f === 5 ? 'Hari ini udah lengkap.' : 'Jaga hari ini juga.'}` : 'Hari pertama. Lengkapin 5 waktunya.'; $('#dp-s').textContent = `Level ${p} ${x.n}, ${x.g}`; };
const pasangPotret = (el, no, kunci = 0) => { const v = no + (S.set.polos ? 'p' : '') + kunci; if (el.dataset.no === v) return; el.dataset.no = v; $('.poster', el)?.remove(); el.insertAdjacentHTML('afterbegin', potretTokoh(no, kunci ? ' gembok' : '')); };
const aturTokoh = () => {
  const t = tempatTokoh(); if (!t) { PG?.berhenti(); return; } const [id, no] = t, el = $('#' + id), kunci = id !== 'pg-naik' && no > pangkat(R) ? 1 : 0, lesu = !kunci && putus() ? 1 : 0; if (!el) return; pasangPotret(el, no, kunci);
  if (id === 'pg-depan') { kataDepan(); pasangPotret($('#pg-beranda'), no); } // kartu di beranda udah keisi sebelum halaman depannya geser pergi
  if (!PG) return void muatTokoh(); if (PG.mati) return;
  $$('.tokoh.idup').forEach(x => { if (x !== el) x.classList.remove('idup'); }); PG.fps = id === 'pg-beranda' ? 32 : 48; if (PG.di !== id) { PG.di = id; PG.putar = PG.putarTuju = 0; }
  PG.wajahPolos(!!S.set.polos).pakai(no, { lesu, kunci, semangat: kunci ? 0 : Math.min(1, R.runtun / 14) }).taruhDi(el, bingkaiTokoh(id, no)); PG.gambar(0); el.classList.add('idup'); if (tenang.matches) PG.gambar(.6); else if (PG.kelihatan !== false || id !== 'pg-beranda') { PG.bangun(); if (utang && id === 'pg-beranda') { PG.aksi(utang); utang = ''; } }
};
let utang = ''; // kalau tokohnya lagi ga kelihatan pas dicatat, dia nyautnya nanti
const nyaut = (a = 'catat') => { if (PG?.jalan) PG.aksi(a); else if (PG && a === 'catat') utang = a; };
addEventListener('resize', () => { if (PG?.w) { PG.ukur(); PG.gambar(0); } });
new IntersectionObserver(e => { if (!PG) return; PG.kelihatan = e[e.length - 1].isIntersecting; if (PG.di === 'pg-beranda') PG.kelihatan ? aturTokoh() : PG.berhenti(); }, { rootMargin: '40px' }).observe($('#pg-beranda'));
{ // digeser: tokohnya muter. diketuk: dia nyaut
  let x0 = null, p0 = 0, jauh = 0, balik; const boleh = e => e.target.closest?.('#pg-depan,#pg-galeri,#pg-naik');
  addEventListener('pointerdown', e => { if (!PG || !boleh(e)) return; x0 = e.clientX; p0 = PG.putarTuju; jauh = 0; clearTimeout(balik); });
  addEventListener('pointermove', e => { if (x0 === null) return; const d = e.clientX - x0; jauh = Math.max(jauh, Math.abs(d)); PG.putarTuju = p0 + d * .012; });
  const lepas = e => { if (x0 === null) return; x0 = null; if (e.type === 'pointerup' && jauh < 6) nyaut(); balik = setTimeout(() => { PG.putarTuju = Math.round(PG.putarTuju / (2 * Math.PI)) * 2 * Math.PI; }, 2600); }; addEventListener('pointerup', lepas); addEventListener('pointercancel', lepas);
}

/* ---------- kartu di beranda ---------- */
const sisaPangkat = p => { // apa yang masih kurang ke pangkat p
  const x = PANGKAT[p - 1], hr = R.terpanjang >= x.h ? 0 : x.h - R.runtun, e = Math.max(0, x.x - R.total); return { x, hr, e };
};
const kartuPangkat = () => {
  const p = pangkat(R), x = PANGKAT[p - 1], n = p < 7 ? sisaPangkat(p + 1) : null, t = ribu(R.total);
  $('#tk-n').textContent = `Level ${p} ${x.n}`; $('#tk-h').textContent = R.runtun; $('#s-exp').textContent = t; $('#lv').classList.toggle('putus', putus());
  $('#tk-p').style.setProperty('--l', (!n ? 100 : n.hr ? 100 * R.runtun / n.x.h : 100 * R.total / n.x.x) + '%');
  $('#strip').textContent = putus() ? 'Runtutannya putus. Lengkapin 5 waktu hari ini, dia bangkit lagi.' : !n ? 'Pangkat tertinggi. Tinggal dijaga.' : n.hr ? `${n.hr} hari lagi ke ${n.x.n}` : `${ribu(n.e)} EXP lagi ke ${n.x.n}`;
  $('#lv').setAttribute('aria-label', `Level ${p} ${x.n}, istiqomah ${R.runtun} hari, total ${t} EXP. Buka galeri pangkat`);
};

/* ---------- galeri pangkat ---------- */
const syarat = p => { const { x, hr, e } = sisaPangkat(p), br = (a, b, l, ok) => `<div class="syr${ok ? ' ok' : ''}"><div><span>${a}</span><b class="num">${ok ? ik('cek') : b}</b></div><div class="pj"><i style="--l:${l}%"></i></div></div>`; return br(`Istiqomah ${x.h} hari`, `${R.runtun}/${x.h}`, hr ? 100 * R.runtun / x.h : 100, !hr) + br(`${ribu(x.x)} EXP`, ribu(R.total), Math.min(100, 100 * R.total / x.x), !e); };
const isiGaleri = () => {
  const p = pangkat(R), x = PANGKAT[GAL - 1], kbk = GAL <= p, tj = GAL === p ? p + 1 : GAL, kp = kapanPangkat(R);
  $('#gl-j').innerHTML = `<small>Level ${GAL}</small><span>${x.n}</span><small>${x.g}</small>`;
  $('#gl-s').innerHTML = `<span class="cap">${GAL === p ? putus() ? 'Lagi lesu, runtutannya putus' : 'Pangkat lo sekarang' : kbk ? `Kebuka ${tanggal(kp[GAL], 1)}` : 'Masih terkunci'}</span>${tj <= 7 && (GAL === p || !kbk) ? `<div class="syrs">${GAL === p ? `<p>Menuju ${PANGKAT[tj - 1].n}</p>` : ''}${syarat(tj)}</div>` : ''}`;
  $$('#gl-b button').forEach(b => { b.setAttribute('aria-pressed', +b.dataset.gali === GAL); }); $('[data-gal="-1"]').disabled = GAL === 1; $('[data-gal="1"]').disabled = GAL === 7; aturTokoh();
};
const lembarPangkat = () => {
  GAL = pangkat(R); const p = GAL, t = jml(Object.keys(R.hr), R), h = R.hr[kini().k] || NOL, pos = (c, n, x, y, g) => `<button class="pos ${c}" data-ke="${c}" data-m=".03">${gambar(g)}<span>${n}</span><b class="num">${ribu(x)}</b><small class="num">${y ? `Hari ini +${y}` : 'Hari ini belum ada'}</small></button>`;
  tampil(`<div class="teal"><button class="tutup" data-tutup aria-label="Tutup">${ik('tutup')}</button><h2 class="total" id="gl-j" aria-live="polite"></h2>
  <div class="gl"><button class="bl" data-gal="-1" aria-label="Pangkat sebelumnya">${ik('kiri')}</button><div class="tokoh" id="pg-galeri"></div><button class="bl" data-gal="1" aria-label="Pangkat berikutnya">${ik('kanan')}</button></div>
  <div id="gl-s"></div>
  <div class="baris7" id="gl-b">${PANGKAT.map((x, i) => `<button data-gali="${i + 1}" class="${i < p ? '' : 'tutupan'}" aria-label="Level ${i + 1} ${x.n}${i < p ? '' : ', terkunci'}">${potretTokoh(i + 1)}</button>`).join('')}</div>
  <h2 class="total dua2"><small>Total EXP</small><span class="num">${ribu(R.total)}</span></h2>
  ${pos('w', 'Wajib', t.w, h.w + h.b, 'sajadah')}${pos('s', 'Sunnah', t.s, h.s, 'mushaf-h')}${pos('p', 'Produktif', t.p, h.p, 'meja-h')}
  <details><summary>Cara naik pangkat dan EXP dihitung</summary>
  <p>Pangkat kebuka kalau dua-duanya kena: istiqomah lima waktu berturut-turut dan total EXP. Udzur ga mutusin runtutan. Yang udah kebuka ga ditarik lagi, tapi kalau runtutannya putus tokohnya lesu sampai lo lengkapin lima waktu lagi.</p>
  <p>Makin berat amalannya, makin gede EXP-nya. Tapi yang wajib selalu di atas: ga ada sunnah yang ngalahin Subuh berjamaah, karena yang wajib paling dicintai Allah. <small>HR.&nbsp;Bukhari&nbsp;6502</small></p>
  <p>Lima waktu lengkap berturut-turut dapat bonus istiqomah, +5 per hari sampai mentok +50. Bonusnya masuk ke Wajib. Amal yang paling dicintai Allah itu yang rutin walau sedikit. <small>HR.&nbsp;Bukhari&nbsp;6464</small></p>
  <p>Pangkat di sini cuma penanda rutin di aplikasi. Soal ikhlas dan pahala, itu urusan Allah.</p>
  <div class="tbl">${Object.values(PETA).filter(a => !a.arsip).map(a => `<div><b>${esc(a.n)}</b><small>${TINGKAT[a.tk]}</small><span class="num">${a.t === 'shalat' ? a.x[1] + '-' + a.x[4] : a.t === 'rakaat' ? a.x + '-' + (a.x + a.a * (a.max / 2 - 1)) : a.t === 'halaman' ? a.x + '/hal' : a.t === 'kali' ? a.x + '/shalat' : a.x}</span></div>`).join('')}<div><b>Amalan produktif</b><small>Maks ${CAP_P} sehari</small><span class="num">5-20</span></div></div></details></div>`); isiGaleri();
};

/* ---------- naik pangkat ---------- */
const naikPangkat = n => {
  const x = PANGKAT[n - 1], d = document.createElement('div'); d.id = 'level'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', `Naik ke level ${n} ${x.n}`);
  d.innerHTML = `<div class="tokoh" id="pg-naik"></div><small>Level ${n} kebuka</small><h2>${x.n}</h2><p>${x.g}. Istiqomah ${R.terpanjang} hari, ${ribu(R.total)} EXP.</p><p class="ujub">Ini cuma ngukur rutinnya. Yang nilai tetap Allah, jadi jangan ujub.</p><button class="tb" data-m=".1">Lanjut</button>`;
  lapis().append(d); const b = $('button', d); b.focus({ preventScroll: true }); b.onclick = () => { d.remove(); if (L.open && $('#pg-galeri')) { GAL = pangkat(R); isiGaleri(); } else aturTokoh(); }; aturTokoh(); nyaut('naik'); getar(); if (PG?.jalan) { PG.g = 1; PG.gelap(1); setTimeout(() => { PG.gelap(0); getar(); }, 900); } // dari siluet, terus nyala
};
const cekPangkat = (jeda = 950) => { const p = pangkat(R); if (p <= S.set.tk) return; S.set.tk = p; simpan('atur'); setTimeout(() => naikPangkat(p), jeda); };
