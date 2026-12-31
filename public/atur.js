'use strict';
/* ---------- atur ---------- */
// Lokasi dari HP, dibulatin 2 angka di belakang koma (sekitar 1 km). Cukup buat jadwal, ga nunjuk rumah.
const cariLokasi = b => {
  if (!navigator.geolocation) return kabar('Perangkat ini ga punya lokasi.');
  b.disabled = true; b.textContent = 'Nyari lokasi...';
  navigator.geolocation.getCurrentPosition(p => {
    const lat = +p.coords.latitude.toFixed(2), lng = +p.coords.longitude.toFixed(2), [k, d] = terdekat(lat, lng);
    S.set = { ...S.set, kota: 'gps', kor: {}, gps: [d < .35 ? k[0] : 'lokasi ini', lat, lng, -new Date().getTimezoneOffset() / 60] }; simpan('atur'); aturDiam(); kabar(d < .35 ? `Jadwalnya pakai titik lo sekarang, sekitar ${k[0]}.` : 'Jadwalnya pakai titik lo sekarang.');
  }, e => { aturDiam(); kabar(e.code === 1 ? 'Izin lokasinya belum dikasih.' : 'Lokasinya ga ketemu. Pilih kota aja.'); }, { timeout: 15000, maximumAge: 6e5 });
};
const unduh = async (nama, isi, tipe = 'text/plain') => {
  if (DI_CLAUDE) return unduhClaude(nama, isi);
  const f = new File([isi], nama, { type: tipe });
  if (IOS && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return true; } catch (e) { if (e.name === 'AbortError') return false; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = nama; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); kabar('File tersimpan.'); return true;
};
// Cadangan: file, atau teks yang disalin dan ditempel (di iPhone jauh lebih gampang)
const cadangan = rapih => JSON.stringify({ aplikasi: 'Try to be better', ...S }, null, rapih);
const salinCadangan = async () => { try { await navigator.clipboard.writeText(cadangan()); kabar('Cadangannya udah disalin.'); } catch { kabar('Ga bisa nyalin di sini. Pakai Simpan file aja.'); } };
const tempelCadangan = async () => {
  const x = DI_CLAUDE ? '' : await Promise.resolve(coba(() => navigator.clipboard.readText())).catch(() => ''); if (x && coba(() => JSON.parse(x).hari)) return pulihkan(x);
  tampil('<div class="dtl"><h2>Tempel cadangannya</h2><p style="text-align:center">Tahan di kotak ini, terus pilih Tempel.</p><textarea id="t-tempel" rows="5" aria-label="Isi cadangan" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea><button class="tb" data-tempelkan data-m=".05">Pulihkan</button></div>');
};
const pulihkan = teks => {
  try {
    const j = JSON.parse(teks); if (!j.hari) throw 0; for (const k in j.hari) if (/^\d{4}-\d\d-\d\d$/.test(k)) { S.hari[k] = gabung(S.hari[k], j.hari[k]); simpan(k); }
    if (j.set) { const add = [...S.set.add, ...(j.set.add || []).filter(a => !S.set.add.some(b => b.id === a.id))]; if ((j.set.m || 0) > (S.set.m || 0)) S.set = lengkapi(j.set); S.set.add = add; if (!DI_CLAUDE) delete S.set.ics; delete S.set.lv; simpan('atur'); }
  } catch { return kabar('Itu bukan cadangan dari aplikasi ini.'); }
  if (L.open) tutup(); aturDiam(); kabar('Cadangan dipulihkan.');
};
// Kartu penyimpanan: isinya ngikut keadaan sambungan
const kartuAwan = () => {
  if (DI_CLAUDE) return kartuAkun();
  const n = Object.keys(A.kotor).length, T = (t, p, x = '', ya) => `<div class="g bagian" id="kartu-awan"><div class="st${ya ? ' ya' : ''}"><i></i><h3>${t}</h3></div><p>${p}</p>${x}</div>`;
  if (A.masuk) return T(n ? 'Ada yang belum terkirim' : 'Nyambung ke Google Sheets', n ? `${n} perubahan nunggu ${navigator.onLine ? 'giliran' : 'sinyal'}. Aman, udah kesimpen di ${HP} ini.` : `Tiap catatan masuk ke Sheet lo sendiri${A.akhir ? `, terakhir ${new Date(A.akhir).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}` : ''}.`, `<div class="dua">${A.sheet ? `<a class="tb dua" href="${esc(A.sheet)}" target="_blank" rel="noopener" data-m=".06">Buka Sheet</a>` : ''}<button class="tb dua" data-awan="sinkron" data-m=".06">Sinkronkan</button></div><div class="dua"><button class="pil" style="justify-content:center" data-awan="pin">Ganti PIN</button><button class="pil" style="justify-content:center" data-awan="keluar">Keluar</button></div>`, !n);
  if (KEADAAN === 'pin' || KEADAAN === 'baru') return T('Belum masuk', `Catatan di sini baru kesimpen di ${HP} ini. Masuk pakai PIN biar nyambung ke Google Sheets.`, `<button class="tb" data-awan="masuk" data-m=".08">${KEADAAN === 'baru' ? 'Bikin PIN' : 'Masukin PIN'}</button>`);
  if (KEADAAN === 'cek' || KEADAAN === 'putus') return T(KEADAAN === 'cek' ? 'Ngecek sambungan' : 'Lagi ga ada sinyal', `Catatan tetap aman di ${HP} ini.`, '<button class="tb dua" data-awan="cek">Cek lagi</button>');
  return T('Sambungin ke Google Sheets', `Sekarang catatannya baru kesimpen di ${HP} ini. Habis nyambung: masuk ke Sheet lo sendiri, kebuka di HP lain, dan notifikasinya bisa jalan.${KEADAAN !== 'belum' && SEBAB ? ` <b>${esc(SEBAB)}</b>` : ''}`, `<ol class="langkah atas">
  <li><i>1</i><span><b>Bikin Sheet baru di laptop</b><small>Buka sheets.new, kasih nama Try to be better.</small></span></li>
  <li><i>2</i><span><b>Tempel kodenya</b><small>Ekstensi, Apps Script, hapus isinya, tempel, simpan.</small><button class="pil" data-awan="salin">${ik('salin')}Salin kode</button></span></li>
  <li><i>3</i><span><b>Terapkan sebagai Aplikasi web</b><small>Deployment baru, jalankan sebagai Saya, akses buat Siapa saja. Izinkan pas diminta.</small></span></li>
  <li><i>4</i><span><b>Pasang alamatnya di Vercel</b><small>Salin URL yang ujungnya /exec, simpan di Environment Variables dengan nama GAS_URL, lalu Redeploy.</small></span></li></ol><button class="tb dua" data-awan="cek" data-m=".08">Cek sambungan</button>`);
};
const saklar = (id, attr, t, s, on) => `<label class="g sk"><span><b>${t}</b>${s ? `<small>${s}</small>` : ''}</span><input type="checkbox" role="switch" id="${id}" ${attr}${on ? ' checked' : ''}></label>`;
const atur = () => {
  const c = kota(), kor = S.set.kor, gps = S.set.kota === 'gps' && S.set.gps;
  $('#t-atur').innerHTML = `${kartuAwan()}
  <div class="g bagian"><label class="fld"><span>Nama panggilan</span><input type="text" id="s-nama" maxlength="24" autocomplete="off" placeholder="Buat sapaan di beranda" value="${esc(S.set.nama || '')}"></label></div>
  <div class="g bagian"><h3>Jadwal shalat</h3><label class="fld"><span>Kota</span><select id="s-kota">${gps ? `<option value="gps" selected>Titik HP, sekitar ${esc(c[0])}</option>` : ''}${[7, 8, 9].map(z => `<optgroup label="${ZONA[z]}">${KOTA.filter(k => k[3] === z).sort((a, b) => a[0] === 'Depok' ? -1 : b[0] === 'Depok' ? 1 : a[0].localeCompare(b[0])).map(k => `<option${!gps && k[0] === c[0] ? ' selected' : ''}>${k[0]}</option>`).join('')}</optgroup>`).join('')}</select></label>${DI_CLAUDE ? '' : `<button class="pil" style="justify-self:start" data-lokasi>${ik('lokasi')}${gps ? 'Perbarui lokasi' : 'Pakai lokasi HP'}</button>`}
  <p>Hitungannya pakai kriteria Kemenag: Subuh 20 derajat, Isya 18 derajat. Kalau adzan masjid dekat rumah beda sedikit, geser di sini.</p>
  <div class="plh">${WAJIB.map(i => `<div class="br"><span>${PETA[i].n} <small class="num">${jam(jadwal(kini().k)[i])}</small></span><span class="step"><button data-kor="${i}:-1" aria-label="${PETA[i].n} mundur satu menit">${ik('kurang')}</button><b class="num" style="min-width:44px">${(kor[i] || 0) > 0 ? '+' : ''}${kor[i] || 0}</b><button data-kor="${i}:1" aria-label="${PETA[i].n} maju satu menit">${ik('tambah')}</button></span></div>`).join('')}
  <div class="br"><span>Tanggal hijriah<br><small>${hijriTeks(kini().k, 0)}</small></span><span class="step"><button data-hij="-1" aria-label="Hijriah mundur sehari">${ik('kurang')}</button><b class="num" style="min-width:44px">${S.set.hij > 0 ? '+' : ''}${S.set.hij}</b><button data-hij="1" aria-label="Hijriah maju sehari">${ik('tambah')}</button></span></div></div></div>
  <fieldset class="g bagian"><legend><h3>Target sunnah harian</h3></legend><p>Buat ukuran di beranda dan kalender performa.</p><div class="rad">${[[40, 'Santai'], [60, 'Sedang'], [100, 'Ngegas']].map(([v, t]) => `<label>${t}<small class="num">${v} EXP</small><input type="radio" name="target" id="tg${v}" value="${v}"${S.set.target === v ? ' checked' : ''}></label>`).join('')}</div></fieldset>
  <div class="jd"><h2>Amalan yang tampil</h2></div>
  <form class="g bagian" id="f-add"><label class="fld"><span>Tambah amalan sendiri</span><input type="text" id="ad-n" maxlength="40" autocomplete="off" placeholder="Hafalan baru 5 baris"></label><div class="rad" style="--n:2;margin:0">${[1, 2, 3, 4].map(i => `<label>${TINGKAT[i]}<small class="num">+${[0, 5, 10, 20, 40][i]}</small><input type="radio" name="ad-t" id="ad-t${i}" value="${i}"${i === 2 ? ' checked' : ''}></label>`).join('')}</div><button class="tb dua">Tambah</button></form>
  ${S.set.add.filter(a => !a.x).map(a => `<div class="brs"><span class="mk">${lambang({ n: a.n })}</span><span class="nm"><b>${esc(a.n)}</b><small>${TINGKAT[a.tk]}, +${[0, 5, 10, 20, 40][a.tk]} EXP</small></span><button class="bl" data-arsip="${esc(a.id)}" aria-label="Hapus ${esc(a.n)}">${ik('hapus')}</button></div>`).join('')}
  <div class="g waktu">${AMALAN.filter(a => a.t !== 'shalat').map(a => `<div class="of"><label for="of-${a.id}">${a.n} <small>${a.hanya === 'jumat' ? 'tiap Jumat' : a.hanya === 'ramadan' ? 'saat Ramadan' : ''}</small></label><input type="checkbox" role="switch" id="of-${a.id}" data-of="${a.id}"${S.set.off.includes(a.id) ? '' : ' checked'}></div>`).join('')}</div>
  ${saklar('s-polos', '', 'Tokoh tanpa wajah', 'Mata, alis, dan mulutnya dihilangin', S.set.polos)}${saklar('s-depan', '', 'Tampilkan halaman depan', 'Tiap aplikasi dibuka', S.set.depan)}${saklar('s-bunyi', '', 'Bunyi lonceng', 'Pas masuk waktu shalat', S.set.bunyi)}
  <div class="g bagian"><h3>Cadangan</h3><p>${DI_CLAUDE ? 'Nanti pas pindah ke versi Vercel: salin di sini, terus tempel di sana.' : 'Pindahan dari versi yang di Claude? Di sana ketuk Salin, terus tempel di sini.'}</p><div class="dua"><button class="tb dua" data-salincad>Salin</button><button class="tb dua" data-tempel>Tempel</button></div><div class="dua"><button class="tb dua" data-json>Simpan file</button><label class="tb dua" style="cursor:pointer">Buka file<input type="file" id="f-pulih" accept=".json,application/json" style="position:absolute;opacity:0;width:1px;height:1px"></label></div><button class="tb dua" data-csv>Unduh CSV</button><button class="teks bh" data-kosongkan>Hapus semua catatan</button></div>
  <div class="g bagian"><h3>Sumber</h3><p>Awal bulan hijriah ikut Kalender Hijriah Indonesia 2027 dari Kemenag. Terjemah hadits di sini disingkat maknanya, bukan lafal lengkap, jadi buat dijadikan rujukan buka kitabnya sesuai nomor yang tertulis.</p></div>`;
};

