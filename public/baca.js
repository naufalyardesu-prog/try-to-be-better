'use strict';
/* ---------- layar baca ---------- */
// Dzikir dan mushaf pakai satu lapisan: halamannya digeser ke samping, tombol di bawah buat nyatet.
// Dzikir digeser ke kiri. Mushaf ke kanan, sama kayak ngebuka mushaf cetak.
const BC = $('#baca'), B = { id: '', k: '', tetap: false, mushaf: false, a: 1, jml: 0, i: -1, n: [], sejak: 0 };
const bisaBaca = id => Object.hasOwn(BACAAN, id) || (!DI_CLAUDE && Object.hasOwn(HALAMAN, id)); // 604 hurufnya kegedean buat versi yang di Claude
BC.innerHTML = `<header class="bc-k"><button class="bc-t" data-bc="tutup" aria-label="Tutup">${ik('tutup')}</button><button class="bc-j" id="bc-j" data-bc="daftar"><b></b><small class="num"></small></button><span class="bc-a"><button class="bc-t" id="bc-x"></button><button class="bc-t" data-bc="warna" aria-label="Ganti kertas terang atau gelap">${ik('gelap')}</button></span><div class="bc-g" id="bc-g" aria-hidden="true"></div></header><div class="bc-r" id="bc-r"></div><footer class="bc-b" id="bc-b"></footer>`;
const RR = $('#bc-r'), saw = t => t.replaceAll('ﷺ', '<span class="saw">ﷺ</span>'), angkaArab = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const hariBaca = () => B.tetap ? B.k : kini().k; // dibuka jam 23.50 terus kelar lewat tengah malam: masuknya ke hari yang baru
// Hitungan dzikir dan halaman yang udah kehitung hari ini. Cuma di perangkat ini, besok mulai dari nol
const ingatBaca = () => { const T = kini().k, x = coba(() => JSON.parse(localStorage.getItem('ttbb-baca'))); return x?.k === T ? x : { k: T, dz: {}, hal: {}, pos: {} }; };
const catatBaca = f => { const x = ingatBaca(); f(x); coba(() => localStorage.setItem('ttbb-baca', JSON.stringify(x))); };
const terhitung = h => !B.tetap && (ingatBaca().hal[B.id] || []).includes(h);
const setBaca = x => { S.set.baca = { ...S.set.baca, ...x }; simpan('atur'); };

/* ---------- huruf mushaf: satu berkas per halaman ---------- */
const HRF = new Map(), KODE = 0xFC41;
const muatHuruf = h => {
  if (!HRF.has(h)) { const f = new FontFace('mushaf' + h, `url(mushaf/p${h}.woff2)`), j = f.load().then(() => { document.fonts.add(f); return f; }); HRF.set(h, j); j.catch(() => HRF.delete(h)); }
  return HRF.get(h);
};
const buangHuruf = boleh => { for (const [h, j] of HRF) if (!boleh(h)) { HRF.delete(h); j.then(f => document.fonts.delete(f), () => {}); } };
// Kodenya cuma ada artinya di huruf halaman itu, jadi baru digambar setelah hurufnya beneran siap
const kata = (a, n, lem) => Array.from({ length: n }, (_, i) => `${lem && i && !lem.includes(i) ? '<wbr>' : ''}<span>&#${KODE + a + i};</span>`).join(''); // lem: tanda waqaf dan nomor ayat, ga boleh kepisah baris dari katanya
const isiAyat = w => $$('[data-ayat]', w).forEach(async el => {
  const isi = el.dataset.ayat, [h, a, n, ...lem] = isi.split(':').map(Number), bs = 'bs' in el.dataset; delete el.dataset.ayat;
  try { await Promise.all([muatHuruf(h), bs && muatHuruf(1)]); el.innerHTML = (bs ? `<span class="bm" style="font-family:mushaf1">${kata(0, 4, [])}</span>` : '') + `<span style="font-family:mushaf${h}">${kata(a, n, lem)}</span>`; el.classList.add('ada'); }
  catch { el.dataset.ayat = isi; el.innerHTML = `<button class="pil" data-bc="ulang">Ayatnya belum kesimpen. Coba lagi</button>`; }
});

