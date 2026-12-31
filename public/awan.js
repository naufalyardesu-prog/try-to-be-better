'use strict';
/* ---------- sambungan ke Google Sheets, lewat /api/awan ---------- */
// Catatan selalu ditulis ke HP dulu, baru dikirim. Ga ada sinyal pun tetap jalan, sisanya nyusul.
const A = { w: {}, kotor: {}, t: {}, sejak: 0, masuk: 0, pernah: 0, lewat: 0, vapid: '', sheet: '', akhir: 0, push: 0, ep: '', nanti: 0, ...coba(() => JSON.parse(localStorage.getItem('ttbb-awan')), {}) };
const ingat = () => coba(() => localStorage.setItem('ttbb-awan', JSON.stringify(A)));
let KEADAAN = A.masuk ? 'nyambung' : 'cek', SEBAB = '', sibukKirim = false, tKirim = 0, coba_lagi = 0, terakhirTarik = 0;

const api = async (aksi, isi = {}, opsi = {}) => {
  let r; try { r = await fetch('/api/awan', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ aksi, ...isi }), cache: 'no-store', signal: AbortSignal.timeout?.(40000), ...opsi }); } catch { throw Object.assign(new Error('Lagi ga ada sinyal.'), { kode: 'putus' }); }
  const j = await r.json().catch(() => ({ ok: 0, kode: 'galat' }));
  if (!j.ok) { if (j.kode === 'sesi' && A.masuk) sesiHabis(); throw Object.assign(new Error(j.pesan || j.kode), { kode: j.kode || 'galat', sisa: j.sisa }); }
  return j;
};
const pesanGagal = e => e.kode === 'galat' ? 'Servernya lagi error. Coba lagi sebentar.' : ({ putus: 'Lagi ga ada sinyal.', sibuk: 'Google lagi lama jawab. Coba lagi sebentar.', sesi: 'Sesinya habis. Masukin PIN lagi.' })[e.kode] || e.message || 'Ada yang gagal. Coba sekali lagi.';
const gambarAwan = () => { const k = $('#kartu-awan'); if (k && TAB === 'atur') k.outerHTML = kartuAwan(); };
const sesiHabis = () => { A.masuk = 0; A.push = 0; A.ep = ''; ingat(); KEADAAN = 'pin'; gambarAwan(); ajak(); kabar('Sambungannya keputus.', 'Masuk', () => awanAksi('masuk')); };

/* ---------- tabel yang enak dibaca di Sheet: harian, amalan, pekanan, bulanan ---------- */
const sidik = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };
const JUDUL = {
  Harian: ['Tanggal', 'Hari', 'Hijriah', 'Shalat', 'Jamaah', 'EXP wajib', 'EXP sunnah', 'EXP produktif', 'Bonus istiqomah', 'Total EXP', "Halaman Qur'an", 'Tahajud', 'Dhuha', 'Puasa', 'Udzur'],
  Amalan: ['Tanggal', 'Kategori', 'Amalan', 'Catatan', 'Nilai', 'EXP'],
  Pekanan: ['Mulai', 'Sampai', 'Shalat', 'Dari', 'Jamaah', 'Hari lengkap', 'EXP wajib', 'EXP sunnah', 'EXP produktif', 'Total EXP', "Halaman Qur'an", 'Tahajud', 'Puasa'],
  Bulanan: ['Bulan', 'Sampai', 'Shalat', 'Dari', 'Jamaah', 'Hari lengkap', 'EXP wajib', 'EXP sunnah', 'EXP produktif', 'Total EXP', "Halaman Qur'an", 'Tahajud', 'Puasa']
};
const tabelBeda = () => {
  const o = [], baru = {}, lihat = new Set(), tambah = (t, k, b) => { const id = t[0] + k, c = b.length ? sidik(JSON.stringify(b)) : ''; lihat.add(id); if ((A.t[id] || '') !== c) { o.push({ t, j: JUDUL[t], k, b }); baru[id] = c; } };
  const pekan = {}, bulan = {}, angka = v => Number(v) || 0;
  for (const k in R.hr) {
    const r = R.hr[k], h = S.hari[k] || { a: {}, p: [] };
    tambah('Harian', k, [[k, HARI[hariKe(k)], hijriTeks(k), r.f, r.j, r.w, r.s, r.p, r.b, r.tot, angka(h.a.tilawah), angka(h.a.tahajud), angka(h.a.dhuha), h.a.puasa ? 'Ya' : '', h.u ? 'Ya' : '']]);
    tambah('Amalan', k, [...Object.keys(PETA).filter(i => h.a[i]).map(i => { const v = h.a[i], a = PETA[i]; return [k, GRUP.find(g => g[0] === a.g)?.[1] || '', info(i, k).n, a.t === 'shalat' ? STATUS_P[v] : a.t === 'cek' || a.t === 'puasa' ? 'Selesai' : `${v} ${a.u || (a.t === 'rakaat' ? 'rakaat' : 'kali')}`, v, nilai(i, v, k)]; }), ...hidup(h.p).map(p => [k, 'Produktif', p.t, p.n || '', 1, BERAT[p.d] || 0])]);
    (pekan[geser(k, -((hariKe(k) + 6) % 7))] ||= []).push(k); (bulan[k.slice(0, 8) + '01'] ||= []).push(k);
  }
  for (const [nama, per] of [['Pekanan', pekan], ['Bulanan', bulan]]) for (const m in per) {
    const ks = per[m], t = jml(ks, R), n = i => ks.filter(k => S.hari[k]?.a[i]).length;
    tambah(nama, m, [[m, ks[ks.length - 1], t.f, ks.length * 5, t.j, t.penuh, t.w, t.s, t.p, t.tot, ks.reduce((a, k) => a + angka(S.hari[k]?.a.tilawah), 0), n('tahajud'), n('puasa')]]);
  }
  for (const id in A.t) if (!lihat.has(id)) tambah(Object.keys(JUDUL).find(t => t[0] === id[0]), id.slice(1), []); // tanggal yang catatannya udah dihapus
  return [o.slice(0, 600), baru];
};