/* ---------- pindah tab dan klik ---------- */
const bangun = () => { susunPeta(); hitungUlang(); kepala(); heroK = ''; deret(); logs(); if (TAB === 'amalan') amalan(); if (TAB === 'performa') performa(); if (TAB === 'pengingat') pengingat(); if (TAB === 'atur') atur(); cat(); ajak(); };
const pindah = (t, atas = 1) => {
  TAB = t; NAV.forEach(([i]) => { $('#t-' + i).hidden = i !== t; const b = $(`#nav [data-tab="${i}"]`); if (i === t) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  if (t === 'performa') P.pilih = null; bangun(); if (atas) scrollTo(0, 0);
  if (t === 'amalan') { const a = $('#tgls [aria-pressed=true]'); if (a) $('#tgls').scrollLeft = a.offsetLeft - $('#tgls').clientWidth / 2 + 25; }
};
document.addEventListener('click', e => {
  const b = e.target.closest?.('button,[data-tutup]'); if (!b) return; const d = b.dataset, k = kDari(b);
  if ('tutup' in d) tutup();
  else if (d.tab) { if (d.tab === 'amalan') K = kini().k; pindah(d.tab); getar(); }
  else if (d.buka) { if (d.buka === 'produktif') $('#isi').dataset.kk = TAB === 'amalan' ? K : kini().k; buka(d.buka, d.buka === 'produktif' ? (TAB === 'amalan' ? K : kini().k) : k); }
  else if (d.struk) bukaStruk(d.struk, k);
  else if (d.gal || d.gali) { GAL = jepit(d.gali ? +d.gali : GAL + +d.gal, 1, 7); isiGaleri(); getar(); }
  else if (d.ke) { tutup(); if (d.ke === 'p') return buka('produktif'); GR = d.ke === 'w' ? 'wajib' : 'semua'; K = kini().k; pindah('amalan'); if (d.ke === 's') $$('.grup')[1]?.scrollIntoView(); }
  else if (d.pilih) { PIL = d.pilih; clearTimeout(tpil); hero(); getar(); }
  else if (d.aksi) { aksi(d.aksi, k, b); if (L.open) segarLembar(); }
  else if (d.kurang) { const x = info(d.kurang, k), v = S.hari[k]?.a[d.kurang] || 0; if (v) ubah(k, d.kurang, Math.max(0, v - langkah(x)), b); if (L.open) segarLembar(); }
  else if (d.lompat) { const [i, n] = d.lompat.split(':'); ubah(k, i, Math.min(PETA[i].max, (S.hari[k]?.a[i] || 0) + +n), b); segarLembar(); }
  else if (d.tasbih) { const i = d.tasbih, m = PETA[i].max, v = (S.hari[k]?.a[i] || 0) + 1; ubah(k, i, v, b); $('b', b).textContent = v; $('.is', b).setAttribute('stroke-dashoffset', 100 - Math.min(100, 100 * v / m)); catStruk(); if (v === m) kabar(`${m} kali. Beres.`); }
  else if (d.nol) { ubah(k, d.nol, 0); segarLembar(); }
  else if (d.hari) { K = d.hari; if (TAB !== 'amalan') pindah('amalan'); else { const s = $('#tgls').scrollLeft; amalan(); cat(); $('#tgls').scrollLeft = s; } }
  else if (d.grup) { GR = d.grup; const s = $('#chips').scrollLeft; amalan(); cat(); $('#chips').scrollLeft = s; const t = $('#tgls [aria-pressed=true]'); if (t) $('#tgls').scrollLeft = t.offsetLeft - $('#tgls').clientWidth / 2 + 25; }
  else if (d.cepat) { const t = $('#p-t'); t.value = d.cepat + ' '; draf.t = t.value; t.focus(); }
  else if (d.buang) { const p = S.hari[k]?.p.find(x => x.i === d.buang); if (p) { p.x = 1; simpan(k); tutup(); bangun(); kabar('Dihapus.', 'Balikin', () => { delete p.x; p.v = Date.now(); simpan(k); bangun(); }); } }
  else if (d.mode) { P.mode = d.mode; P.off = 0; P.pilih = null; performa(); getar(); }
  else if (d.mundur) { P.off = Math.min(0, P.off + +d.mundur); P.pilih = null; performa(); }
  else if (d.contoh) { P.contoh = d.contoh === '1'; P.off = 0; P.pilih = null; performa(); scrollTo(0, 0); }
  else if (d.kol) { const [i, n] = d.kol.split(':'); P.pilih = { ...P.pilih, [i]: +n }; const y = scrollY; performa(); scrollTo(0, y); }
  else if (d.sel) { P.pilih = { ...P.pilih, sel: d.sel }; const y = scrollY; performa(); scrollTo(0, y); }
  else if (d.kor) { const [i, n] = d.kor.split(':'); S.set.kor = { ...S.set.kor, [i]: jepit((S.set.kor[i] || 0) + +n, -15, 15) }; simpan('atur'); aturDiam(); }
  else if (d.hij) { S.set.hij = jepit(S.set.hij + +d.hij, -2, 2); simpan('atur'); aturDiam(); }
  else if (d.arsip) { const a = S.set.add.find(x => x.id === d.arsip); a.x = 1; simpan('atur'); aturDiam(); kabar('Dihapus dari daftar. EXP lamanya tetap dihitung.', 'Balikin', () => { delete a.x; simpan('atur'); aturDiam(); }); }
  else if ('tesbunyi' in d) { lonceng(); if (!S.set.bunyi) kabar('Bunyi lonceng lagi dimatikan di tab Atur.'); }
  else if ('csv' in d) unduh('amalan.csv', csv(), 'text/csv');
  else if ('json' in d) unduh('cadangan-amalan.json', cadangan(1), 'application/json');
  else if ('salincad' in d) salinCadangan();
  else if ('tempel' in d) tempelCadangan();
  else if ('tempelkan' in d) pulihkan($('#t-tempel').value);
  else if ('kosongkan' in d) { if (b.dataset.yakin) { const lm = JSON.parse(JSON.stringify(S.hari)); for (const i in S.hari) S.hari[i] = { a: Object.fromEntries(Object.keys(S.hari[i].a).map(x => [x, 0])), p: S.hari[i].p.map(x => ({ ...x, x: 1 })), u: 0, m: Date.now() }; S.set.tk = 1; Object.keys(S.hari).forEach(x => kirim('hari:' + x)); simpan('atur'); aturDiam(); kabar('Semua catatan dihapus.', 'Balikin', () => { for (const i in lm) { S.hari[i] = lm[i]; simpan(i); } aturDiam(); }); } else { b.dataset.yakin = 1; b.textContent = 'Yakin? Ketuk sekali lagi buat hapus'; } }
  else if ('lokasi' in d) cariLokasi(b);
  else if (d.push === 'nanti') { A.nanti = Date.now() + 5 * 864e5; ingat(); ajak(); }
  else if (d.push === 'cara') tampil(`<div class="dtl"><h2>Pasang di Layar Utama</h2>${LANGKAH_IOS()}</div>`);
  else if (d.push === 'cek') { pengingat(); ajak(); }
  else if (d.push === 'pasang') { PASANG?.prompt(); PASANG = null; pengingat(); }
  else if (d.push) pushAksi(d.push, b);
  else if (d.awan) awanAksi(d.awan, b);
  else if (d.tuts !== undefined) tekanTuts(d.tuts);
  else if (b.id === 'b-mulai') mulaiTombol();
});
const aturDiam = () => { const y = scrollY; bangun(); scrollTo(0, y); };
document.addEventListener('change', e => {
  const t = e.target, d = t.dataset;
  if (t.id === 'am-uz') { H(K).u = +t.checked; simpan(K); hitungUlang(); const y = $('#tgls').scrollLeft; amalan(); cat(); $('#tgls').scrollLeft = y; kabar(t.checked ? 'Semoga dimudahkan. Runtutannya aman.' : 'Udzur dimatikan.'); }
  else if (t.id === 'am-tgl') { if (t.value && t.value <= kini().k) { K = t.value; amalan(); cat(); } }
  else if (d.ing) { S.set.ing = { ...S.set.ing, [d.ing]: +t.checked }; simpan('atur'); }
  else if (d.psh) { S.set.push = { ...S.set.push, [d.psh]: +t.checked }; simpan('atur'); if (d.psh === 'quran') { const y = scrollY; pengingat(); scrollTo(0, y); } }
  else if (t.id === 's-qjam') { S.set.qjam = t.value; simpan('atur'); }
  else if (t.id === 's-kota') { if (t.value === 'gps') return; S.set.kota = t.value; S.set.gps = null; S.set.kor = {}; simpan('atur'); aturDiam(); kabar(`Jadwal pindah ke ${t.value}.`); }
  else if (t.id === 's-nama') { S.set.nama = t.value.trim(); simpan('atur'); }
  else if (t.name === 'target') { S.set.target = +t.value; simpan('atur'); cat(); }
  else if (d.of) { S.set.off = t.checked ? S.set.off.filter(x => x !== d.of) : [...S.set.off, d.of]; simpan('atur'); }
  else if (t.id === 's-polos') { S.set.polos = +t.checked; simpan('atur'); }
  else if (t.id === 's-depan') { S.set.depan = +t.checked; simpan('atur'); }
  else if (t.id === 's-bunyi') { S.set.bunyi = +t.checked; simpan('atur'); }
  else if (t.name === 'p-d') draf.d = t.value;
  else if (t.id === 'f-pulih' && t.files[0]) t.files[0].text().then(pulihkan);
});
document.addEventListener('input', e => { if (e.target.id === 'p-t') draf.t = e.target.value; if (e.target.id === 'p-n') draf.n = e.target.value; });
document.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.id === 'f-prod') {
    const t = $('#p-t').value.trim(); if (!t) { goyang($('#p-t')); $('#p-t').focus(); return; }
    const k = $('#isi').dataset.k || kini().k, p0 = R.hr[k]?.p || 0, dd = +$('[name=p-d]:checked').value;
    H(k).p.push({ i: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), t, n: $('#p-n').value.trim(), d: dd }); simpan(k); hitungUlang(); draf = { t: '', n: '', d: '1' };
    const dx = (R.hr[k]?.p || 0) - p0; tutup(); bangun(); getar(); if (dx) terbang($('#t-' + TAB + ' .cari .xp')?.getBoundingClientRect(), dx); else kabar(`Tercatat. EXP produktif hari ini udah mentok ${CAP_P}.`);
    nyaut(); cekPangkat();
  }
  if (e.target.id === 'f-add') { const n = $('#ad-n').value.trim(); if (!n) { goyang($('#ad-n')); return; } S.set.add = [...S.set.add, { id: 'c' + Date.now().toString(36), n, tk: +$('[name=ad-t]:checked').value }]; simpan('atur'); aturDiam(); kabar(`${n} masuk daftar.`); }
});
const csv = () => { const q = s => `"${String(s).replace(/"/g, '""')}"`, o = ['tanggal,hijriah,kategori,amalan,nilai,keterangan,exp']; for (const k of Object.keys(S.hari).sort()) { const h = S.hari[k]; for (const i in h.a) if (h.a[i] && PETA[i]) o.push([k, q(hijriTeks(k)), PETA[i].g, q(info(i, k).n), h.a[i], q(PETA[i].t === 'shalat' ? STATUS_P[h.a[i]] : PETA[i].u || ''), nilai(i, h.a[i], k)].join(',')); for (const p of hidup(h.p)) o.push([k, q(hijriTeks(k)), 'produktif', q(p.t), 1, q(p.n || ''), BERAT[p.d]].join(',')); } return o.join('\n') + '\n'; };
// Jam jalan terus: ganti hari, ganti waktu shalat, dan banner pas masuk waktu
const hidupkanJam = () => {
  let hr = kini().k, ms = masa(); const detak = () => { const n = kini(); if (n.k !== hr) { hr = n.k; if (K > hr) K = hr; if (!L.open) aturDiam(); } else { if (!tr) hero(); const s = $('#pg-s'); if (TAB === 'pengingat' && s) s.textContent = lama(berikut().sisa) + ' lagi'; } cekWaktu(); };
  setInterval(() => { detak(); if (masa() !== ms) { ms = masa(); if (!L.open && !tr) { deret(); if (TAB === 'amalan') amalan(); cat(); } } }, 15000); document.addEventListener('visibilitychange', () => { if (!document.hidden) detak(); });
};
