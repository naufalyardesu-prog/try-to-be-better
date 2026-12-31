/**
 * TRY TO BE BETTER: gudang catatan dan alarm
 *
 * Cara pasang, sekali aja:
 * 1. Buka sheets.new, kasih nama "Try to be better".
 * 2. Ekstensi > Apps Script. Hapus isinya, tempel seluruh kode ini, simpan.
 * 3. Terapkan > Deployment baru > pilih jenis "Aplikasi web".
 *    Jalankan sebagai: Saya. Yang memiliki akses: Siapa saja. Klik Terapkan, lalu izinkan.
 * 4. Salin URL yang ujungnya /exec, pasang di Vercel sebagai GAS_URL.
 *
 * Kode ini sengaja polos: cuma nyimpen catatan dan bangun di jam yang diminta.
 * Jadwal shalat, isi notifikasi, dan EXP dihitung di aplikasinya, jadi kalau
 * aplikasinya di-update, kode ini ga perlu disentuh lagi.
 *
 * Lupa PIN? Di Sheet ada menu "Try to be better" > "Reset PIN".
 */
var VERSI = 1;
var P = PropertiesService.getScriptProperties();
var MENIT = 60000;

/* ---------- pintu masuk ---------- */

function doGet() {
  return jawab_({ ok: 1, aplikasi: 'try-to-be-better', versi: VERSI });
}

function doPost(e) {
  try { return jawab_(layani_(JSON.parse(e.postData.contents))); }
  catch (x) { console.error(x && x.stack || x); return jawab_({ ok: 0, kode: 'galat', pesan: String(x && x.message || x) }); }
}

function jawab_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function layani_(b) {
  switch (b.aksi) { // yang boleh tanpa sesi
    case 'halo': return { ok: 1, versi: VERSI, pin: !!P.getProperty('PIN') };
    case 'pasang': return pasang_(b);
    case 'masuk': return masuk_(b);
  }
  var sesi = cariSesi_(b.token);
  if (!sesi) return { ok: 0, kode: 'sesi' };
  if (b.situs && b.kunci && (P.getProperty('SITUS') !== b.situs || P.getProperty('KUNCI') !== b.kunci)) P.setProperties({ SITUS: b.situs, KUNCI: b.kunci });
  switch (b.aksi) {
    case 'ambil': return ambil_(b);
    case 'simpan': return simpan_(b);
    case 'langganan': return langganan_(b);
    case 'berhenti': return berhenti_(b);
    case 'tes': return tes_(b);
    case 'pin': return gantiPin_(b);
    case 'keluar': tulis_('SESI', baca_('SESI', []).filter(function (s) { return s.h !== sesi.h; })); return { ok: 1 };
  }
  return { ok: 0, kode: 'aksi' };
}

/* ---------- PIN dan sesi ---------- */

function pasang_(b) {
  return gembok_(function () {
    if (P.getProperty('PIN')) return { ok: 0, kode: 'sudah' };
    if (!/^\d{6}$/.test(b.pin)) return { ok: 0, kode: 'pin' };
    var ss = SpreadsheetApp.getActiveSpreadsheet(), garam = acak_();
    lembar_('Harian');
    P.setProperties({ GARAM: garam, PIN: sandi_(b.pin, garam), SITUS: b.situs, KUNCI: b.kunci });
    if (!P.getProperty('VAPID')) tulis_('VAPID', b.vapid);
    ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'jaga') ScriptApp.deleteTrigger(t); });
    ScriptApp.newTrigger('jaga').timeBased().everyDays(1).atHour(0).create();
    ss.getSheets().forEach(function (s) { if (/^(Sheet|Lembar)\s?1$/.test(s.getName()) && !s.getLastRow() && ss.getSheets().length > 1) ss.deleteSheet(s); });
    return bukaSesi_(b);
  });
}

