'use strict';
/* ---------- versi yang jalan di dalam Claude ---------- */
// Ganti public/awan.js: ga ada server, PIN, atau push. Catatannya ditulis ke HP dulu, terus ikut akun Claude.
// Bentuk dokumennya sama persis dengan versi pertama (atur, bulan-YYYY-MM), jadi catatan lama langsung kebaca.
const A = { masuk: 0, kotor: {}, push: 0 };
const KEADAAN = 'claude', SEBAB = '', depan = $('#depan');
let DB = null, siap = false, sibuk = false, tKirim = 0, AKUN = 'cek'; const antre = new Set();

const isiBulan = b => Object.fromEntries(Object.entries(S.hari).filter(([k, h]) => 'bulan-' + k.slice(0, 7) === b && h.m));
const kirim = id => { if (!DB) return; antre.add(id === 'atur' ? id : 'bulan-' + id.slice(5, 12)); clearTimeout(tKirim); tKirim = setTimeout(dorong, 700); };
const status = s => { AKUN = s; const k = $('#kartu-awan'); if (k && TAB === 'atur') k.outerHTML = kartuAkun(); };
const lepas = () => { siap = false; DB = null; status('lokal'); };
const dorong = async () => {
  if (!siap || sibuk || !antre.size) return; sibuk = true;
  while (antre.size) {
    const id = antre.values().next().value; antre.delete(id);
    try { await DB.doc(id).set(JSON.parse(JSON.stringify(id === 'atur' ? S.set : { hari: isiBulan(id) }))); }
    catch (e) { if (['unavailable', 'resource_exhausted'].includes(e?.code)) { antre.add(id); setTimeout(dorong, 9000 + Math.random() * 4000); } else lepas(); break; }
  }
  sibuk = false;
};
const terima = q => {
  const pasti = !q.metadata.fromCache, ada = {}; let berubah = false;
  for (const d of q.docs) {
    const b = JSON.parse(JSON.stringify(d.data())); ada[d.id] = b;
    if (d.id === 'atur') { if ((b.m || 0) > (S.set.m || 0)) { S.set = lengkapi(b); berubah = true; } }
    else if (d.id.startsWith('bulan-')) for (const k in b.hari || {}) { const g = gabung(S.hari[k], b.hari[k]); if (!S.hari[k] || !sama(g, gabung(S.hari[k]))) { S.hari[k] = g; berubah = true; } }
  }
  if (pasti) { // baru boleh nulis setelah tahu pasti isi yang tersimpan
    siap = true; status('akun');
    for (const b of new Set(Object.keys(S.hari).filter(k => S.hari[k].m).map(k => 'bulan-' + k.slice(0, 7)))) if (!sama(isiBulan(b), ada[b]?.hari || {})) antre.add(b);
    if ((S.set.m || 0) > (ada.atur?.m || 0)) antre.add('atur'); if (antre.size) dorong();
  }
  if (berubah) { lokal(); susunPeta(); hitungUlang(); if (R.total) $('#t-mulai').textContent = 'Lanjut catat'; segarkan(); aturTokoh(); }
};
const sambung = async () => {
  if (!self.claude?.use) return status('lokal');
  const [db, u] = await Promise.all([claude.use('db'), claude.use('user')]).catch(() => []), id = u && await u.id(); if (!db || !id) return status('lokal');
  DB = db.collection('data/users/' + id); DB.onSnapshot(terima, lepas);
};
document.addEventListener('visibilitychange', () => { if (!document.hidden && !DB && AKUN === 'lokal') sambung().catch(() => {}); });
const kartuAkun = () => {
  const [t, p] = AKUN === 'akun' ? ['Kesimpen di akun Claude lo', 'Kebuka juga di HP atau laptop lain yang login akun yang sama. Orang lain ga bisa lihat.'] : AKUN === 'cek' ? ['Nyambungin ke akun lo', `Sementara ini catatannya aman di ${HP} ini.`] : [`Kesimpen di ${HP} ini aja`, 'Akunnya lagi ga kejangkau. Begitu nyambung, catatannya nyusul sendiri.'];
  return `<div class="g bagian" id="kartu-awan"><div class="st${AKUN === 'akun' ? ' ya' : ''}"><i></i><h3>${t}</h3></div><p>${p}</p></div>`;
};

/* ---------- simpan file ---------- */
let UNDUH = null;
const unduhClaude = async (filename, data) => {
  if (!UNDUH) return kabar('Di sini belum bisa nyimpen file.');
  try { await UNDUH.save({ filename, data }); kabar('File tersimpan.'); return true; } catch (e) { if (e?.code !== 'declined') kabar(e?.code === 'host_unavailable' ? `${HP} ini belum bisa nyimpen filenya. Coba dari laptop.` : 'Filenya gagal disimpan. Coba sekali lagi.'); }
};

