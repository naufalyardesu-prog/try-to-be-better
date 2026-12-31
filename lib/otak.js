// Otak notifikasi: nentuin apa yang dikirim dan kapan.
// Aturannya satu: yang udah dicatat ga diingetin lagi. Makin rajin nyatet, makin sepi HP-nya.
import { inti } from './inti.js';

const JAM_QURAN = { subuh: j => j.subuh + 45, maghrib: j => j.maghrib + 25, isya: j => j.isya + 35 };

// Semua acara dalam satu hari. t = kapan dikirim, habis = lewat dari ini ga usah dikirim,
// n = berapa hari catatan yang dibutuhkan, isi() = pesannya, atau null kalau ga perlu.
const acaraHari = (I, S, k) => {
  const { jadwal, saat, jam, lama, info, puasa, hijri, geser, hariKe, hidup, WAJIB, PETA, JEDA } = I;
  const j = jadwal(k), h = S.hari[k] || { a: {}, p: [], u: 0 }, a = h.a || {}, on = S.set.push, w = hariKe(k), jumat = w === 5, ramadan = hijri(k).b === 9;
  const ada = id => !S.set.off.includes(id), belum = id => ada(id) && !a[id], L = [];
  const tambah = (t, habis, isi, n = 2) => L.push({ t: saat(k, t), habis: saat(k, habis), isi, n });
  const sisa = (m, kini) => lama((saat(k, m) - kini) / 6e4);
  const runtun = () => I.rekap(S.hari, k), RIWAYAT = 102; // runtutan butuh catatan sampai seratus hari ke belakang
  const habis = { subuh: j.terbit, dzuhur: j.ashar, ashar: j.maghrib, maghrib: j.isya, isya: 1440 };

  // Pas masuk waktu
  const kata = {
    subuh: () => belum('qbl_subuh') ? 'Udah masuk. Qabliyah dua rakaat dulu, lebih baik dari dunia dan isinya.' : 'Udah masuk. Shalat dulu, kasurnya ga ke mana-mana.',
    dzuhur: () => belum('qbl_dzuhur') ? 'Udah masuk. Qabliyah empat rakaat, baru yang wajib.' : 'Udah masuk. Shalat dulu, baru makan siang.',
    ashar: () => 'Udah masuk. Shalat dulu, baru rebahan.',
    maghrib: () => `${ramadan || a.puasa ? 'Waktunya buka, habis itu langsung shalat.' : 'Udah masuk.'} Waktunya cuma ${j.isya - j.maghrib} menit${belum('bdy_maghrib') ? ", ba'diyahnya dua rakaat" : ''}.`,
    isya: () => ramadan && belum('tarawih') ? 'Udah masuk. Lanjut tarawih.' : belum('witir') ? 'Udah masuk. Kalau ga yakin bangun malam, witir sekalian.' : 'Udah masuk. Kerjain sebelum buka HP lagi.'
  };
  for (const id of WAJIB) {
    if (!S.set.ing[id]) continue;
    const nama = info(id, k).n, url = '/?catat=' + id;
    // Jumatan diingetin sejam sebelumnya, biar HP ga bunyi pas khutbah
    if (jumat && id === 'dzuhur') tambah(j.dzuhur - JEDA.jumat, j.dzuhur - 10, kini => a.dzuhur ? null : { judul: `Jumat ${jam(j.dzuhur)}`, isi: `${sisa(j.dzuhur, kini)} lagi. Mandi, pakai wangi, dateng sebelum khatib naik. HP-nya disenyapin.`, url, tag: 'shalat', cepat: 1 });
    else tambah(j[id], Math.min(habis[id], j[id] + 60), () => a[id] ? null : { judul: `${nama} ${jam(j[id])}`, isi: kata[id](), url, tag: 'shalat', cepat: 1 });
    // Susulan, cuma kalau belum dicatat. Isya ikut rekap malam.
    const jeda = JEDA.susul[id], lanjut = { subuh: 'matahari terbit', dzuhur: 'Ashar', ashar: 'Maghrib', maghrib: 'Isya' }[id];
    if (on.susul && jeda) tambah(habis[id] - jeda, habis[id], kini => a[id] || h.u ? null : { judul: `${nama} belum dicatat`, isi: `${sisa(habis[id], kini)} lagi ${lanjut}. Udah shalat? Tandain. Belum? Sekarang.${runtun().runtun >= 2 ? ` Istiqomah ${runtun().runtun} hari, sayang kalau putus.` : ''}`, url, tag: 'shalat', cepat: 1 }, RIWAYAT);
  }

  const besok = geser(k, 1), q = puasa(k), qb = puasa(besok);
  if (on.tahajud && ada('tahajud')) tambah(j.subuh - JEDA.tahajud, j.subuh, () => a.tahajud || h.u ? null : { judul: 'Sepertiga malam terakhir', isi: `Subuh ${jam(j.subuh)}. Dua rakaat udah cukup buat mulai.${q.st === 'wajib' || q.st === 'anjur' && ada('puasa') ? ` Sekalian sahur, imsak ${jam(j.imsak)}.` : ''}`, url: '/?buka=tahajud', tag: 'malam', cepat: 1 });
  if (on.dzikir && ada('dz_pagi')) tambah(j.subuh + JEDA.pagi, j.dhuha + 120, () => a.dz_pagi ? null : { judul: 'Dzikir pagi', isi: 'Sepuluh menit, sebelum buka yang lain.', url: '/?buka=dz_pagi', tag: 'dzikir' });
  if (on.dhuha && ada('dhuha')) tambah(Math.max(j.dhuha + 15, JEDA.dhuha), j.dzuhur - 15, () => a.dhuha ? null : { judul: 'Dhuha', isi: 'Dua rakaat aja. Itu udah nyukupin sedekah semua persendian.', url: '/?buka=dhuha', tag: 'dhuha' });
  const kahfi = jumat && on.quran && ada('kahfi'), petang = on.dzikir && ada('dz_petang');
  if (kahfi || petang) tambah(j.ashar + JEDA.petang, j.maghrib, kini => {
    const kh = kahfi && !a.kahfi, pt = petang && !a.dz_petang;
    if (kh) return { judul: 'Al-Kahfi belum dibaca', isi: `Batasnya Maghrib, ${sisa(j.maghrib, kini)} lagi.${pt ? ' Dzikir petang juga belum.' : ''}`, url: '/?buka=kahfi', tag: 'dzikir' };
    return pt ? { judul: 'Dzikir petang', isi: 'Belum dicatat. Sayyidul istighfar jangan kelewat.', url: '/?buka=dz_petang', tag: 'dzikir' } : null;
  });
  if (on.quran && ada('tilawah')) { const m = (JAM_QURAN[S.set.qjam] || JAM_QURAN.maghrib)(j); tambah(m, Math.max(m + 60, 1410), () => a.tilawah ? null : { judul: "Al-Qur'an belum kebuka hari ini", isi: S.set.qjam === 'maghrib' ? `Satu halaman dulu. Isya masih ${j.isya - m} menit lagi.` : 'Satu halaman dulu. Dua menit juga kelar.', url: '/?buka=tilawah', tag: 'quran' }); }
  if (on.puasa && ada('puasa')) tambah(JEDA.puasa, 1410, () => {
    if (h.u) return null;
    if (qb.st === 'wajib' && !ramadan) return { judul: 'Besok 1 Ramadan', isi: `Ini perkiraan kalender, cek hasil sidang isbat. Imsak ${jam(jadwal(besok).imsak)}.`, url: '/?tab=pengingat', tag: 'puasa' };
    return qb.st === 'anjur' ? { judul: `Besok ${qb.n.startsWith('Puasa') ? qb.n : 'puasa ' + qb.n.toLowerCase()}`, isi: `Imsak ${jam(jadwal(besok).imsak)}. Siapin sahurnya dari sekarang.`, url: '/?tab=pengingat', tag: 'puasa' } : null;
  });
  if (on.rekap) tambah(JEDA.rekap, 1440, kini => {
    if (h.u) return null;
    const m = I.kini(kini).k === k ? I.kini(kini).m : 1440, kosong = WAJIB.filter(i => j[i] <= m && !a[i]), prod = hidup(h.p).length, r = runtun(), p = I.pangkat(r), next = I.PANGKAT[p];
    if (kosong.length) return { judul: kosong.length === 1 ? `${info(kosong[0], k).n} belum dicatat` : `${kosong.length} shalat belum dicatat`, isi: `${kosong.length > 1 ? kosong.map(i => info(i, k).n).join(', ') + '. ' : ''}Udah? Tandain. Kelewat? Qadha sekarang.${r.runtun >= 2 ? ` Istiqomah ${r.runtun} hari jadi taruhannya.` : prod ? '' : ' Amalan produktif juga masih kosong.'}`, url: kosong.length === 1 ? '/?catat=' + kosong[0] : '/?tab=amalan', tag: 'rekap', cepat: 1 };
    if (next && r.runtun === next.h - 1 && r.terpanjang < next.h && r.total + 100 >= next.x) return { judul: `Sehari lagi ${next.n}`, isi: `Istiqomah ${r.runtun} hari. Besok lengkap lagi, pangkat ${next.g} kebuka.`, url: '/?buka=exp', tag: 'rekap' };
    return prod ? null : { judul: 'Hari ini ngerjain apa?', isi: 'Lima waktu udah lengkap. Catat satu amalan produktif sebelum tidur.', url: '/?buka=produktif', tag: 'rekap' };
  }, RIWAYAT);

  // Rapor: pekan lalu tiap Senin pagi, bulan lalu tiap tanggal 1
  const rapor = (ks, judul, url) => {
    const r = I.rekap(S.hari, ks[ks.length - 1]), jln = ks.filter(x => x >= r.awal && Object.keys(r.hr).length); if (!jln.some(x => r.hr[x]?.tot)) return null;
    const t = I.jml(jln, r), kos = WAJIB.map(i => [i, jln.filter(x => !S.hari[x]?.a[i] && !S.hari[x]?.u).length]).sort((x, y) => y[1] - x[1])[0];
    return { judul, isi: `${t.f}/${jln.length * 5} shalat, ${t.j} jamaah, ${I.ribu(t.tot)} EXP. ${kos[1] ? `Paling bolong ${PETA[kos[0]].n}, ${kos[1]} kali.` : 'Lima waktu ga ada yang bolong.'}`, url, tag: 'rapor' };
  };
  if (on.rapor && w === 1) tambah(390, 720, () => rapor(Array.from({ length: 7 }, (_, i) => geser(k, i - 7)), 'Rapor pekan lalu', '/?tab=performa&mode=minggu&off=-1'), 40);
  if (on.rapor && k.endsWith('-01')) tambah(395, 720, () => {
    const a1 = geser(k, -1).slice(0, 8) + '01', n = I.selisih(a1, k);
    return rapor(Array.from({ length: n }, (_, i) => geser(a1, i)), `Rapor ${I.BULAN[+a1.slice(5, 7) - 1]}`, '/?tab=performa&mode=bulan&off=-1');
  }, 65);
  return L;
};