/* ---------- buka, geser, tutup ---------- */
const lebarHal = () => RR.clientWidth || 1;
const keHal = (i, halus) => RR.scrollTo({ left: (B.mushaf ? -1 : 1) * i * lebarHal(), behavior: halus && !tenang.matches && Math.abs(i - B.i) < 3 ? 'smooth' : 'instant' });
let bangunkan = null;
const jagaLayar = async on => { if (!on) { bangunkan?.release?.().catch(() => {}); bangunkan = null; } else if (!bangunkan) try { bangunkan = await navigator.wakeLock?.request('screen') || null; bangunkan?.addEventListener('release', () => { bangunkan = null; }); } catch { /* ga didukung, layarnya redup kayak biasa */ } };
document.addEventListener('visibilitychange', () => { if (BC.open) { if (document.hidden) simpanPosisi(); else jagaLayar(true); } });
const bacaan = (id, k = kini().k, hal) => {
  if (L.open) L.close(); const l = BACAAN[id], a = PETA[id], baru = !BC.open; let awal = 0;
  const pertama = id === 'tilawah' && !S.set.hal?.[id] && baru; Object.assign(B, { id, k, tetap: k !== kini().k, mushaf: !l, i: -1, sejak: 0, pindah: 0, kelar: 0 });
  BC.className = `${S.set.baca?.gelap ? 'gelap ' : ''}${l ? 'dzk u' + (S.set.baca?.u ?? 1) : 'mshf'}`; RR.dir = l ? 'ltr' : 'rtl';
  if (l) {
    B.n = a.t === 'hitung' ? [S.hari[k]?.a[id] || 0] : (!B.tetap && ingatBaca().dz[id]) || l.map(() => 0); if (B.n.length !== l.length) B.n = l.map(() => 0);
    B.jml = l.length + (a.t === 'hitung' ? 0 : 1); awal = a.t === 'hitung' ? 0 : B.n.findIndex((n, i) => n < l[i].x); if (awal < 0) awal = l.length;
    RR.innerHTML = l.map((x, i) => `<section class="hal"><div class="dz">${isiDzikir(x, i)}</div></section>`).join('') + (a.t === 'hitung' ? '' : '<section class="hal"><div class="dz" id="bc-z"></div></section>'); isiAyat(RR);
  } else {
    const [x, z] = HALAMAN[id]; B.a = x; B.jml = z - x + 1; awal = jepit(hal || (B.jml === 604 ? S.set.hal?.[id] : ingatBaca().pos[id]) || x, x, z) - x;
    RR.innerHTML = Array.from({ length: B.jml }, (_, i) => `<section class="hal" data-h="${x + i}"></section>`).join('');
  }
  const t = $('#bc-x'); t.hidden = !(l || id === 'murojaah'); t.dataset.bc = l ? 'ukuran' : 'tutupi'; t.innerHTML = l ? '<b>Aa</b>' : ik('mata'); t.setAttribute('aria-label', l ? 'Ganti ukuran tulisan' : 'Tutup ayatnya buat nguji hafalan'); t.removeAttribute('aria-pressed');
  $('#bc-g').innerHTML = B.jml > 1 && B.jml < 40 ? '<i></i>'.repeat(l ? l.length : B.jml) : '';
  if (baru) BC.showModal(); document.activeElement?.blur?.(); keHal(awal); pindahHal(awal); aturTokoh(); jagaLayar(true);
  if (pertama) kabar('Geser ke kanan buat halaman berikutnya.');
};
const pindahHal = i => {
  const dulu = B.i; if (i === dulu) return; const h0 = B.a + dulu, lamanya = B.sejak ? Date.now() - B.sejak : 0; B.i = i; B.sejak = 0; B.tiba = Date.now();
  if (B.mushaf) {
    isiSekitar(i); if (RR.children[i].dataset.isi === 'ada') B.sejak = Date.now();
    if (B.jml === 604) { S.set.hal = { ...S.set.hal, [B.id]: B.a + i }; B.pindah = 1; lokal(); } else if (!B.tetap) catatBaca(x => { x.pos[B.id] = B.a + i; });
    if (dulu >= 0 && i === dulu + 1 && lamanya > 3e4 && !B.tetap && !terhitung(h0)) { hitungHal(h0); if (B.jml === 604) kabar(`Halaman ${h0} kehitung.`, 'Batalin', () => batalHal(h0)); } // udah dibaca setengah menit lebih, terus digeser
  }
  catBaca();
};
{ let nunggu = 0, jari = false, t = 0;
  // Dua geseran yang tumpang tindih kadang berhenti di antara dua halaman. Begitu diam dan ga lagi disentuh, dilurusin
  const lurusin = () => { clearTimeout(t); t = setTimeout(() => { const p = RR.scrollLeft; requestAnimationFrame(() => requestAnimationFrame(() => {
    if (!BC.open || jari) return; if (RR.scrollLeft !== p) return lurusin(); // masih jalan, HP-nya aja yang lagi sibuk
    const x = Math.abs(p) / lebarHal(); if (Math.abs(x - Math.round(x)) > .004) RR.scrollTo({ left: (B.mushaf ? -1 : 1) * Math.round(x) * lebarHal(), behavior: 'instant' });
  })); }, 180); };
  RR.addEventListener('touchstart', () => { jari = true; }, { passive: true }); for (const n of ['touchend', 'touchcancel']) RR.addEventListener(n, e => { jari = e.touches.length > 0; lurusin(); }, { passive: true });
  RR.addEventListener('scroll', () => { lurusin(); if (nunggu || !BC.open) return; nunggu = requestAnimationFrame(() => { nunggu = 0; if (BC.open) pindahHal(jepit(Math.round(Math.abs(RR.scrollLeft) / lebarHal()), 0, B.jml - 1)); }); }, { passive: true }); }
