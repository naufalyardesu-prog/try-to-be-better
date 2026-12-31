import { inti } from '../lib/inti.js';
import { susunRencana, pesanUntuk, pesanTes, lencana } from '../lib/otak.js';
let ok = 0, gagal = 0; const cek = (n, a, b = true) => { JSON.stringify(a) === JSON.stringify(b) ? ok++ : (gagal++, console.log('GAGAL', n, '| dapat', JSON.stringify(a), '| harusnya', JSON.stringify(b))); };
const w = s => new Date(s + '+07:00').getTime(), j = t => new Date(t + 7 * 36e5).toISOString().slice(5, 16).replace('T', ' ');
const hari = (k, h, set = {}) => { const d = { set, hari: h }, L = []; for (const [t] of susunRencana(set, w(k + 'T00:00:00')).filter(([t]) => t < w(k + 'T23:59:59'))) for (const p of pesanUntuk(d, [t], t + 1500)) L.push(p); return L; };
const lihat = (t, L) => { console.log('\n== ' + t); L.forEach(p => console.log(j(p.t), '|', p.judul, '|', p.isi, '|', p.url, '|', p.umur + 'd')); };
if (process.argv[2]) {
  lihat('Kamis 31 Des, kosong', hari('2026-12-31', {}));
  lihat('Jumat 1 Jan, kosong (tanggal 1)', hari('2027-01-01', { '2026-12-31': { a: { subuh: 4, dzuhur: 3, ashar: 4, maghrib: 4 }, p: [], u: 0, m: 1 } }));
  lihat('Ahad 3 Jan (besok Senin)', hari('2027-01-03', {}));
  lihat('7 Feb 2027 (besok Ramadan)', hari('2027-02-07', {}).slice(-3)); lihat('10 Feb Ramadan', hari('2027-02-10', {}));
}
const P = { subuh: 4, dzuhur: 4, ashar: 4, maghrib: 4, isya: 4 }, penuh = { a: { ...P, qbl_subuh: 1, dz_pagi: 1, dz_petang: 1, dhuha: 2, tahajud: 2, tilawah: 3 }, p: [{ i: 'a', t: 'x', d: 1 }], u: 0, m: 1 };
cek('hari penuh: sepi total (Rabu)', hari('2027-01-06', { '2027-01-06': penuh }).map(p => p.judul), ['Besok Puasa Kamis']);
cek('hari penuh, besok ga puasa: nol', hari('2027-01-05', { '2027-01-05': penuh }).length, 0);
const kosong = hari('2027-01-05', {}); cek('hari kosong: 15 pesan', kosong.length, 15);
cek('ga ada dua pesan di waktu yang sama', new Set(kosong.map(p => p.t)).size, kosong.length);
cek('Jumat: ga ada bunyi pas khutbah', hari('2027-01-08', {}).filter(p => p.t >= w('2027-01-08T11:55:00') && p.t < w('2027-01-08T13:00:00')).length, 0);
cek('Jumat: pengingat sejam sebelum', hari('2027-01-08', {}).some(p => p.judul === 'Jumat 12.03' && j(p.t).endsWith('11:03')));
cek('udzur: susulan, tahajud, rekap diam', hari('2027-01-05', { '2027-01-05': { a: {}, p: [], u: 1, m: 1 } }).filter(p => /belum dicatat|malam terakhir|ngerjain/.test(p.judul)).length, 0);
cek('jamak: Ashar udah dicatat pas Dzuhur, notif Ashar diam', hari('2027-01-05', { '2027-01-05': { a: { ashar: 3 }, p: [], u: 1, m: 1 } }).some(p => /^Ashar/.test(p.judul)), false);
cek('sakelar Dzuhur mati: Dzuhur diam', hari('2027-01-05', {}, { ing: { dzuhur: 0 } }).some(p => /^Dzuhur/.test(p.judul)), false);
cek('semua sakelar mati: nol', hari('2027-01-05', {}, { ing: { subuh: 0, dzuhur: 0, ashar: 0, maghrib: 0, isya: 0 }, push: { susul: 0, tahajud: 0, dzikir: 0, dhuha: 0, quran: 0, puasa: 0, rekap: 0, rapor: 0 } }).length, 0);
cek('amalan dimatikan di Atur ikut diam', hari('2027-01-05', {}, { off: ['dhuha', 'tahajud', 'dz_pagi', 'dz_petang', 'tilawah', 'puasa'] }).filter(p => ['dhuha', 'malam', 'dzikir', 'quran', 'puasa'].includes(p.tag)).length, 0);
cek('telat: lewat batas ga dikirim', pesanUntuk({ set: {}, hari: {} }, [w('2027-01-05T18:16:00')], w('2027-01-05T19:20:00')).length, 0);
const t18 = susunRencana({}, w('2027-01-05T18:00:00'))[0]; cek('alarm berikutnya Maghrib', j(t18[0]), '01-05 18:16'); cek('telat 5 menit tetap dikirim', pesanUntuk({ set: {}, hari: {} }, [t18[0]], t18[0] + 3e5).length, 1);
cek('WITA geser sejam', j(susunRencana({ kota: 'Makassar' }, w('2027-01-05T00:00:00')).find(([t]) => pesanUntuk({ set: { kota: 'Makassar' }, hari: {} }, [t], t)[0]?.judul.startsWith('Subuh'))[0]).slice(6) < '04:00');
const isi = {}; for (let i = 0; i < 14; i++) { const k = new Date(w('2026-12-21T12:00:00') + i * 864e5).toISOString().slice(0, 10); isi[k] = { a: { ...P, subuh: i % 3 ? 4 : 0 }, p: [], u: 0, m: 1 }; }
const sn = hari('2027-01-04', isi).find(p => p.judul === 'Rapor pekan lalu'); cek('rapor pekan', sn.isi.startsWith('33/35 shalat, 33 jamaah') && sn.isi.endsWith('Paling bolong Subuh, 2 kali.')); 
const b1 = hari('2027-01-01', isi).find(p => p.tag === 'rapor'); cek('rapor bulan', b1?.judul, 'Rapor Desember'); cek('rapor bulan isinya', b1.isi.startsWith('51/55 shalat')); 
cek('rapor kosong ga dikirim', hari('2027-01-04', {}).some(p => p.tag === 'rapor'), false);
cek('lencana 3', lencana({ set: {}, hari: { '2027-01-05': { a: { subuh: 4 }, p: [], u: 0 } } }, w('2027-01-05T18:30:00')), 3); cek('lencana udzur 0', lencana({ set: {}, hari: { '2027-01-05': { a: {}, p: [], u: 1 } } }, w('2027-01-05T18:30:00')), 0);
cek('tes', pesanTes({ set: {}, hari: {} }, w('2026-12-31T13:27:00')).isi, 'Berikutnya Ashar 15.25 di Depok. Yang udah dicatat ga bakal diingetin lagi.');
const R = susunRencana({}, w('2027-01-05T00:00:00')); cek('rencana urut dan cukup 3 hari', R.every((x, i) => !i || x[0] > R[i - 1][0]) && R[R.length - 1][0] > w('2027-01-07T20:00:00')); console.log('alarm 3 hari:', R.length, '| rata-rata', (R.length / 4).toFixed(1), 'sehari');
let maks = 0; for (let i = 0; i < 366; i++) { const k = new Date(w('2027-01-01T12:00:00') + i * 864e5).toISOString().slice(0, 10), L = hari(k, {}); maks = Math.max(maks, L.length); if (new Set(L.map(p => p.t)).size !== L.length) cek('bentrok waktu ' + k, 1, 0); if (L.some(p => /undefined|NaN|null/.test(p.judul + p.isi + p.url))) cek('teks rusak ' + k, L.find(p => /undefined|NaN|null/.test(p.judul + p.isi + p.url)), 0); }
console.log('paling rame dalam setahun:', maks, 'sehari'); // ---- runtutan dan pangkat
{ const runtutan = (k, n, h = P, x = {}) => { const o = {}; for (let i = 1; i <= n; i++) { const d = new Date(k + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() - i); o[d.toISOString().slice(0, 10)] = { a: { ...h, tilawah: 5, dhuha: 2 }, p: [{ i: 'a', t: 'x', d: 1 }], u: 0, m: 1 }; } return { ...o, ...x }; }, tpl = { a: { ...P }, p: [{ i: 'b', t: 'y', d: 1 }], u: 0, m: 1 };
  const s1 = hari('2027-01-20', runtutan('2027-01-20', 6)).find(p => p.judul === 'Ashar belum dicatat'); cek('susulan nyebut runtutan', /Istiqomah 6 hari, sayang kalau putus/.test(s1?.isi || ''));
  const s2 = hari('2027-01-20', runtutan('2027-01-20', 95)).find(p => /shalat belum dicatat/.test(p.judul)); cek('rekap: runtutan panjang kehitung utuh', /Istiqomah 95 hari jadi taruhannya/.test(s2?.isi || ''));
  const s3 = hari('2027-01-20', runtutan('2027-01-20', 5, P, { '2027-01-20': tpl })).filter(p => p.tag === 'rekap'); cek('sehari lagi Gold', s3.map(p => [p.judul, p.isi, p.url]), [['Sehari lagi Gold', 'Istiqomah 6 hari. Besok lengkap lagi, pangkat Ksatria kebuka.', '/?buka=exp']]);
  cek('udah lewat ambangnya: ga dikirim lagi', hari('2027-01-20', runtutan('2027-01-20', 7, P, { '2027-01-20': tpl })).filter(p => p.tag === 'rekap').length, 0);
  const S = { set: {}, hari: runtutan('2027-04-30', 100) }, I = inti(S); S.set = I.lengkapi({}); I.susunPeta(); const r = I.rekap(S.hari, '2027-04-30'); cek('100 hari rajin: Al-Mukhlis', [r.terpanjang, I.pangkat(r), I.kapanPangkat(r).length], [100, 7, 8]);
  const T = { set: {}, hari: runtutan('2027-04-30', 100, { subuh: 1, dzuhur: 1, ashar: 1, maghrib: 1, isya: 1 }) }; for (const k in T.hari) { delete T.hari[k].a.tilawah; delete T.hari[k].a.dhuha; T.hari[k].p = []; } const J = inti(T); T.set = J.lengkapi({}); J.susunPeta(); cek('100 hari qadha terus: mentok, EXP-nya kurang', J.pangkat(J.rekap(T.hari, '2027-04-30')) < 7); }
console.log('lulus', ok, 'gagal', gagal); process.exit(gagal ? 1 : 0);