const siap = d => { const S = { set: {}, hari: d.hari || {} }, I = inti(S); S.set = I.lengkapi(d.set); I.susunPeta(); return [I, S]; };

// Daftar alarm tiga hari ke depan: [[waktu, hari catatan yang dibutuhkan], ...]
export const susunRencana = (set, kini) => {
  const [I, S] = siap({ set }), k = I.kini(kini).k, peta = new Map();
  for (let i = -1; i < 4; i++) for (const x of acaraHari(I, S, I.geser(k, i))) if (x.t > kini - 12e4) peta.set(x.t, Math.max(x.n, peta.get(x.t) || 0));
  return [...peta].sort((a, b) => a[0] - b[0]).slice(0, 60);
};

// Pesan yang jatuh tempo di waktu-waktu tertentu
export const pesanUntuk = (d, waktu, kini) => {
  const [I, S] = siap(d), k = I.kini(kini).k, L = [];
  for (let i = -1; i < 2; i++) for (const x of acaraHari(I, S, I.geser(k, i))) {
    if (!waktu.includes(x.t) || kini > x.habis) continue;
    const p = x.isi(kini); if (p) L.push({ ...p, t: x.t, umur: Math.round(Math.max(60, Math.min((x.habis - kini) / 1e3, 14400))) });
  }
  return L;
};

export const pesanTes = (d, kini) => {
  const [I, S] = siap(d), n = I.kini(kini), i = I.WAJIB.find(x => I.jadwal(n.k)[x] > n.m), k = i ? n.k : I.geser(n.k, 1), id = i || 'subuh';
  return { judul: 'Notifikasinya nyala', isi: `Berikutnya ${I.info(id, k).n} ${I.jam(I.jadwal(k)[id])} di ${I.kota()[0]}. Yang udah dicatat ga bakal diingetin lagi.`, url: '/?tab=pengingat', tag: 'tes', t: kini, umur: 600, cepat: 1, S: undefined };
};

// Angka di ikon: shalat hari ini yang udah masuk tapi belum dicatat
export const lencana = (d, kini) => {
  const [I, S] = siap(d), n = I.kini(kini), h = S.hari[n.k];
  return h?.u ? 0 : I.WAJIB.filter(i => I.jadwal(n.k)[i] <= n.m && !h?.a?.[i]).length;
};