let lebarLama = 0; new ResizeObserver(() => { const w = RR.clientWidth; if (!BC.open || !w || w === lebarLama) return; lebarLama = w; keHal(Math.max(0, B.i)); $$('.hal[data-isi=ada]', RR).forEach(rapetin); }).observe(RR);
const simpanPosisi = () => { if (B.pindah) { B.pindah = 0; simpan('atur'); } };
BC.addEventListener('close', () => { if (BC.open) return; simpanPosisi(); RR.innerHTML = ''; buangHuruf(() => false); B.i = -1; lapis().append($('#kabar')); jagaLayar(false); aturDiam(); aturTokoh(); });
document.addEventListener('keydown', e => { if (!BC.open || L.open || $('#level')) return; const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const i = jepit(B.i + (B.mushaf ? -d : d), 0, B.jml - 1); keHal(i, 1); });

/* ---------- dzikir ---------- */
const terjemah = t => `<p class="trj">${saw(t)}</p>`;
const lafaz = x => x.q ? x.q.map(([h, a, n, nm, lem], i) => `${nm ? `<h3 class="nms">${nm}</h3>` : ''}<p class="lfz qr" dir="rtl" role="img" aria-label="${esc(nm || x.n)}" data-ayat="${[h, a, n, ...lem].join(':')}"${nm ? ' data-bs' : ''}></p>${terjemah(x.t.split('|')[i])}`).join('') : `<p class="lfz" lang="ar" dir="rtl">${x.ar}</p>${terjemah(x.t)}`;
const isiDzikir = (x, i) => `<h2>${x.n}</h2><div class="ktm"><span class="cap">Keutamaan</span><p>${saw(x.k)}</p><small>${x.r}</small></div>${lafaz(x)}${x.c ? `<p class="ctt">${x.c}</p>` : ''}${x.lain ? `<div class="lainnya"><h3>${x.lain.n}</h3><p class="lfz" lang="ar" dir="rtl">${x.lain.ar}</p>${terjemah(x.lain.t)}<small>${x.lain.r}</small></div>` : ''}${PETA[B.id].t === 'hitung' ? '<div class="jjk"></div>' : ''}`;
const kurangDz = () => BACAAN[B.id].map((x, i) => i).filter(i => B.n[i] < BACAAN[B.id][i].x);
const udahDz = () => { const v = S.hari[hariBaca()]?.a[B.id] || 0; return PETA[B.id].t === 'kali' ? 0 : v; };
const geserKe = i => keHal(jepit(i, 0, B.jml - 1), 1);
const tamat = el => { const a = PETA[B.id], k = hariBaca(), v = S.hari[k]?.a[B.id] || 0; B.kelar = 1; if (a.t === 'kali') { if (v < a.max) ubah(k, B.id, v + 1, el); if (!B.tetap) catatBaca(x => { delete x.dz[B.id]; }); } else if (!v) ubah(k, B.id, 1, el); };
const isiN = (i, n, el) => {
  const l = BACAAN[B.id]; B.n[i] = n; getar(); if (!B.tetap) catatBaca(x => { x.dz[B.id] = B.n; });
  if (n >= l[i].x) { const s = kurangDz(); if (!s.length && !B.kelar) tamat(el); setTimeout(() => { if (BC.open && B.i === i) geserKe(s.find(j => j > i) ?? (s.length ? i + 1 : l.length)); }, 420); } catBaca();
};
const ketukDz = el => {
  const l = BACAAN[B.id], a = PETA[B.id], i = B.i, x = l[i], k = hariBaca();
  if (a.t === 'hitung') { const v = (S.hari[k]?.a[B.id] || 0) + 1; ubah(k, B.id, v, el); if (v === a.max) kabar(`${v} kali. Beres.`); return catBaca(); }
  if (!x) { if (udahDz() || B.kelar) return BC.close(); tamat(el); return catBaca(); }
  if (B.n[i] >= x.x) return geserKe(i + 1); isiN(i, B.n[i] + 1, el);
};
const akhirDz = () => {
  const a = info(B.id, hariBaca()), l = BACAAN[B.id], s = kurangDz(), k = hariBaca(), v = S.hari[k]?.a[B.id] || 0, ok = B.kelar || udahDz();
  return `<div class="pose">${gambar('tasbih')}</div><h2>${ok ? `${a.n} beres` : !s.length ? 'Udah kebaca semua' : s.length === l.length ? 'Belum ada yang dibaca' : `Tinggal ${s.length} lagi`}</h2>
  <p class="trj">${ok ? a.t === 'kali' ? `Kehitung ${v} dari ${a.max} shalat${B.tetap ? '' : ' hari ini'}.` : `+${nilai(B.id, v, k)} EXP udah masuk. Semoga diterima.` : s.length ? 'Udah baca sendiri tanpa ngitung di sini? Langsung tandai selesai aja.' : 'Tinggal ditandai.'}</p>
  ${ok || !s.length ? '' : `<div class="sisa-dz">${s.length < 6 ? s.map(i => `<button class="pil" data-bc="ke:${i}">${l[i].n}</button>`).join('') : `<button class="pil" data-bc="ke:${s[0]}">Mulai dari ${l[s[0]].n}</button>`}</div>`}
  <div class="ktm">${bk('EXP', a.t === 'kali' ? `${a.x} per shalat` : a.x)}<p>${saw(a.d)}</p><small>${a.r}</small></div><div class="jjk">${jejak(B.id)}</div>${ok && a.t !== 'kali' ? '<button class="teks" data-bc="batal">Batalin</button>' : ''}`;
};

