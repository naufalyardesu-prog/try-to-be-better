// Penghubung ke Apps Script. Alamatnya cuma ada di Environment Variable Vercel (GAS_URL), ga pernah dikirim ke peramban.
import { createHash, timingSafeEqual } from 'node:crypto';

export const alamat = () => (process.env.GAS_URL || '').trim();
const sah = u => /^https:\/\/script\.google\.com\/(a\/macros\/[^/]+|macros)\/s\/[\w-]{20,}\/exec$/.test(u) || (!process.env.VERCEL && /^http:\/\/localhost:\d+\/exec$/.test(u));

// Kunci bersama Vercel dan Apps Script, diturunkan dari alamat yang sama-sama mereka tahu
export const kunci = () => createHash('sha256').update('try-to-be-better|' + alamat()).digest('hex');
export const cocok = x => { const a = Buffer.from(kunci()), b = Buffer.from(String(x || '')); return a.length === b.length && timingSafeEqual(a, b); };
export const situs = req => { const h = process.env.VERCEL_PROJECT_PRODUCTION_URL || req.headers['x-forwarded-host'] || req.headers.host; return (/^localhost/.test(h) ? 'http://' : 'https://') + h; };

const salah = (kode, pesan) => Object.assign(new Error(pesan), { kode });
export async function gas(isi, ms = 25000) {
  const u = alamat(); if (!u) throw salah('belum', 'GAS_URL belum diisi di Vercel.');
  if (!sah(u)) throw salah('alamat', 'GAS_URL harus alamat yang ujungnya /exec, bukan /dev.');
  let r, t;
  try { r = await fetch(u, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(isi), redirect: 'follow', signal: AbortSignal.timeout(ms) }); t = await r.text(); }
  catch (e) { throw salah('sibuk', e?.name === 'TimeoutError' ? 'Apps Script kelamaan jawab.' : 'Apps Script ga bisa dihubungi.'); }
  try { return JSON.parse(t); } catch { /* bukan JSON: halaman Google */ }
  if (r.status === 404) throw salah('alamat', 'Deployment Apps Script ini ga ketemu. Cek lagi URL-nya.');
  if (r.status === 401 || r.status === 403 || /accounts\.google\.com|ServiceLogin|Sign in|You need access|perlu akses/i.test(r.url + t.slice(0, 6000))) throw salah('akses', 'Apps Script-nya belum dibuka buat "Siapa saja".');
  if (/doPost/.test(t)) throw salah('kode', 'Kode di Apps Script belum yang terbaru, atau belum di-deploy.');
  throw salah('galat', 'Apps Script jawab aneh (' + r.status + ').');
}