/* ---------- kirim dan ambil ---------- */
const kirim = id => { if (!A.masuk) return; A.kotor[id] = 1; ingat(); clearTimeout(tKirim); tKirim = setTimeout(dorong, 1200); };
const isiDari = k => JSON.stringify(k === 'atur' ? S.set : S.hari[k.slice(5)]);
const serap = (k, x) => { // gabungin isi dari Sheet ke HP. Balikin true kalau yang di HP berubah
  if (k === 'atur') { if ((x.m || 0) > (S.set.m || 0)) { S.set = lengkapi(x); delete A.kotor.atur; return true; } if (sama(x, S.set)) delete A.kotor.atur; else A.kotor.atur = 1; return false; }
  const d = k.slice(5), g = gabung(S.hari[d], x), beda = !S.hari[d] || !sama(g, gabung(S.hari[d])); if (beda) S.hari[d] = g;
  if (sama(g, gabung(x))) delete A.kotor[k]; else A.kotor[k] = 1; return beda;
};
const dorong = async (pamit = false) => {
  clearTimeout(tKirim); if (!A.masuk || sibukKirim || !R) return; const ks = Object.keys(A.kotor).filter(k => k === 'atur' || S.hari[k.slice(5)]), [tabel, cap] = tabelBeda(); if (!ks.length && !tabel.length) return;
  sibukKirim = true; let berubah = false, lagi = 0;
  try {
    const bawa = {}, isi = ks.slice(0, 300).map(k => ({ k, v: bawa[k] = isiDari(k), w: A.w[k] || 0 })), badan = { isi, tabel, set: S.set };
    const r = await api('simpan', badan, pamit && JSON.stringify(badan).length < 6e4 ? { keepalive: true } : {});
    for (const [k, w] of r.oke) { A.w[k] = w; if (isiDari(k) === bawa[k]) delete A.kotor[k]; }
    for (const [k, v, w] of r.bentrok) { A.w[k] = w; berubah = serap(k, JSON.parse(v)) || berubah; }
    for (const id in cap) if (tabel.some(t => t.t[0] + t.k === id)) { if (cap[id]) A.t[id] = cap[id]; else delete A.t[id]; }
    A.akhir = Date.now(); coba_lagi = 0; KEADAAN = 'nyambung'; if (Object.keys(A.kotor).length || tabel.length === 600) lagi = 400;
  } catch (e) { if (e.kode !== 'sesi') { coba_lagi = Math.min(6, coba_lagi + 1); lagi = Math.min(3e5, 5000 * 2 ** coba_lagi); } }
  sibukKirim = false; ingat(); if (berubah) { lokal(); segarkan(); } gambarAwan(); if (lagi) tKirim = setTimeout(dorong, lagi);
};
const tarik = async () => {
  if (!A.masuk) return; terakhirTarik = Date.now(); let berubah = false;
  const r = await api('ambil', { sejak: A.sejak }); A.vapid = r.vapid || A.vapid; A.sheet = r.sheet || ''; KEADAAN = 'nyambung';
  for (const [k, v, w] of r.isi) { A.sejak = Math.max(A.sejak, w); if (A.w[k] === w) continue; A.w[k] = w; const x = coba(() => JSON.parse(v)); if (x) berubah = serap(k, x) || berubah; }
  ingat(); if (berubah) { lokal(); susunPeta(); hitungUlang(); $('#t-mulai').textContent = 'Lanjut catat'; segarkan(); } gambarAwan(); dorong(); return berubah;
};
const sinkron = () => tarik().catch(() => {});
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (Object.keys(A.kotor).length) dorong(true); } else if (Date.now() - terakhirTarik > 3e4) sinkron(); });
addEventListener('online', () => { coba_lagi = 0; if (A.masuk) sinkron(); else if (KEADAAN === 'putus') cekSambungan(); });