/* ---------- mushaf ---------- */
const M = MUSHAF, judulSebelum = M.baris.map((n => s => { const x = n; n += s.split('S').length - 1; return x; })(0));
const juzDi = h => M.juz.findLastIndex(x => x <= h) + 1;
const isiHalaman = h => { const u = x => M.ayat[x - 1].split(':').map(Number), [s, a] = u(h), [t, b] = h < 604 ? u(h + 1) : [115, 1]; return [s, a, ...(b > 1 ? [t, b - 1] : [t - 1, M.surat[t - 2][2]])]; };
const namaRentang = h => { const [s, a, t, b] = isiHalaman(h), n = i => M.surat[i - 1][0]; return s === t ? `${n(s)} ${a === b ? a : a + '-' + b}` : `${n(s)} ${a} - ${n(t)} ${b}`; };
const gambarHal = h => {
  const s = M.baris[h - 1], o = []; let i = 0, no = judulSebelum[h - 1];
  for (let c = 0; c < s.length; c++) {
    if (s[c] === 'S') { o.push(`<div class="js"><span>سورة ${M.surat[no++][1]}</span></div>`); continue; }
    if (s[c] === 'B') { o.push(`<div class="bs tg bm" style="font-family:mushaf1">${kata(0, 4)}</div>`); continue; }
    let k = 'bs'; for (; s[c] === '~' || s[c] === "'"; c++) k += s[c] === '~' ? ' tg' : ' no'; const n = parseInt(s[c], 36); o.push(`<div class="${k}">${kata(i, n)}</div>`); i += n;
  }
  const [p] = isiHalaman(h); return `<div class="hk" lang="ar"><span>الجزء ${angkaArab(juzDi(h))}</span><span>سورة ${M.surat[p - 1][1]}</span></div><div class="lbr${h < 3 ? ' awal' : ''}" style="font-family:mushaf${h}" role="img" aria-label="${esc(namaRentang(h))}">${o.join('')}</div><div class="hn" lang="ar">${angkaArab(h)}</div>`;
};
const rapetin = el => $$('.bs:not(.tg)', el).forEach(b => { b.style.transform = ''; const w = b.scrollWidth, c = b.clientWidth; if (w > c) b.style.transform = `scaleX(${c / w})`; }); // baris yang lebih lebar 1-2 persen dirapetin dikit
const isiHal = async el => {
  if (!el || el.dataset.isi) return; const h = +el.dataset.h; el.dataset.isi = 'tunggu'; el.innerHTML = '';
  try { await Promise.all([muatHuruf(h), M.baris[h - 1].includes('B') && muatHuruf(1)]); } catch { if (el.dataset.isi) { el.dataset.isi = 'gagal'; el.innerHTML = `<div class="kosong"><b>Halaman ini belum kesimpen</b>Butuh internet sekali aja, habis itu kebuka tanpa sinyal.<button class="pil" data-bc="ulang">Coba lagi</button></div>`; } return; }
  if (el.dataset.isi !== 'tunggu' || !BC.open) return; el.dataset.isi = 'ada'; el.innerHTML = gambarHal(h); rapetin(el); if (h === B.a + B.i) { B.sejak = Date.now(); }
};
const isiSekitar = i => {
  const c = RR.children; [i, i + 1, i - 1, i + 2].forEach(j => isiHal(c[j])); $$('[data-isi]', RR).forEach(el => { if (Math.abs(+el.dataset.h - B.a - i) > 4) { delete el.dataset.isi; el.innerHTML = ''; } });
  buangHuruf(h => h === 1 || Math.abs(h - B.a - i) <= 4);
};
const hitungHal = (h, el) => {
  const k = hariBaca(); if (!B.tetap) catatBaca(x => { (x.hal[B.id] ||= []).push(h); });
  if (B.jml === 604) { const v = S.hari[k]?.a[B.id] || 0; if (v < 604) ubah(k, B.id, v + 1, el); }
};
const batalHal = h => { const k = hariBaca(), v = S.hari[k]?.a[B.id] || 0; catatBaca(x => { x.hal[B.id] = (x.hal[B.id] || []).filter(y => y !== h); }); if (v) ubah(k, B.id, v - 1); if (BC.open) catBaca(); };
const ketukHal = el => {
  const h = B.a + B.i, ujung = B.i === B.jml - 1, k = hariBaca(); if (RR.children[B.i].dataset.isi !== 'ada') return;
  if (!terhitung(h)) hitungHal(h, el); else getar(); B.sejak = 0;
  if (B.jml < 604) { if (ujung) { if (S.hari[k]?.a[B.id]) return BC.close(); ubah(k, B.id, 1, el); kabar(`${info(B.id, k).n} beres.`); return catBaca(); } }
  else if (ujung) { kabar(B.id === 'tilawah' ? 'Khatam. Semoga jadi syafaat di hari kiamat.' : 'Sampai An-Nas. Lanjut lagi dari awal.'); keHal(0); return pindahHal(0); }
  catBaca(); geserKe(B.i + 1);
};