function masuk_(b) {
  return gembok_(function () {
    if (!P.getProperty('PIN')) return { ok: 0, kode: 'baru' };
    var g = baca_('GAGAL', { n: 0, t: 0 }), kini = Date.now();
    if (kini - g.t > 15 * MENIT) g.n = 0;
    if (g.n >= 5) return { ok: 0, kode: 'kunci', sisa: Math.ceil((g.t + 15 * MENIT - kini) / MENIT) };
    if (sandi_(b.pin, P.getProperty('GARAM')) !== P.getProperty('PIN')) {
      tulis_('GAGAL', { n: g.n + 1, t: kini });
      return { ok: 0, kode: 'pin', sisa: 4 - g.n };
    }
    P.deleteProperty('GAGAL');
    return bukaSesi_(b);
  });
}

function gantiPin_(b) {
  return gembok_(function () {
    if (!/^\d{6}$/.test(b.baru)) return { ok: 0, kode: 'pin' };
    if (sandi_(b.lama, P.getProperty('GARAM')) !== P.getProperty('PIN')) return { ok: 0, kode: 'pin' };
    P.setProperty('PIN', sandi_(b.baru, P.getProperty('GARAM')));
    return { ok: 1 };
  });
}

function bukaSesi_(b) {
  var token = acak_() + acak_(), s = baca_('SESI', []);
  s.push({ h: sidik_(token), n: b.nama || '', t: Date.now() });
  tulis_('SESI', s.slice(-12)); // paling banyak 12 perangkat
  return { ok: 1, token: token };
}

function cariSesi_(token) {
  if (!token) return null;
  var h = sidik_(token);
  return baca_('SESI', []).filter(function (s) { return s.h === h; })[0] || null;
}

/* ---------- catatan ---------- */

function ambil_(b) {
  var sh = lembar_('_data'), n = sh.getLastRow() - 1, kini = Date.now();
  var isi = n < 1 ? [] : sh.getRange(2, 1, n, 3).getValues().map(function (r) { return [String(r[0]), String(r[1]), Number(r[2])]; })
    .filter(function (r) { return r[0] && r[2] > (b.sejak || 0); });
  return { ok: 1, isi: isi, kini: kini, sheet: SpreadsheetApp.getActiveSpreadsheet().getUrl(), vapid: baca_('VAPID', {}).u };
}

/**
 * Simpan dengan cek versi: baris cuma ditimpa kalau versinya masih sama dengan yang terakhir
 * dilihat perangkat itu. Kalau beda, isinya dibalikin supaya digabung dulu di perangkat.
 */
function simpan_(b) {
  return gembok_(function () {
    var sh = lembar_('_data'), n = sh.getLastRow() - 1, peta = {}, kini = Date.now(), oke = [], bentrok = [], baru = [];
    if (n > 0) {
      var kunci = sh.getRange(2, 1, n, 1).getValues(), versi = sh.getRange(2, 3, n, 1).getValues();
      kunci.forEach(function (r, i) { peta[r[0]] = { i: i + 2, w: Number(versi[i][0]) }; });
    }
    (b.isi || []).forEach(function (x) {
      var a = peta[x.k];
      if (!a) { baru.push([x.k, x.v, kini]); oke.push([x.k, kini]); }
      else if (a.w === x.w) { sh.getRange(a.i, 2, 1, 2).setValues([[x.v, kini]]); oke.push([x.k, kini]); }
      else bentrok.push([x.k, String(sh.getRange(a.i, 2).getValue()), a.w]);
    });
    if (baru.length) { var awal = sh.getLastRow() + 1; cukup_(sh, awal + baru.length); sh.getRange(awal, 1, baru.length, 3).setValues(baru); }
    if (b.tabel && b.tabel.length) tabel_(b.tabel);
    if (b.rencana) setelAlarm_(b.rencana);
    return { ok: 1, oke: oke, bentrok: bentrok, kini: kini };
  });
}

/** Tulis ke tabel yang enak dibaca. t = { t: nama tab, j: judul kolom, k: tanggal, b: baris-baris tanggal itu } */
function tabel_(semua) {
  var per = {};
  semua.forEach(function (t) { (per[t.t] = per[t.t] || []).push(t); });
  for (var nama in per) {
    var sh = lembar_(nama, per[nama][0].j);
    if (per[nama].length < 4) per[nama].forEach(function (t) { ganti_(sh, t); }); else gantiBanyak_(sh, per[nama]);
  }
}