/* ---------- cek server dan PIN ---------- */
let CEK = null;
const cekSambungan = () => CEK = api('halo').then(r => { KEADAAN = r.pin ? 'pin' : 'baru'; SEBAB = ''; ajak(); }, e => { KEADAAN = e.kode === 'putus' ? 'putus' : e.kode === 'belum' ? 'belum' : 'galat'; SEBAB = e.kode === 'belum' ? '' : e.message; }).then(gambarAwan);

const PIN = { tahap: '', isi: '', satu: '' };
const depan = $('#depan');
const muka = isi => { const a = $('#dp-a'), b = $('#dp-b'); a.hidden = !!isi; b.hidden = !isi; depan.classList.toggle('pin', !!isi); if (isi) b.innerHTML = isi; if (PG?.di === 'pg-depan') requestAnimationFrame(() => { PG.ukur(); PG.gambar(0); }); };
const KATA = { baru: ['Bikin PIN', 'Enam angka. Diminta sekali aja di tiap HP.'], ulang: ['Ketik sekali lagi', 'Biar ga salah ketik.'], masuk: ['Masukin PIN', 'Biar catatannya nyambung ke Google Sheets lo.'], lama: ['PIN yang sekarang', 'Mastiin ini emang lo.'], ganti: ['PIN yang baru', 'Enam angka, jangan yang gampang ditebak.'], ganti2: ['Ketik sekali lagi', 'Biar ga salah ketik.'] };
const layarPin = (tahap, pesan) => {
  PIN.tahap = tahap; PIN.isi = ''; const [j, t] = KATA[tahap]; if (tahap === 'baru' || tahap === 'masuk') PIN.satu = '';
  muka(`<h2>${j}</h2><p id="pin-t" aria-live="polite">${esc(pesan || t)}</p><div class="titik" id="titik" role="img" aria-label="0 dari 6 angka">${'<i></i>'.repeat(6)}</div><div class="tuts">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-tuts="${n}" data-m=".22">${n}</button>`).join('')}<button class="lain" data-tuts="lewat">${A.masuk ? 'Batal' : 'Tanpa akun'}</button><button data-tuts="0" data-m=".22">0</button><button class="lain" data-tuts="hapus" aria-label="Hapus satu angka">${ik('mundur')}</button></div>`);
};
const titik = () => { const n = PIN.isi.length; $$('#titik i').forEach((x, i) => x.classList.toggle('ya', i < n)); $('#titik').setAttribute('aria-label', `${n} dari 6 angka`); if (PG) PG.putarTuju = n ? (n % 2 ? -.16 : .16) : 0; }; // tokohnya noleh tiap angka
const tekanTuts = async x => {
  if (PIN.sibuk) return; getar(); if (x === 'nanti') return mulaiTombol();
  if (x === 'lewat') { if (!A.masuk) { A.lewat = 1; ingat(); kabar(`Oke, catatannya cuma kesimpen di ${HP} ini.`); } return masuk(); }
  if (x === 'hapus') { PIN.isi = PIN.isi.slice(0, -1); return titik(); }
  if (PIN.isi.length >= 6) return; PIN.isi += x; titik(); if (PIN.isi.length < 6) return;
  const p = PIN.isi, t = PIN.tahap; await new Promise(r => setTimeout(r, 260));
  if (t === 'baru' || t === 'ganti') { if (/^(\d)\1{5}$/.test(p) || '01234567890'.includes(p) || '09876543210'.includes(p)) return salah(t, 'Kegampangan. Coba angka lain.'); PIN.satu = p; return layarPin(t === 'baru' ? 'ulang' : 'ganti2'); }
  if (t === 'lama') { PIN.lama = p; return layarPin('ganti'); }
  if ((t === 'ulang' || t === 'ganti2') && p !== PIN.satu) return salah(t === 'ulang' ? 'baru' : 'ganti', 'Beda sama yang tadi. Ulang dari awal.');
  PIN.sibuk = 1; $('#pin-t').textContent = t === 'masuk' ? 'Ngecek...' : 'Nyimpen...';
  try {
    if (t === 'ganti2') { await api('pin', { lama: PIN.lama, baru: p }); PIN.sibuk = 0; masuk(); return kabar('PIN-nya udah diganti.'); }
    await api(t === 'masuk' ? 'masuk' : 'pasang', { pin: p, nama: namaHp() });
    Object.assign(A, { masuk: 1, pernah: 1, lewat: 0, w: {}, t: {}, kotor: {}, sejak: 0 }); for (const k in S.hari) if (S.hari[k].m) A.kotor['hari:' + k] = 1; if (S.set.m) A.kotor.atur = 1; ingat(); KEADAAN = 'nyambung';
    $('#pin-t').textContent = 'Ngambil catatan...'; await tarik().catch(() => {}); PIN.sibuk = 0; masuk(); gambarAwan(); ajak(); if (TAB === 'pengingat') pengingat(); if (t !== 'masuk') dorong();
  } catch (e) {
    PIN.sibuk = 0;
    if (e.kode === 'pin') salah(t === 'masuk' ? 'masuk' : 'lama', t === 'masuk' && e.sisa > 0 ? `PIN-nya salah. Sisa ${e.sisa} kali.` : 'PIN-nya salah.');
    else if (e.kode === 'kunci') salah('masuk', `Kebanyakan salah. Coba lagi ${e.sisa} menit lagi. Lupa? Reset dari menu di Sheet-nya.`);
    else if (e.kode === 'sudah') { KEADAAN = 'pin'; salah('masuk', 'PIN-nya udah pernah dibikin. Masukin yang itu.'); } else if (e.kode === 'baru') { KEADAAN = 'baru'; layarPin('baru'); }
    else salah(t === 'ulang' ? 'baru' : t === 'ganti2' ? 'lama' : t, pesanGagal(e));
  }
};
const salah = (t, pesan) => { goyang($('.kotak', depan)); coba(() => navigator.vibrate?.([30, 50, 30])); nyaut('geleng'); layarPin(t, pesan); };
addEventListener('keydown', e => { if (depan.hidden || $('#dp-b').hidden || !$('.tuts')) return; if (/^\d$/.test(e.key)) tekanTuts(e.key); else if (e.key === 'Backspace') tekanTuts('hapus'); });
const bukaDepan = () => { depan.hidden = false; void depan.offsetWidth; depan.classList.remove('pergi'); document.documentElement.classList.add('dikunci'); aturTokoh(); };
const awanAksi = async (a, b) => {
  if (a === 'sinkron') { b.disabled = true; b.textContent = 'Nyinkronin...'; try { await tarik(); await dorong(); kabar('Udah sama semua.'); } catch (e) { kabar(pesanGagal(e)); } gambarAwan(); }
  else if (a === 'cek') { b.disabled = true; b.textContent = 'Ngecek...'; await cekSambungan(); gambarAwan(); if (KEADAAN === 'baru' || KEADAAN === 'pin') { bukaDepan(); layarPin(KEADAAN === 'baru' ? 'baru' : 'masuk'); } else kabar(KEADAAN === 'belum' ? 'GAS_URL-nya belum ada di Vercel.' : SEBAB || 'Lagi ga ada sinyal.'); }
  else if (a === 'masuk') { bukaDepan(); layarPin(KEADAAN === 'baru' ? 'baru' : 'masuk'); }
  else if (a === 'pin') { bukaDepan(); layarPin('lama'); }
  else if (a === 'salin') { try { const t = fetch('/kode.txt').then(r => r.text()); if (self.ClipboardItem && IOS) await navigator.clipboard.write([new ClipboardItem({ 'text/plain': t.then(x => new Blob([x], { type: 'text/plain' })) })]); else await navigator.clipboard.writeText(await t); kabar('Kodenya udah disalin.'); } catch { open('/kode.txt', '_blank'); } }
  else if (a === 'keluar') {
    if (!b.dataset.yakin) { b.dataset.yakin = 1; b.textContent = 'Yakin? Ketuk lagi'; return; }
    await dorong(); if (A.ep) await api('berhenti', { endpoint: A.ep }).catch(() => {}); await api('keluar').catch(() => {}); coba(async () => (await (await navigator.serviceWorker.ready).pushManager.getSubscription())?.unsubscribe());
    for (const k of ['ttbb1', 'ttbb-awan', 'ttbb-ingat', 'ttbb-baca']) coba(() => localStorage.removeItem(k)); location.replace('/');
  }
};

/* ---------- mulai ---------- */
const masuk = () => { if (depan.classList.contains('pergi')) return; depan.classList.add('pergi'); document.documentElement.classList.remove('dikunci'); setTimeout(() => { depan.hidden = true; muka(''); aturTokoh(); cekPangkat(300); }, 850); getar(); };
const mulaiTombol = async () => {
  if (A.masuk || A.lewat) return masuk();
  if (IOS && !terpasang() && !PIN.sudahAjak && 'standalone' in navigator) { PIN.sudahAjak = 1; return muka(`<h2>Pasang dulu, yuk</h2>${LANGKAH_IOS()}<button class="teks" data-tuts="nanti">Lanjut di sini aja</button>`); }
  const b = $('#b-mulai'); muka(''); b.disabled = true; $('#t-mulai').textContent = 'Nyambungin';
  await Promise.race([CEK, new Promise(r => setTimeout(r, 9000))]); b.disabled = false; $('#t-mulai').textContent = 'Mulai';
  KEADAAN === 'baru' ? layarPin('baru') : KEADAAN === 'pin' ? layarPin('masuk') : masuk();
};
// Buka langsung ke tempatnya dari notifikasi: /?catat=maghrib, /?buka=dhuha, /?tab=performa&mode=minggu&off=-1
const arah = url => {
  const q = new URL(url, location.origin).searchParams, c = q.get('catat'), b = q.get('buka'), t = q.get('tab'); if (!c && !b && !t) return false; tutup(); $('#masuk').classList.remove('on');
  if (WAJIB.includes(c)) { PIL = c; clearTimeout(tpil); pindah('beranda'); tpil = setTimeout(() => { PIL = null; if (!tr) hero(); }, 60000); }
  else if (NAV.some(x => x[0] === t)) { if (t === 'performa') { P.mode = q.get('mode') === 'bulan' ? 'bulan' : 'minggu'; P.off = Math.min(0, +q.get('off') || 0); P.contoh = false; } pindah(t); }
  else if (b === 'produktif' || Object.hasOwn(PETA, b || '')) { pindah('beranda'); if (b === 'produktif') $('#isi').dataset.kk = kini().k; buka(b, kini().k); }
  if (!depan.hidden && (A.masuk || A.lewat)) masuk(); return true;
};
addEventListener('pointerup', () => coba(() => { suara ||= new (self.AudioContext || self.webkitAudioContext)(); suara.resume(); }), { once: true }); // peramban baru ngizinin suara setelah layar disentuh
{ let y0 = null; depan.addEventListener('pointerdown', e => { y0 = e.clientY; }); depan.addEventListener('pointerup', e => { if (y0 !== null && y0 - e.clientY > 60 && $('#dp-b').hidden) mulaiTombol(); y0 = null; }); }
{
  susunPeta(); hitungUlang(); const dariNotif = location.search; if (dariNotif) history.replaceState(null, '', '/');
  if ((!S.set.depan || dariNotif) && (A.masuk || A.lewat)) depan.hidden = true; else { document.documentElement.classList.add('dikunci'); if (R.total) $('#t-mulai').textContent = 'Lanjut catat'; }
  pindah('beranda'); if (dariNotif) arah(dariNotif); lencanaApp();
  hidupkanJam();
  if (A.masuk) tarik().then(cekPush, () => {}); else cekSambungan();
  if ('serviceWorker' in navigator) {
    const lamaAda = !!navigator.serviceWorker.controller, t0 = Date.now(); let sentuh = false; addEventListener('pointerdown', () => { sentuh = true; }, { once: true });
    navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).catch(() => {});
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (!lamaAda) return; if (!sentuh && Date.now() - t0 < 8000) location.reload(); else kabar('Ada versi baru.', 'Muat ulang', () => location.reload()); });
    navigator.serviceWorker.addEventListener('message', e => { if (e.data?.buka) arah(e.data.buka); if (e.data?.sinkron) sinkron(); });
  }
}