/* ---------- cat ulang judul, garis kemajuan, dan tombol ---------- */
const catBaca = () => {
  if (B.i < 0) return; const j = $('#bc-j'), k = hariBaca(), a = info(B.id, k), v = S.hari[k]?.a[B.id] || 0, f = $('#bc-b'), i = B.i, tg = B.tetap ? tanggal(B.k) + ', ' : ''; let g = () => 0, html;
  const U = (t, s, x = '', c = '') => `<button class="bc-u${c}" data-bc="ketuk" data-m=".04"${x}><span>${t}</span>${s ? `<small class="num">${s}</small>` : ''}</button>`;
  if (B.mushaf) {
    const h = B.a + i, ada = terhitung(h), ujung = i === B.jml - 1; $('b', j).textContent = B.jml === 604 ? namaRentang(h) : a.n; $('small', j).textContent = tg + (B.jml === 604 ? `${tg ? '' : `Juz ${juzDi(h)}, `}halaman ${h}` : `${tg ? 'halaman' : 'Halaman'} ${h}, ${i + 1} dari ${B.jml}`); j.disabled = B.jml < 604; g = n => terhitung(B.a + n);
    if (B.jml === 604) html = `<button class="bc-c" data-bc="catatan" aria-label="Catatan hari ini, ${v} halaman"><b class="num">${v}</b><small>halaman</small></button>` + (ada ? U('Udah kehitung, lanjut', '', '', ' krem') : U('Selesai, lanjut', v < a.cap ? `+${a.x} EXP` : 'EXP hari ini udah penuh'));
    else html = ujung ? v ? U('Tutup', '', '', ' krem') : U(`Selesai baca ${a.n.replace('Surat ', '')}`, `+${a.x} EXP`) : U('Lanjut', `${B.jml - i - 1} halaman lagi`);
  } else {
    const l = BACAAN[B.id], x = l[i], n = a.t === 'hitung' ? v : B.n[i], hit = a.t === 'hitung'; j.disabled = hit; $('b', j).textContent = a.n; $('small', j).textContent = tg + (hit ? `target ${a.max} kali` : x ? `${i + 1} dari ${l.length}` : 'penutup'); g = m => B.n[m] >= l[m].x;
    if (!x) { $('#bc-z').innerHTML = akhirDz(); html = udahDz() || B.kelar ? U('Tutup', '', '', ' krem') : U('Tandai selesai', `+${nilai(B.id, 1, k)} EXP`); }
    else if (hit || x.x > 1) html = `<button class="bc-c" data-bc="mundur" aria-label="Kurangi satu"${n ? '' : ' disabled'}>${ik('kurang')}</button>${U(`<b class="num">${n}</b> dari ${x.x}`, n >= x.x ? hit ? 'Boleh lanjut' : 'Beres, lanjut' : 'Ketuk tiap habis baca', ` style="--p:${Math.min(100, 100 * n / x.x)}%"`, ' hit')}<button class="bc-c" data-bc="penuh" aria-label="Udah ${x.x} kali, tandai beres"${n >= x.x ? ' disabled' : ''}>${ik('cek')}</button>`;
    else html = n ? U('Lanjut', '', '', ' krem') : U('Udah dibaca', '');
    if (hit) $('.jjk', RR).innerHTML = jejak(B.id);
  }
  // Tombol yang lagi diketuk ga diganti elemennya, biar ketukan berikutnya ga meleset
  const lama = $('.bc-u.hit', f); if (lama && html.includes('bc-u hit')) { const t = document.createElement('div'); t.innerHTML = html; const b = $('.bc-u', t); lama.innerHTML = b.innerHTML; lama.setAttribute('style', b.getAttribute('style')); [['mundur'], ['penuh']].forEach(([x]) => { $(`[data-bc=${x}]`, f).disabled = $(`[data-bc=${x}]`, t).disabled; }); } else f.innerHTML = html;
  $$('#bc-g i').forEach((x, m) => { x.className = `${g(m) ? 'ya' : ''}${m === i ? ' ini' : ''}`; });
  const p = $('.bc-c b', f); if (p) p.textContent = v;
};