function tanggal_(sh) {
  var n = sh.getLastRow() - 1, tz = SpreadsheetApp.getActiveSpreadsheet().getSpreadsheetTimeZone();
  return n < 1 ? [] : sh.getRange(2, 1, n, 1).getValues().map(function (r) { return r[0] instanceof Date ? Utilities.formatDate(r[0], tz, 'yyyy-MM-dd') : String(r[0]); });
}

/** Ganti semua baris satu tanggal. */
function ganti_(sh, t) {
  var kol = tanggal_(sh), a = kol.indexOf(t.k), z = a;
  if (a < 0) { a = 0; while (a < kol.length && kol[a] < t.k) a++; z = a; } else while (z < kol.length && kol[z] === t.k) z++;
  for (var i = kol.length - 1; i >= z; i--) if (kol[i] === t.k) { sh.deleteRow(i + 2); kol.splice(i, 1); } // kepisah gara-gara tabelnya diurutin manual
  var lama = z - a, baru = t.b.length;
  if (baru > lama && z < kol.length) sh.insertRowsBefore(z + 2, baru - lama);
  if (baru < lama) sh.deleteRows(a + 2 + baru, lama - baru);
  if (baru) isi_(sh, a + 2, t.b);
}

/** Buat sinkron pertama atau pulihkan cadangan: baca sekali, tulis sekali. */
function gantiBanyak_(sh, per) {
  var kol = tanggal_(sh), n = kol.length, lebar = per[0].j.length, kena = {}, semua = [];
  per.forEach(function (t) { kena[t.k] = 1; t.b.forEach(function (r) { semua.push([t.k, r]); }); });
  if (n) sh.getRange(2, 1, n, lebar).getValues().forEach(function (r, i) { if (!kena[kol[i]]) { r[0] = kol[i]; semua.push([kol[i], r]); } });
  semua.sort(function (x, y) { return x[0] < y[0] ? -1 : x[0] > y[0] ? 1 : 0; });
  if (n) sh.getRange(2, 1, n, lebar).clearContent();
  if (semua.length) isi_(sh, 2, semua.map(function (x) { return x[1]; }));
}

function isi_(sh, baris, b) {
  cukup_(sh, baris + b.length - 1);
  sh.getRange(baris, 1, b.length, 1).setNumberFormat('yyyy-mm-dd');
  sh.getRange(baris, 1, b.length, b[0].length).setValues(b.map(function (r) { return r.map(aman_); }));
}

function cukup_(sh, baris) { var m = sh.getMaxRows(); if (baris > m) sh.insertRowsAfter(m, baris - m + 200); }