/* ---------- pengingat waktu aplikasinya ditutup: lewat kalender atau aplikasi laptop ---------- */
const kartuTutup = () => `<div class="nyala">${gambar('lentera', 200, 128)}<h3>Notifikasi nunggu versi Vercel</h3><p>Di dalam Claude, aplikasi ini ga bisa bunyi kalau lagi ditutup. Sementara, titip dulu ke kalender.</p></div>`;
const setIcs = () => ({ menit: 0, malam: 1, dzikir: 0, puasa: 1, ...S.set.ics });
const kartuKalender = () => {
  const o = setIcs();
  return `<div class="g bagian"><h3>Titip ke kalender</h3><p>Isinya 30 hari jadwal ${esc(kota()[0])}, tepat per menit. Yang bunyi nanti kalender HP lo.</p>
  <label class="fld"><span>Shalat 5 waktu, diingatkan</span><select id="ics-m">${[[0, 'Pas masuk waktu'], [5, '5 menit sebelum'], [10, '10 menit sebelum'], [15, '15 menit sebelum']].map(([v, t]) => `<option value="${v}"${+o.menit === v ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
  <div class="ingat">${[['malam', 'Tahajud', 'Masuk sepertiga malam terakhir'], ['dzikir', 'Dzikir pagi dan petang', 'Habis Subuh dan habis Ashar'], ['puasa', 'Puasa sunnah', 'Jam 20.00, malam sebelumnya']].map(([i, t, d]) => `<label><span><b>${t}</b><small>${d}</small></span><input type="checkbox" role="switch" id="ics-${i}" data-ics="${i}"${o[i] ? ' checked' : ''}></label>`).join('')}</div>
  <button class="tb" id="b-ics" data-m=".05">Simpan file kalender</button><p id="ics-n">Paling aman diimpor ke Google Calendar lewat laptop, nanti pengingatnya ikut muncul di HP. Kalau dibuka langsung di iPhone, file .ics sering ga mau masuk.</p></div><div class="g bagian" id="bg-laptop"${laptopS ? '' : ' hidden'}>${isiLaptop()}</div>`;
};
const ics = () => {
  const c = kota(), T = kini().k, o = setIcs(), L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Try to be better//ID', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Try to be better']; let jm = 0;
  const cap = d => d.toISOString().replace(/[-:]|\.\d{3}/g, ''), sk = cap(new Date());
  const ev = (k, m, dur, t, d, dulu) => { const a = new Date(saat(k, m)); if (a < Date.now()) return; jm++; L.push('BEGIN:VEVENT', `UID:${k}-${t.replace(/\W/g, '')}@ttbb`, 'DTSTAMP:' + sk, 'DTSTART:' + cap(a), 'DTEND:' + cap(new Date(+a + dur * 6e4)), 'SUMMARY:' + t, 'DESCRIPTION:' + d, 'TRANSP:TRANSPARENT', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + t, `TRIGGER:-PT${dulu}M`, 'END:VALARM', 'END:VEVENT'); };
  for (let i = 0; i <= 30; i++) {
    const k = geser(T, i), j = jadwal(k);
    for (const s of WAJIB) ev(k, j[s], 10, `${info(s, k).n} ${jam(j[s])}`, `Jadwal ${c[0]}`, +o.menit);
    if (o.malam) ev(k, sepertiga(k), 20, 'Tahajud', 'Sepertiga malam terakhir', 0);
    if (o.dzikir) { ev(k, j.subuh + 20, 10, 'Dzikir pagi', 'Habis Subuh', 0); ev(k, j.ashar + 20, 10, 'Dzikir petang', 'Habis Ashar', 0); }
    const q = puasa(geser(k, 1)); if (o.puasa && q.st === 'anjur') ev(k, 20 * 60, 10, `Besok ${q.n}`, 'Siapin sahur', 0);
  }
  L.push('END:VCALENDAR'); return { teks: L.join('\r\n') + '\r\n', jm };
};
let LAPTOP = null, LAPTOP_D = null, laptopS = '';
const isiLaptop = () => laptopS === 'tawar' ? '<h3>Notifikasi di laptop</h3><p>Pasang aplikasi ini di laptop, nanti notifikasi shalatnya muncul langsung dari sistem.</p><button class="tb" data-laptop="pasang" data-m=".05">Pasang di laptop</button>' : laptopS === 'minta' ? '<h3>Notifikasi di laptop</h3><p>Izinin notifikasinya biar langsung muncul pas masuk waktu, walau jendelanya ketutup aplikasi lain.</p><button class="tb" data-laptop="izin" data-m=".05">Izinkan notifikasi</button>' : laptopS === 'aktif' ? '<h3>Notifikasi di laptop</h3><p>Nyala. Selama aplikasinya jalan, notifikasinya muncul tiap masuk waktu shalat.</p>' : '';
const laptopUI = () => { const el = $('#bg-laptop'); if (el) { el.hidden = !laptopS; el.innerHTML = isiLaptop(); } };
const notifLaptop = body => LAPTOP?.notification.show({ body }).catch(() => {});
const gambarIkon = n => new Promise((ya, no) => { const g = new Image(); g.onload = () => { const c = document.createElement('canvas'); c.width = c.height = n; c.getContext('2d').drawImage(g, 0, 0, n, n); ya(c.toDataURL('image/png')); }; g.onerror = no; g.src = 'ikon/192.png'; });
const baki = async d => { const icon = await gambarIkon(64).catch(() => ''); if (!icon) return; const f = () => { const b = berikut(); d.tray?.set({ icon, iconIsTemplate: false, title: `${info(b.i, b.k).n} ${jam(b.m)}`, toolTip: `${info(b.i, b.k).n} ${jam(b.m)}, ${lama(b.sisa)} lagi`, click: () => d.window.show() }).catch(() => {}); }; f(); setInterval(f, 6e4); };
const siapinLaptop = async () => {
  const d = await claude.use('desktop'); if (!d) return; LAPTOP_D = d;
  if (d.notification) { gambarIkon(256).then(i => d.app.dock.setIcon(i)).catch(() => {}); const s = await d.permissions.state('notifications').catch(() => 'unavailable'); if (s === 'granted') { LAPTOP = d; laptopS = 'aktif'; baki(d); } else if (s === 'prompt') laptopS = 'minta'; }
  else if (await d.install?.state().catch(() => '') === 'available') laptopS = 'tawar';
  if (TAB === 'pengingat') laptopUI();
};
const laptopAksi = async a => {
  const d = LAPTOP_D; if (!d) return;
  try { if (a === 'pasang') { if (await d.install.request() === 'installed') laptopS = ''; } else { const s = await d.permissions.request(['notifications', 'menu-bar']); if (s.notifications === 'granted') { LAPTOP = d; laptopS = 'aktif'; baki(d); } } } catch { kabar('Belum bisa dipasang sekarang. Coba lagi sebentar.'); }
  laptopUI();
};
document.addEventListener('click', e => {
  const b = e.target.closest?.('button'); if (!b) return;
  if (b.id === 'b-ics') { const x = ics(); unduhClaude('jadwal-shalat.ics', x.teks).then(y => { if (y && $('#ics-n')) $('#ics-n').textContent = `Isinya ${x.jm} pengingat, sampai ${tanggal(geser(kini().k, 30))}. Impor di Google Calendar: Setelan, Impor dan ekspor.`; }); }
  else if (b.dataset.laptop) laptopAksi(b.dataset.laptop);
});
document.addEventListener('change', e => { const t = e.target; if (t.dataset.ics) { S.set.ics = { ...setIcs(), [t.dataset.ics]: +t.checked }; simpan('atur'); } else if (t.id === 'ics-m') { S.set.ics = { ...setIcs(), menit: +t.value }; simpan('atur'); } });

/* ---------- mulai ---------- */
const masuk = () => { if (depan.classList.contains('pergi')) return; depan.classList.add('pergi'); document.documentElement.classList.remove('dikunci'); setTimeout(() => { depan.hidden = true; aturTokoh(); cekPangkat(300); }, 850); getar(); };
const mulaiTombol = masuk;
addEventListener('pointerup', () => coba(() => { suara ||= new (self.AudioContext || self.webkitAudioContext)(); suara.resume(); }), { once: true }); // peramban baru ngizinin suara setelah layar disentuh
{ let y0 = null; depan.addEventListener('pointerdown', e => { y0 = e.clientY; }); depan.addEventListener('pointerup', e => { if (y0 !== null && y0 - e.clientY > 60) masuk(); y0 = null; }); }
const hot = self.claude?.hot; // kalau versi baru terbit pas lagi kebuka, balik ke tab dan tulisan yang sama
coba(() => hot?.snapshot(() => ({ tab: TAB, k: K, draf, depan: !depan.hidden && !depan.classList.contains('pergi') })));
const mulai = d => {
  d ||= {}; susunPeta(); hitungUlang(); if (/^\d{4}-\d\d-\d\d$/.test(d.k || '') && d.k <= kini().k) K = d.k; if (d.draf) draf = { t: '', n: '', d: '1', ...d.draf };
  if (!S.set.depan || d.depan === false) depan.hidden = true; else { document.documentElement.classList.add('dikunci'); if (R.total) $('#t-mulai').textContent = 'Lanjut catat'; }
  pindah(NAV.some(([i]) => i === d.tab) ? d.tab : 'beranda'); hidupkanJam(); sambung().catch(lepas);
  if (self.claude?.use) { claude.use('downloads').then(x => { UNDUH = x; }, () => {}); siapinLaptop().catch(() => {}); }
};
hot?.ready ? hot.ready(mulai) : mulai(hot?.data);