/* ---------- daftar isi: surat, juz, halaman, atau dzikirnya ---------- */
let DFT = 's';
const rata = s => s.toLowerCase().replace(/[^a-z0-9:]/g, '').replace(/s[yh]|ts/g, 's').replace(/th/g, 't').replace(/dl?h/g, 'd').replace(/dz|zh/g, 'z').replace(/kh/g, 'k').replace(/q/g, 'k').replace(/o/g, 'a').replace(/(.)\1+/g, '$1');
const LAIN = { 9: 'baraah', 17: 'bani israil', 40: 'mukmin', 76: 'dahr', 94: 'insyirah', 111: 'masad' }; // nama lain yang sering dipakai
const cariHal = q => { // "562", "2:255", "baqarah 255", atau nama suratnya
  const t = q.trim(), m = t.match(/^(.*?)[\s:]+(\d{1,3})$/), hasil = []; if (/^\d{1,3}$/.test(t) && +t >= 1 && +t <= 604) hasil.push([`Halaman ${+t}`, namaRentang(+t), +t]);
  const cocok = x => { const r = rata(x); return r ? M.surat.flatMap((s, i) => rata(s[0]).includes(r) || rata(LAIN[i + 1] || '').includes(r) || String(i + 1) === x.trim() ? [i + 1] : []) : []; };
  if (m) for (const s of (/^\d+$/.test(m[1]) ? [+m[1]] : cocok(m[1])).slice(0, 5)) { const a = +m[2]; if (M.surat[s - 1] && a >= 1 && a <= M.surat[s - 1][2]) { const h = M.ayat.findLastIndex(x => { const [p, b] = x.split(':').map(Number); return p < s || (p === s && b <= a); }) + 1; hasil.push([`${M.surat[s - 1][0]} ayat ${a}`, `Halaman ${h}`, h]); } }
  if (!m || !hasil.length) for (const s of cocok(t)) hasil.push(barisSurat(s)); return hasil;
};
const barisSurat = s => [M.surat[s - 1][0], `${M.surat[s - 1][2]} ayat, halaman ${M.surat[s - 1][3]}`, M.surat[s - 1][3], M.surat[s - 1][1], s];
const isiDaftar = (q = '') => {
  const l = q.trim() ? cariHal(q) : DFT === 'j' ? M.juz.map((h, i) => [`Juz ${i + 1}`, `Mulai ${namaRentang(h).split(' - ')[0].replace(/-\d+$/, '')}`, h, '', i + 1]) : M.surat.map((_, i) => barisSurat(i + 1)), h0 = B.a + B.i;
  $('#dft').innerHTML = l.map(([n, s, h, ar = '', no = '']) => `<button class="srt" data-bc="hal:${h}"><i class="num">${no || h}</i><span><b>${n}</b><small>${s}</small></span><span class="ar" lang="ar">${ar}</span></button>`).join('') || '<p class="niat">Ga ketemu. Coba ketik nama surat, nomor halaman, atau kayak 2:255.</p>';
  if (!q.trim()) { const p = l.findLastIndex(x => x[2] <= h0), el = $('#dft').children[p]; el?.classList.add('ini'); if (el) $('#dft').scrollTop = el.offsetTop - 90; }
};
const daftarIsi = () => {
  if (!B.mushaf) { const l = BACAAN[B.id]; return tampil(`<div class="dtl"><h2>${info(B.id, hariBaca()).n}</h2><div class="dft">${l.map((x, i) => `<button class="srt${B.n[i] >= x.x ? ' ok' : ''}${i === B.i ? ' ini' : ''}" data-bc="ke:${i}"><i class="num">${B.n[i] >= x.x ? ik('cek') : i + 1}</i><span><b>${x.n}</b><small>${x.x > 1 ? `${B.n[i]} dari ${x.x} kali` : 'Sekali'}</small></span><span></span></button>`).join('')}</div></div>`); }
  tampil(`<div class="dtl"><h2>Mau baca dari mana?</h2><label class="fld"><span>Cari surat, halaman, atau ayat</span><input type="text" id="cr" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" placeholder="Al-Mulk, 562, atau 2:255"></label><div class="seg g" style="--i:${DFT === 'j' ? 1 : 0}"><button data-bc="surat" aria-pressed="${DFT === 's'}">Surat</button><button data-bc="juz" aria-pressed="${DFT === 'j'}">Juz</button></div><div class="dft" id="dft"></div><div id="bc-s"></div></div>`); isiDaftar(); kartuSimpan();
};
document.addEventListener('input', e => { if (e.target.id === 'cr') isiDaftar(e.target.value); });
document.addEventListener('keydown', e => { if (e.target.id === 'cr' && e.key === 'Enter') $('#dft .srt')?.click(); });