// Teks yang diawali = + - @ bisa kebaca rumus, jadi dikasih tanda petik
function aman_(v) { return typeof v === 'string' && /^[=+\-@']/.test(v) ? "'" + v : v; }

function lembar_(nama, judul) {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), sh = ss.getSheetByName(nama);
  if (!sh) {
    sh = nama === '_data' ? ss.insertSheet(nama, ss.getSheets().length) : ss.insertSheet(nama);
    if (nama === '_data') { judul = ['kunci', 'isi', 'versi']; sh.getRange('A:B').setNumberFormat('@'); }
    if (nama === 'Notifikasi') judul = ['Dikirim', 'Jadwal', 'Telat (detik)', 'Judul', 'Isi', 'Sampai ke'];
    sh.setFrozenRows(1);
  }
  if (judul && sh.getRange(1, 1, 1, judul.length).getValues()[0].join('|') !== judul.join('|')) {
    sh.getRange(1, 1, 1, judul.length).setValues([judul]).setFontWeight('bold').setBackground('#1a2f26').setFontColor('#f1f6ee');
    if (nama === '_data') sh.hideSheet(); else sh.getRange(1, 1).setNote('Diisi otomatis dari aplikasi. Kalau mau ngedit, dari aplikasinya, biar ga ketimpa.');
  }
  return sh;
}

/* ---------- notifikasi dan alarm ---------- */

function langganan_(b) {
  return gembok_(function () {
    var id = 'HP_' + sidik_(b.sub.endpoint).slice(0, 16);
    tulis_(id, { s: b.sub, n: b.nama || 'HP', t: Date.now() });
    if (b.rencana) setelAlarm_(b.rencana);
    return { ok: 1, vapid: baca_('VAPID', {}).u };
  });
}

function berhenti_(b) {
  return gembok_(function () {
    P.deleteProperty('HP_' + sidik_(b.endpoint).slice(0, 16));
    if (!daftarHp_().length) pasangPemicu_([]);
    return { ok: 1 };
  });
}

function tes_(b) {
  var id = 'HP_' + sidik_(b.endpoint).slice(0, 16), hp = daftarHp_().filter(function (h) { return h.id === id; });
  if (!hp.length) return { ok: 0, kode: 'langganan' };
  var r = panggil_([], 2, hp, 1);
  return { ok: r.ok && r.catat[0].sampai ? 1 : 0, kode: 'kirim', pesan: (r.galat || []).join(', ') || r.pesan || '' };
}

function daftarHp_() {
  var x = P.getProperties(), o = [];
  for (var k in x) if (k.indexOf('HP_') === 0) { var h = JSON.parse(x[k]); h.id = k; o.push(h); }
  return o;
}

/** Simpan daftar alarm [[waktu, hari catatan], ...] lalu pasang tiga yang terdekat. */
function setelAlarm_(r, paksa) {
  var terakhir = Number(P.getProperty('TERAKHIR') || 0);
  r = r.filter(function (x) { return x[0] > terakhir; }); // yang udah dikirim ga dipasang lagi
  tulis_('ALARM', r);
  pasangPemicu_(daftarHp_().length ? r : [], paksa);
}

function pasangPemicu_(r, paksa) {
  var kini = Date.now(), mau = r.slice(0, 3).map(function (x) { return x[0]; }), lama = baca_('PEMICU', {}), baru = {}, ada = {};
  var pas = Object.keys(lama).map(function (k) { return lama[k]; }).sort().join() === mau.slice().sort().join();
  if (pas && !paksa && !(mau[0] < kini - 90000)) return; // udah kepasang, dan ga ada yang kelewat
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() !== 'bangun') return;
    var id = t.getUniqueId(), w = lama[id];
    if (w && w > kini + 30000 && mau.indexOf(w) >= 0 && !ada[w]) { ada[w] = 1; baru[id] = w; } else ScriptApp.deleteTrigger(t);
  });
  mau.forEach(function (w) {
    if (ada[w]) return;
    // dipasang 30 detik lebih awal, sisanya ditunggu di bangun() biar kirimnya pas
    var t = ScriptApp.newTrigger('bangun').timeBased().at(new Date(Math.max(w - 30000, kini + 5000))).create();
    baru[t.getUniqueId()] = w;
  });
  tulis_('PEMICU', baru);
}

/** Dijalankan pemicu. Alarm berikutnya dipasang duluan, jadi kalau kirimnya gagal pun rantainya ga putus. */
function bangun() {
  var tempo = [];
  gembok_(function () {
    var batas = Date.now() + 45000, r = baca_('ALARM', []);
    tempo = r.filter(function (x) { return x[0] <= batas; });
    if (!tempo.length) return;
    P.setProperty('TERAKHIR', String(terakhir_(tempo)));
    setelAlarm_(r);
  });
  if (!tempo.length) return;
  var hp = daftarHp_(); if (!hp.length) return;
  var tunggu = terakhir_(tempo) - Date.now();
  if (tunggu > 0) Utilities.sleep(tunggu);
  selesai_(panggil_(tempo.map(function (x) { return x[0]; }), Math.max.apply(null, tempo.map(function (x) { return x[1] || 2; })), hp));
}
function terakhir_(r) { return Math.max.apply(null, r.map(function (x) { return x[0]; })); }

/** Penjaga harian: perpanjang daftar alarm walau aplikasinya ga dibuka berhari-hari. */
function jaga() {
  var hp = daftarHp_(); if (!hp.length) return;
  selesai_(panggil_([], 2, hp), 1);
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Notifikasi');
  if (sh && sh.getLastRow() > 600) sh.deleteRows(2, sh.getLastRow() - 400);
}

