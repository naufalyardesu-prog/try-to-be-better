// Pintu satu-satunya dari aplikasi ke Google Sheets. Sesi disimpan di cookie HttpOnly, jadi skrip di halaman ga bisa baca.
import webpush from 'web-push';
import { gas, kunci, situs } from '../lib/gas.js';
import { susunRencana } from '../lib/otak.js';

const KUKI = '__Host-ttbb', SETAHUN = 400 * 86400;
const BOLEH = ['halo', 'pasang', 'masuk', 'ambil', 'simpan', 'langganan', 'berhenti', 'tes', 'keluar', 'pin'];
const kuki = req => (req.headers.cookie || '').split(/;\s*/).map(x => x.split('=')).find(x => x[0] === KUKI)?.[1] || '';
const pasangKuki = (res, v, umur) => res.setHeader('Set-Cookie', `${KUKI}=${v}; Path=/; Max-Age=${umur}; HttpOnly; Secure; SameSite=Strict`);
const teks = (x, n) => String(x ?? '').slice(0, n);

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const jawab = (s, o) => res.status(s).json(o);
  if (req.method !== 'POST') return jawab(405, { ok: 0, kode: 'cara' });
  const asal = req.headers.origin; // cuma halaman ini sendiri yang boleh manggil
  if ((asal && coba(() => new URL(asal).host) !== (req.headers['x-forwarded-host'] || req.headers.host)) || /^(cross-site|same-site)$/.test(req.headers['sec-fetch-site'] || '')) return jawab(403, { ok: 0, kode: 'asal' });
  let b; try { b = typeof req.body === 'string' ? JSON.parse(req.body) : req.body; } catch { b = null; }
  if (!b || !BOLEH.includes(b.aksi)) return jawab(400, { ok: 0, kode: 'aksi' });

  const kirim = { aksi: b.aksi, token: kuki(req), kunci: kunci(), situs: situs(req) };
  try {
    switch (b.aksi) {
      case 'halo': break;
      case 'pasang': { // PIN pertama: sekalian bikin kunci notifikasi
        if (!/^\d{6}$/.test(b.pin)) return jawab(400, { ok: 0, kode: 'pin' });
        const v = webpush.generateVAPIDKeys(); Object.assign(kirim, { pin: b.pin, nama: teks(b.nama, 40), vapid: { u: v.publicKey, r: v.privateKey } }); break;
      }
      case 'masuk': Object.assign(kirim, { pin: teks(b.pin, 12), nama: teks(b.nama, 40) }); break;
      case 'pin': Object.assign(kirim, { lama: teks(b.lama, 12), baru: teks(b.baru, 12) }); break;
      case 'ambil': kirim.sejak = Number(b.sejak) || 0; break;
      case 'simpan':
        kirim.isi = (Array.isArray(b.isi) ? b.isi : []).slice(0, 400).filter(x => /^(atur|hari:\d{4}-\d\d-\d\d)$/.test(x?.k) && typeof x.v === 'string' && x.v.length < 45000).map(x => ({ k: x.k, v: x.v, w: Number(x.w) || 0 }));
        kirim.tabel = (Array.isArray(b.tabel) ? b.tabel : []).slice(0, 1200);
        if (b.set) kirim.rencana = susunRencana(b.set, Date.now());
        break;
      case 'langganan': {
        const s = b.sub, u = coba(() => new URL(s.endpoint));
        if (!u || u.protocol !== 'https:' || !s.keys?.p256dh || !s.keys?.auth) return jawab(400, { ok: 0, kode: 'langganan' });
        kirim.sub = { endpoint: teks(s.endpoint, 1000), keys: { p256dh: teks(s.keys.p256dh, 200), auth: teks(s.keys.auth, 60) } }; kirim.nama = teks(b.nama, 40); kirim.rencana = susunRencana(b.set || {}, Date.now()); break;
      }
      case 'berhenti': case 'tes': kirim.endpoint = teks(b.endpoint, 1000); break;
    }
    const j = await gas(kirim);
    if (j.token) { pasangKuki(res, j.token, SETAHUN); delete j.token; }
    if (b.aksi === 'keluar' || j.kode === 'sesi') pasangKuki(res, '', 0);
    return jawab(j.ok ? 200 : { sesi: 401, pin: 401, kunci: 429, sudah: 409 }[j.kode] || 400, j);
  } catch (e) {
    if (!e.kode) console.error(b.aksi, e?.message);
    // 'halo' tetap dijawab 200 supaya aplikasinya bisa jelasin apa yang kurang
    return jawab(b.aksi === 'halo' ? 200 : 502, { ok: 0, kode: e.kode || 'galat', pesan: e.kode ? e.message : 'Servernya lagi bermasalah.' });
  }
}
const coba = f => { try { return f(); } catch { return null; } };