/* ---------- simpan mushaf buat dibaca tanpa sinyal ---------- */
const GUDANG = 'mushaf-1'; let simpanan = null; // nama gudangnya sama dengan yang di sw.js
const kartuSimpan = async () => { // halaman 1, 42, dan 604 ikut kesimpen dari awal lewat sw.js
  const el = $('#bc-s'); if (!el || !('caches' in self) || DI_CLAUDE) return; const n = await caches.open(GUDANG).then(c => c.keys()).then(k => new Set([...k.map(r => +r.url.match(/p(\d+)\.woff2/)[1]), 1, 42, 604]).size, () => -1); if (n < 0 || !el.isConnected) return; const jz = juzDi(B.a + B.i);
  el.innerHTML = `<div class="g bagian"><h3>Baca tanpa sinyal</h3><p>${n >= 604 ? 'Semua halaman udah kesimpen di sini.' : `${n} dari 604 halaman udah kesimpen. Yang udah pernah kebuka kesimpen sendiri.`}</p>${simpanan ? `<div class="pj"><i style="--l:${100 * simpanan.n / simpanan.dari}%"></i></div><button class="tb dua" data-bc="setop">Berhenti dulu, ${simpanan.n} dari ${simpanan.dari}</button>` : n >= 604 ? '' : `<div class="dua"><button class="tb dua" data-bc="simpan:${jz}">Juz ${jz}, 3 MB</button><button class="tb dua" data-bc="simpan:0">Semua, 98 MB</button></div>`}</div>`;
};
const simpanHal = async jz => {
  if (simpanan) return; const a = jz ? M.juz[jz - 1] : 1, z = jz ? (M.juz[jz] || 605) - 1 : 604, c = await caches.open(GUDANG), ada = new Set((await c.keys()).map(r => new URL(r.url).pathname)), antre = [];
  for (let h = a; h <= z; h++) if (!ada.has(`/mushaf/p${h}.woff2`)) antre.push(h); const s = simpanan = { n: 0, dari: antre.length, putus: 0 }; navigator.storage?.persist?.().catch(() => {}); kartuSimpan();
  const kerja = async () => { while (antre.length && simpanan === s && !s.putus) { const h = antre.shift(); try { const r = await fetch(`/mushaf/p${h}.woff2`); if (!r.ok) throw 0; await c.put(`/mushaf/p${h}.woff2`, r); s.n++; if (s.n % 4 === 0) kartuSimpan(); } catch { s.putus = 1; } } };
  await Promise.all([1, 2, 3, 4].map(kerja)); if (simpanan !== s) return; simpanan = null; kartuSimpan(); kabar(s.putus ? 'Keputus di tengah. Yang udah kesimpen aman, lanjutin nanti.' : jz ? `Juz ${jz} udah kesimpen.` : 'Mushafnya udah kesimpen semua.');
};