function panggil_(waktu, nHari, hp, tes) {
  var tz = 'Asia/Jakarta', batas = Utilities.formatDate(new Date(Date.now() - nHari * 1440 * MENIT), tz, 'yyyy-MM-dd'), atur = '{}', hari = [];
  var sh = lembar_('_data'), n = sh.getLastRow() - 1;
  if (n > 0) sh.getRange(2, 1, n, 2).getValues().forEach(function (r) {
    if (r[0] === 'atur') atur = String(r[1]);
    else if (String(r[0]).slice(5) >= batas) hari.push([String(r[0]).slice(5), String(r[1])]);
  });
  var opsi = { method: 'post', contentType: 'application/json', headers: { 'x-kunci': P.getProperty('KUNCI') }, muteHttpExceptions: true,
    payload: JSON.stringify({ waktu: waktu, kini: Date.now(), atur: atur, hari: hari, hp: hp, vapid: baca_('VAPID', {}), tes: tes ? 1 : 0 }) };
  for (var i = 0; ; i++) {
    try {
      var r = UrlFetchApp.fetch(P.getProperty('SITUS') + '/api/alarm', opsi), j = JSON.parse(r.getContentText());
      if (j.ok || i) return j;
    } catch (x) { if (i) { console.error('Vercel ga bisa dihubungi: ' + x); return { ok: 0, pesan: String(x) }; } }
    Utilities.sleep(4000);
  }
}

function selesai_(r, paksa) {
  if (!r.ok) { console.error('Gagal kirim: ' + (r.pesan || r.kode)); return; }
  gembok_(function () {
    (r.buang || []).forEach(function (id) { P.deleteProperty(id); });
    if (r.rencana) setelAlarm_(r.rencana, paksa);
    if (r.catat && r.catat.length) {
      var sh = lembar_('Notifikasi'), kini = Date.now(), awal = sh.getLastRow() + 1, jam = function (t) { return Utilities.formatDate(new Date(t), 'Asia/Jakarta', 'yyyy-MM-dd HH:mm:ss'); };
      cukup_(sh, awal + r.catat.length);
      sh.getRange(awal, 1, r.catat.length, 6).setValues(r.catat.map(function (c) { return [jam(kini), jam(c.t), Math.round((kini - c.t) / 1000), aman_(c.judul), aman_(c.isi), c.sampai + ' HP']; }));
    }
  });
  if (r.galat && r.galat.length) console.warn(r.galat.join(' | '));
}

/* ---------- menu di Sheet ---------- */

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Try to be better').addItem('Pasang ulang alarm', 'pasangUlang').addItem('Reset PIN', 'resetPin').addToUi();
}

function pasangUlang() {
  jaga();
  var a = baca_('ALARM', []), hp = daftarHp_().length;
  SpreadsheetApp.getUi().alert(!hp ? 'Belum ada HP yang nyalain notifikasi.' : a.length ? 'Beres. Alarm berikutnya ' + Utilities.formatDate(new Date(a[0][0]), 'Asia/Jakarta', 'dd MMM HH:mm') + ' WIB.' : 'Ga ada alarm yang dipasang. Cek sakelarnya di tab Pengingat.');
}

function resetPin() {
  ['PIN', 'GARAM', 'SESI', 'GAGAL'].forEach(function (k) { P.deleteProperty(k); });
  SpreadsheetApp.getUi().alert('PIN-nya udah dihapus. Buka aplikasinya, nanti diminta bikin PIN baru. Catatannya aman.');
}

/* ---------- alat kecil ---------- */

function baca_(k, d) { var x = P.getProperty(k); return x ? JSON.parse(x) : d; }
function tulis_(k, v) { P.setProperty(k, JSON.stringify(v)); }
function acak_() { return Utilities.getUuid().replace(/-/g, ''); }
function hex_(b) { return b.map(function (x) { return ('0' + (x & 255).toString(16)).slice(-2); }).join(''); }
function sidik_(s) { return hex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(s))); }
function sandi_(pin, garam) { return hex_(Utilities.computeHmacSha256Signature(String(pin), garam)); }
function gembok_(f) {
  var l = LockService.getScriptLock(); l.waitLock(20000);
  try { return f(); } finally { SpreadsheetApp.flush(); l.releaseLock(); }
}
