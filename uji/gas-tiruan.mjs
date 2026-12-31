// Tiruan Google Apps Script + Sheets buat ngetes Kode.gs. Sengaja galak: batas ukuran, tanggal otomatis, rumus, 20 pemicu.
import http from 'node:http'; import fs from 'node:fs'; import vm from 'node:vm'; import { createHash, createHmac, randomUUID } from 'node:crypto'; import { execFileSync } from 'node:child_process';
const PORT = +process.env.GAS_PORT || 8941, KODE = new URL('../apps-script/Kode.gs', import.meta.url);
const TZ = 7 * 36e5; let geserJam = 0, tidurAsli = false; const kini = () => Date.now() + geserJam;
class Jam extends Date { constructor(...a) { a.length ? super(...a) : super(kini()); } static now() { return kini(); } }
const p2 = n => String(n).padStart(2, '0'), BL = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const fmt = (d, tz, f) => { const x = new Date(d.getTime() + TZ); return f.replace(/yyyy|MMM|MM|dd|HH|mm|ss/g, m => ({ yyyy: x.getUTCFullYear(), MMM: BL[x.getUTCMonth()], MM: p2(x.getUTCMonth() + 1), dd: p2(x.getUTCDate()), HH: p2(x.getUTCHours()), mm: p2(x.getUTCMinutes()), ss: p2(x.getUTCSeconds()) })[m]); };
const pelanggaran = []; let hitungan = {};
const galat = m => { throw new Error(m); };
class Lembar {
  constructor(n) { this.n = n; this.maks = 1000; this.kolom = 26; this.d = []; this.f = []; this.fk = {}; this.beku = 0; this.sembunyi = false; this.catatan = ''; }
  getName() { return this.n; } getMaxRows() { return this.maks; } setFrozenRows(n) { this.beku = n; return this; } hideSheet() { if (buku.filter(s => !s.sembunyi).length < 2) galat("You can't hide all the sheets in a document."); this.sembunyi = true; return this; }
  getLastRow() { for (let i = this.d.length - 1; i >= 0; i--) if (this.d[i]?.some(v => v !== '' && v != null)) return i + 1; return 0; }
  getRange(a, c, nr = 1, nc = 1) { if (typeof a === 'string') { const [x, y] = a.split(':').map(q => q.charCodeAt(0) - 64); return new Rentang(this, 1, x, this.maks, y - x + 1); } if (!(a >= 1 && c >= 1 && nr >= 1 && nc >= 1)) galat('The number of rows in the range must be at least 1.'); if (a + nr - 1 > this.maks || c + nc - 1 > this.kolom) galat('The coordinates of the range are outside the dimensions of the sheet.'); return new Rentang(this, a, c, nr, nc); }
  insertRowsBefore(r, n) { if (r > this.maks) galat('Those rows are out of bounds.'); while (this.d.length < r - 1) { this.d.push([]); this.f.push([]); } this.d.splice(r - 1, 0, ...Array.from({ length: n }, () => [])); this.f.splice(r - 1, 0, ...Array.from({ length: n }, () => [...(this.f[r - 2] || [])])); this.maks += n; return this; }
  insertRowsAfter(r, n) { if (r > this.maks) galat('Those rows are out of bounds.'); this.maks += n; return this; }
  deleteRow(r) { return this.deleteRows(r, 1); }
  deleteRows(r, n) { if (n < 1 || r + n - 1 > this.maks) galat('Those rows are out of bounds.'); if (this.maks - n <= this.beku) galat('Sorry, it is not possible to delete all non-frozen rows.'); this.d.splice(r - 1, n); this.f.splice(r - 1, n); this.maks -= n; return this; }
}
class Rentang {
  constructor(s, r, c, nr, nc) { Object.assign(this, { s, r, c, nr, nc }); }
  getValues() { hitungan.baca = (hitungan.baca || 0) + 1; return Array.from({ length: this.nr }, (_, i) => Array.from({ length: this.nc }, (_, j) => { const v = this.s.d[this.r - 1 + i]?.[this.c - 1 + j]; return v == null ? '' : v; })); }
  getValue() { return this.getValues()[0][0]; }
  setValues(v) {
    hitungan.tulis = (hitungan.tulis || 0) + 1;
    if (v.length !== this.nr) galat(`The number of rows in the data does not match the number of rows in the range. The data has ${v.length} but the range has ${this.nr}.`);
    v.forEach((b, i) => { if (b.length !== this.nc) galat(`The number of columns in the data does not match the number of columns in the range. The data has ${b.length} but the range has ${this.nc}.`);
      const R = this.r - 1 + i; while (this.s.d.length <= R) { this.s.d.push([]); this.s.f.push([]); }
      b.forEach((x, j) => { const C = this.c - 1 + j, f = this.s.f[R]?.[C] || this.s.fk[C]; let y = x;
        if (typeof x === 'string') { if (x.length > 50000) galat('Your input contains more than the maximum of 50000 characters in a single cell.'); if (f === '@') y = x; else if (x[0] === "'") y = x.slice(1); else if (/^[=+]/.test(x)) { pelanggaran.push('rumus: ' + x); y = '#RUMUS'; } else if (/^\d{4}-\d\d-\d\d$/.test(x)) y = new Jam(Date.parse(x + 'T00:00:00Z') - TZ); else if (/^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/.test(x)) y = new Jam(Date.parse(x.replace(' ', 'T') + 'Z') - TZ); else if (x !== '' && !isNaN(x)) y = Number(x); }
        this.s.d[R][C] = y; }); }); return this;
  }
  setNumberFormat(f) { if (this.nr === this.s.maks) for (let j = 0; j < this.nc; j++) this.s.fk[this.c - 1 + j] = f; else for (let i = 0; i < this.nr; i++) { const R = this.r - 1 + i; while (this.s.f.length <= R) { this.s.f.push([]); this.s.d.push([]); } for (let j = 0; j < this.nc; j++) this.s.f[R][this.c - 1 + j] = f; } return this; }
  clearContent() { for (let i = 0; i < this.nr; i++) for (let j = 0; j < this.nc; j++) if (this.s.d[this.r - 1 + i]) this.s.d[this.r - 1 + i][this.c - 1 + j] = ''; return this; }
  setFontWeight() { return this; } setBackground() { return this; } setFontColor() { return this; } setNote(x) { this.s.catatan = x; return this; }
}
let buku = [new Lembar('Sheet1')], prop = {}, pemicu = [], kunciAktif = 0, mati = 0;
const SS = { getSheetByName: n => buku.find(s => s.n === n) || null, insertSheet(n, i) { if (SS.getSheetByName(n)) galat('A sheet with the name already exists.'); const s = new Lembar(n); buku.splice(i ?? buku.length, 0, s); return s; }, getSheets: () => [...buku], deleteSheet(s) { buku = buku.filter(x => x !== s); }, getUrl: () => 'https://docs.google.com/spreadsheets/d/TIRUAN/edit', getSpreadsheetTimeZone: () => 'Asia/Jakarta' };
const byte = b => [...b].map(x => x > 127 ? x - 256 : x);
const str = v => typeof v === 'string' ? v : galat('Properties cuma nerima teks, dapat ' + typeof v);
const props = { getProperty: k => prop[k] ?? null, setProperty(k, v) { if (String(v).length > 9216) galat('Argument too large: value'); prop[k] = str(v); }, setProperties(o) { for (const k in o) props.setProperty(k, o[k]); }, deleteProperty: k => { delete prop[k]; }, getProperties: () => ({ ...prop }) };
const ctx = vm.createContext({
  console: { log: console.log, warn: (...a) => catatLog.push(a.join(' ')), error: (...a) => catatLog.push('ERR ' + a.join(' ')) }, Date: Jam,
  PropertiesService: { getScriptProperties: () => props }, SpreadsheetApp: { getActiveSpreadsheet: () => SS, flush() { }, getUi: () => ({ alert: t => catatLog.push('ALERT ' + t), createMenu: () => { const m = { addItem: () => m, addToUi() { } }; return m; } }) },
  LockService: { getScriptLock: () => ({ waitLock() { if (kunciAktif) galat('Lock timeout: another process was holding the lock for too long.'); kunciAktif++; }, releaseLock() { kunciAktif--; } }) },
  ContentService: { MimeType: { JSON: 'json' }, createTextOutput: s => ({ s, setMimeType() { return this; } }) },
  Utilities: { DigestAlgorithm: { SHA_256: 'sha256' }, computeDigest: (a, v) => byte(createHash(a).update(v, 'utf8').digest()), computeHmacSha256Signature: (v, k) => byte(createHmac('sha256', k).update(v, 'utf8').digest()), getUuid: randomUUID, formatDate: fmt, sleep: ms => { hitungan.tidur = (hitungan.tidur || 0) + ms; if (kunciAktif) pelanggaran.push('tidur sambil megang kunci'); geserJam += ms; } },
  ScriptApp: { getProjectTriggers: () => { hitungan.daftarPemicu = (hitungan.daftarPemicu || 0) + 1; return [...pemicu]; }, deleteTrigger: t => { pemicu = pemicu.filter(x => x !== t); }, newTrigger: h => { const t = { id: randomUUID(), h, getUniqueId: () => t.id, getHandlerFunction: () => h }; const b = { timeBased: () => b, at: d => { t.at = d.getTime(); return b; }, everyDays: () => { t.harian = 1; return b; }, atHour: x => { t.jam = x; return b; }, create: () => { if (pemicu.length >= 20) galat('This script has too many triggers. Triggers must be deleted from the script before more can be added.'); if (t.at && t.at < kini() - 1000) pelanggaran.push('pemicu di masa lalu'); pemicu.push(t); return t; } }; return b; } },
  UrlFetchApp: { fetch(u, o) { hitungan.fetch = (hitungan.fetch || 0) + 1; if (mati > 0) { mati--; galat('Address unavailable: ' + u); } const h = Object.entries(o.headers || {}).flatMap(([k, v]) => ['-H', `${k}: ${v}`]); const t = execFileSync('curl', ['-s', '-w', '\n%{http_code}', '--noproxy', 'localhost', '-X', o.method.toUpperCase(), '-H', 'Content-Type: ' + o.contentType, ...h, '--data-binary', '@-', u], { input: o.payload, encoding: 'utf8', maxBuffer: 1e8 }); const i = t.lastIndexOf('\n'); return { getContentText: () => t.slice(0, i), getResponseCode: () => +t.slice(i + 1) }; } }
});
const catatLog = []; vm.runInContext(fs.readFileSync(KODE, 'utf8'), ctx);
const jalan = (f, ...a) => { try { return ctx[f](...a); } catch (e) { catatLog.push('GAGAL ' + f + ': ' + e.message); kunciAktif = 0; } };
// Maju ke waktu tertentu sambil nembak pemicu, dengan telat acak seperti aslinya
let benih = 11; const acak = () => (benih = (benih * 16807) % 2147483647) / 2147483647;
const maju = (sampai, telatMaks = 0) => { for (;;) { let t = null, w = Infinity; for (const x of pemicu) { let y = x.at ?? null; if (x.harian) { const d = new Date(kini() + TZ); let z = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), x.jam, 17) - TZ; if (z <= (x.akhir || 0) || z < kini()) z += 864e5; y = z; } if (x.kena || y == null) continue; if (y < w) { w = y; t = x; } } if (!t || w > sampai) break; const m = Math.max(w + acak() * telatMaks, kini()); geserJam += m - kini(); if (t.harian) t.akhir = w; else t.kena = 1; jalan(t.h); } geserJam += Math.max(0, sampai - kini()); };
http.createServer((q, r) => { let b = ''; q.on('data', x => b += x); q.on('end', () => {
  const u = new URL(q.url, 'http://x'), json = o => { r.writeHead(200, { 'Content-Type': 'application/json' }); r.end(JSON.stringify(o)); };
  if (u.pathname === '/exec') { if (global.rusak === 'masuk') { r.writeHead(200, { 'Content-Type': 'text/html' }); return r.end('<html><title>Sign in - Google Accounts</title>'); } const o = q.method === 'POST' ? jalan('doPost', { postData: { contents: b } }) : jalan('doGet', {}); const id = randomUUID(); (global.gema ||= {})[id] = o.s; r.writeHead(302, { Location: `http://localhost:${PORT}/echo?id=${id}` }); return r.end(); }
  if (u.pathname === '/echo') { r.writeHead(200, { 'Content-Type': 'application/json' }); return r.end(global.gema[u.searchParams.get('id')]); }
  if (u.pathname === '/__jam') { geserJam = Number(u.searchParams.get('t')) - Date.now(); return json({ kini: kini() }); }
  if (u.pathname === '/__maju') { maju(Number(u.searchParams.get('t')), Number(u.searchParams.get('telat') || 0)); return json({ kini: kini(), pemicu: pemicu.length }); }
  if (u.pathname === '/__isi') return json({ buku: Object.fromEntries(buku.map(s => [s.n, { maks: s.maks, sembunyi: s.sembunyi, catatan: s.catatan, baris: s.d.slice(0, s.getLastRow()).map(x => Array.from(x, v => v instanceof Date ? fmt(v, '', 'yyyy-MM-dd') : v ?? '')) }])), prop: Object.fromEntries(Object.entries(prop).map(([k, v]) => [k, /PIN|GARAM/.test(k) ? '(ada)' : v])), pemicu: pemicu.map(t => ({ h: t.h, at: t.at, kena: t.kena })), log: catatLog, pelanggaran, hitungan });
  if (u.pathname === '/__jalan') { jalan(u.searchParams.get('f')); return json({ ok: 1 }); }
  if (u.pathname === '/__mati') { mati = Number(u.searchParams.get('n')); return json({ mati }); }
  if (u.pathname === '/__rusak') { global.rusak = u.searchParams.get('x'); return json({}); }
  if (u.pathname === '/__ulang') { buku = [new Lembar('Sheet1')]; prop = {}; pemicu = []; catatLog.length = 0; pelanggaran.length = 0; hitungan = {}; geserJam = 0; global.rusak = ''; mati = 0; return json({}); }
  if (u.pathname === '/__acakbaris') { const s = SS.getSheetByName(u.searchParams.get('s')), n = s.getLastRow(); s.d.splice(1, n - 1, ...s.d.slice(1, n).sort((x, y) => String(x[2]).localeCompare(String(y[2])))); return json({}); }
  r.writeHead(404); r.end();
}); }).listen(PORT, () => console.log('gas tiruan', PORT));