const aksiBaca = (d, b) => {
  const [a, x] = d.split(':');
  if (a === 'tutup') BC.close();
  else if (a === 'ketuk') { if (Date.now() - B.tiba > 450) B.mushaf ? ketukHal(b) : ketukDz(b); } // ketukan kedua yang kecepetan jangan sampai nyatet halaman yang baru kebuka
  else if (a === 'mundur') { if (PETA[B.id].t === 'hitung') { const k = hariBaca(), v = S.hari[k]?.a[B.id] || 0; if (v) ubah(k, B.id, v - 1); } else if (B.n[B.i]) { B.n[B.i]--; if (!B.tetap) catatBaca(y => { y.dz[B.id] = B.n; }); getar(); } catBaca(); }
  else if (a === 'penuh') { const el = $('.bc-u', BC), l = BACAAN[B.id]; if (PETA[B.id].t === 'hitung') { ubah(hariBaca(), B.id, PETA[B.id].max, el); catBaca(); } else isiN(B.i, l[B.i].x, el); }
  else if (a === 'batal') { ubah(hariBaca(), B.id, 0); B.kelar = 0; catBaca(); }
  else if (a === 'warna') { setBaca({ gelap: S.set.baca?.gelap ? 0 : 1 }); BC.classList.toggle('gelap', !!S.set.baca.gelap); getar(); }
  else if (a === 'ukuran') { const u = ((S.set.baca?.u ?? 1) + 1) % 3; setBaca({ u }); BC.classList.remove('u0', 'u1', 'u2'); BC.classList.add('u' + u); getar(); }
  else if (a === 'tutupi') { const on = BC.classList.toggle('tutupi'); b.setAttribute('aria-pressed', on); b.innerHTML = ik(on ? 'matatutup' : 'mata'); $$('.lihat', RR).forEach(y => y.classList.remove('lihat')); if (on) kabar('Kata pertamanya doang yang kelihatan. Ketuk barisnya buat ngintip.'); getar(); }
  else if (a === 'daftar') daftarIsi();
  else if (a === 'catatan') rincian(B.id, hariBaca());
  else if (a === 'ulang') { if (B.mushaf) { delete RR.children[B.i].dataset.isi; isiSekitar(B.i); } else isiAyat(RR); }
  else if (a === 'surat' || a === 'juz') { DFT = a[0]; const s = b.parentElement; s.style.setProperty('--i', a === 'juz' ? 1 : 0); $$('button', s).forEach(y => y.setAttribute('aria-pressed', y === b)); $('#cr').value = ''; isiDaftar(); getar(); }
  else if (a === 'ke') { tutup(); keHal(+x, 1); pindahHal(+x); }
  else if (a === 'hal') { tutup(); keHal(+x - B.a); pindahHal(+x - B.a); }
  else if (a === 'simpan') simpanHal(+x);
  else if (a === 'setop') { simpanan = null; kartuSimpan(); }
};
RR.addEventListener('click', e => { if (BC.classList.contains('tutupi')) e.target.closest('.bs')?.classList.toggle('lihat'); });
