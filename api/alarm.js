// Dipanggil pemicu Apps Script. Fungsi ini yang mikir: cek catatan, susun pesan, kirim ke HP, lalu balikin alarm berikutnya.
import webpush from 'web-push';
import { cocok, situs } from '../lib/gas.js';
import { susunRencana, pesanUntuk, pesanTes, lencana } from '../lib/otak.js';

// Cuma server notifikasi resmi: Apple, Google, Mozilla, Microsoft
const RESMI = /(^|\.)(push\.apple\.com|fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com)$/;
const urai = (x, d) => { try { return typeof x === 'string' ? JSON.parse(x) : x ?? d; } catch { return d; } };

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ ok: 0 });
  if (!cocok(req.headers['x-kunci'])) return res.status(401).json({ ok: 0, kode: 'kunci' });
  try {
    const b = urai(req.body, {}), kini = Number(b.kini) || Date.now(), d = { set: urai(b.atur, {}), hari: Object.fromEntries((b.hari || []).map(([k, v]) => [k, urai(v, { a: {}, p: [], u: 0 })])) };
    const pesan = b.tes ? [pesanTes(d, kini)] : pesanUntuk(d, (b.waktu || []).map(Number), kini), angka = String(lencana(d, kini)), buang = new Set(), galat = [], S = situs(req);
    const catat = [];
    for (const p of pesan) {
      // Format deklaratif: di iOS 18.4 ke atas tetap muncul walau service worker-nya lagi mati
      const isi = JSON.stringify({ web_push: 8030, notification: { title: p.judul, body: p.isi, lang: 'id', dir: 'ltr', tag: p.tag, silent: false, navigate: S + p.url, app_badge: angka } });
      let sampai = 0;
      await Promise.all((b.hp || []).map(async h => {
        try {
          if (!RESMI.test(new URL(h.s.endpoint).hostname)) { buang.add(h.id); return; }
          await webpush.sendNotification(h.s, isi, { vapidDetails: { subject: S.replace(/^http:/, 'https:'), publicKey: b.vapid.u, privateKey: b.vapid.r }, TTL: p.umur, urgency: p.cepat ? 'high' : 'normal', topic: p.tag, timeout: 10000 });
          sampai++;
        } catch (e) { if (e.statusCode === 404 || e.statusCode === 410) buang.add(h.id); else galat.push(`${h.n || 'HP'}: ${e.statusCode || e.message}`); }
      }));
      catat.push({ t: p.t, judul: p.judul, isi: p.isi, sampai });
    }
    return res.status(200).json({ ok: 1, catat, buang: [...buang], galat, rencana: susunRencana(d.set, kini) });
  } catch (e) { console.error('alarm', e?.message); return res.status(500).json({ ok: 0, kode: 'galat', pesan: String(e?.message || e) }); }
}
