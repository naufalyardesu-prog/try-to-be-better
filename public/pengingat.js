'use strict';
/* ---------- notifikasi yang tetap masuk walau aplikasinya ditutup ---------- */
const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const terpasang = () => matchMedia('(display-mode:standalone)').matches || navigator.standalone === true;
const HP = IOS ? 'iPhone' : /Android/.test(navigator.userAgent) ? 'HP' : 'perangkat';
let PASANG = null, sibukPush = '';
addEventListener('beforeinstallprompt', e => { e.preventDefault(); PASANG = e; if (TAB === 'pengingat') pengingat(); });

const statusPush = () => !A.masuk ? 'sambung' : IOS && !terpasang() ? 'pasang' : !('serviceWorker' in navigator && 'PushManager' in self && 'Notification' in self) ? 'gabisa'
  : Notification.permission === 'denied' ? 'ditolak' : Notification.permission === 'granted' && A.push ? 'nyala' : 'mati';
const namaHp = () => (IOS ? (/iPad/.test(navigator.userAgent) || navigator.platform === 'MacIntel' ? 'iPad' : 'iPhone') : /Android/.test(navigator.userAgent) ? 'Android' : /Windows/.test(navigator.userAgent) ? 'Windows' : /Mac/.test(navigator.userAgent) ? 'Mac' : 'Perangkat') + (terpasang() ? '' : ' (peramban)');

const keKunci = s => Uint8Array.from(atob((s + '='.repeat((4 - s.length % 4) % 4)).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const kunciSama = s => { const a = s.options?.applicationServerKey; if (!a) return true; const x = new Uint8Array(a), y = keKunci(A.vapid); return x.length === y.length && x.every((v, i) => v === y[i]); };
const tungguSW = () => Promise.race([navigator.serviceWorker.ready, new Promise((_, no) => setTimeout(() => no(new Error('sw')), 12000))]);
const daftarPush = async () => {
  const reg = await tungguSW(); let s = await reg.pushManager.getSubscription();
  if (s && !kunciSama(s)) { await s.unsubscribe(); s = null; }
  s ||= await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keKunci(A.vapid) });
  if (A.ep !== s.endpoint || !A.push) { await api('langganan', { sub: s.toJSON(), nama: namaHp(), set: S.set }); A.ep = s.endpoint; A.push = 1; ingat(); }
  return s;
};
const pushAksi = async (a, b) => {
  if (sibukPush) return; sibukPush = a; const t0 = b?.textContent; if (b) { b.disabled = true; b.textContent = a === 'mati' ? 'Matiin...' : a === 'tes' ? 'Ngirim...' : 'Nyalain...'; }
  try {
    if (a === 'nyala') {
      if (await Notification.requestPermission() !== 'granted') kabar('Izinnya belum dikasih.');
      else { if (!A.vapid) await tarik(); await daftarPush(); await api('tes', { endpoint: A.ep }); kabar('Nyala. Notif tesnya nyusul sebentar lagi.'); lencanaApp(); }
    } else if (a === 'tes') { await api('tes', { endpoint: A.ep }); kabar('Terkirim. Harusnya muncul sebentar lagi.'); }
    else if (a === 'mati') { const s = await (await tungguSW()).pushManager.getSubscription(); await api('berhenti', { endpoint: A.ep }); await s?.unsubscribe().catch(() => {}); A.push = 0; A.ep = ''; ingat(); kabar(`Notifikasi di ${HP} ini dimatiin.`); }
  } catch (e) {
    if (e.kode === 'langganan') { A.push = 0; A.ep = ''; ingat(); }
    kabar(e.kode === 'sesi' ? 'Sesinya habis. Masukin PIN dulu.' : e.kode === 'langganan' ? 'Langganannya udah mati. Nyalain lagi, ya.' : e.kode === 'kirim' ? 'Server notifikasi nolak. Matiin, terus nyalain lagi.' : e.message === 'sw' ? 'Aplikasinya belum siap. Tutup, buka lagi, terus coba lagi.' : e.kode ? pesanGagal(e) : navigator.onLine ? `Gagal nyalain: ${e.message}` : 'Lagi ga ada sinyal.');
  }
  sibukPush = ''; if (b) { b.disabled = false; b.textContent = t0; } if (TAB === 'pengingat') pengingat(); ajak();
};
// Tiap dibuka, pastiin langganannya masih hidup. iPhone kadang gantiin alamatnya diam-diam.
const cekPush = () => { if (A.masuk && A.push && A.vapid && 'Notification' in self && Notification.permission === 'granted') daftarPush().catch(() => {}); };

const LANGKAH_IOS = () => `<ol class="langkah"><li><i>${ik('bagikan')}</i><span><b>Ketuk Bagikan</b><small>Ga kelihatan? Ketuk titik tiga di bawah dulu.</small></span></li><li><i>${ik('pasang')}</i><span><b>Pilih Tambah ke Layar Utama</b><small>Add to Home Screen, kalau iPhone-nya bahasa Inggris.</small></span></li><li><i>${ik('rumah')}</i><span><b>Buka dari ikonnya</b><small>PIN-nya diminta sekali lagi di sana.</small></span></li></ol>`;
const ajak = () => {
  if (DI_CLAUDE) return;
  const el = $('#ajak'), s = statusPush(), putus = A.pernah && !A.masuk && KEADAAN === 'pin', mau = putus || (s === 'mati' || s === 'pasang') && Date.now() > (A.nanti || 0); el.hidden = !mau; if (!mau) return;
  if (putus) { el.innerHTML = `<i>${ik('tabel')}</i><span><b>Sambungannya keputus</b><small>Catatan baru cuma kesimpen di ${HP} ini.</small></span><button class="xp" data-awan="masuk" data-m=".2">Masuk</button>`; return; }
  el.innerHTML = `<i>${ik('pengingat')}</i><span><b>${s === 'mati' ? 'Nyalain notifikasi' : 'Pasang di Layar Utama'}</b><small>${s === 'mati' ? 'Tetap masuk walau aplikasinya ditutup.' : 'Notifikasi iPhone cuma jalan dari sana.'}</small></span><button class="xp" data-push="${s === 'mati' ? 'nyala' : 'cara'}" data-m=".2">${s === 'mati' ? 'Nyalain' : 'Caranya'}</button><button class="teks" data-push="nanti">Nanti aja</button>`;
};

// Angka di ikon: shalat yang udah masuk tapi belum dicatat
let angkaIkon = -1;
const lencanaApp = () => { if (!navigator.setAppBadge || !('Notification' in self) || Notification.permission !== 'granted') return; const n = kini(), h = S.hari[n.k], j = jadwal(n.k), x = h?.u ? 0 : WAJIB.filter(i => j[i] <= n.m && !h?.a[i]).length; if (x === angkaIkon) return; angkaIkon = x; (x ? navigator.setAppBadge(x) : navigator.clearAppBadge()).catch(() => {}); };

/* ---------- tab pengingat ---------- */
const berikut = () => { const n = kini(), j = jadwal(n.k), i = WAJIB.find(x => j[x] > n.m); return i ? { i, k: n.k, m: j[i], sisa: j[i] - n.m } : { i: 'subuh', k: geser(n.k, 1), m: jadwal(geser(n.k, 1)).subuh, sisa: 1440 + jadwal(geser(n.k, 1)).subuh - n.m }; };
const kartuPush = () => {
  if (DI_CLAUDE) return kartuTutup();
  const s = statusPush(), K = (t, p, x = '', ya, lebar) => `<div class="nyala${lebar ? ' lebar' : ''}">${gambar('lentera', 200, 128)}<h3>${t}</h3><p>${p}</p>${x}</div>`;
  switch (s) {
    case 'nyala': return K('Notifikasi nyala', 'Yang udah dicatat ga bakal diingetin lagi.', `<div class="dua"><button class="tb" data-push="tes" data-m=".05">Kirim tes</button><button class="tb dua" data-push="mati" data-m=".05">Matiin di sini</button></div>${PASANG ? '<button class="tb dua" data-push="pasang">Pasang aplikasinya di sini</button>' : ''}`, 1);
    case 'mati': return K('Notifikasi belum nyala', 'Sekali dinyalain, tetap masuk walau aplikasinya ditutup.', '<button class="tb" data-push="nyala" data-m=".08">Nyalain notifikasi</button>');
    case 'pasang': return K('Pasang di Layar Utama dulu', 'Notifikasi iPhone cuma jalan kalau aplikasinya dibuka dari Layar Utama, bukan dari Safari.', LANGKAH_IOS(), 0, 1);
    case 'ditolak': return K('Notifikasinya keblokir', IOS ? 'Buka Pengaturan iPhone, Notifikasi, Try to be better, lalu nyalain Izinkan Notifikasi.' : 'Klik ikon di sebelah kiri alamat situs, lalu izinkan notifikasi.', '<button class="tb dua" data-push="cek">Udah, cek lagi</button>');
    case 'gabisa': return K('Peramban ini ga bisa nerima notifikasi', IOS ? 'Butuh iOS 16.4 ke atas.' : 'Coba buka di Chrome atau Edge yang terbaru.');
    default: return K('Notifikasi belum bisa jalan', 'Alarmnya numpang di Google Apps Script. Sambungin dulu, abis itu tinggal nyalain di sini.', '<button class="tb" data-tab="atur" data-m=".05">Sambungin</button>');
  }
};
const pengingat = () => {
  const n = kini(), j = jadwal(n.k), b = berikut(), c = kota(), skr = WAJIB.filter(i => j[i] <= n.m && n.m < akhirWaktu(i, n.k)).pop(), on = S.set.push;
  const br = [['imsak', 'Imsak'], ['subuh', 'Subuh'], ['terbit', 'Matahari terbit'], ['dhuha', 'Dhuha mulai'], ['dzuhur', info('dzuhur', n.k).n], ['ashar', 'Ashar'], ['maghrib', 'Maghrib'], ['isya', 'Isya']];
  const ps = []; for (let i = 0, k = n.k; i < 50 && ps.length < 6; i++, k = geser(k, 1)) { const q = puasa(k); if (q.st === 'anjur') ps.push([k, q]); if (q.st === 'wajib') { ps.push([k, q]); break; } }
  let rm = null; for (let i = 1, k = n.k; i < 360; i++) { k = geser(k, 1); const h = hijri(k); if (h.b === 9 && h.d === 1) { rm = [k, i]; break; } }
  const lain = [
    ['susul', 'Susulan kalau belum dicatat', `Menjelang waktunya habis, misalnya Ashar jam ${jam(j.maghrib - JEDA.susul.ashar)}`], ['tahajud', 'Tahajud', `Jam ${jam(j.subuh - JEDA.tahajud)}, di sepertiga malam terakhir`],
    ['dzikir', 'Dzikir pagi dan petang', `Jam ${jam(j.subuh + JEDA.pagi)} dan ${jam(j.ashar + JEDA.petang)}`], ['dhuha', 'Dhuha', `Jam ${jam(Math.max(j.dhuha + 15, JEDA.dhuha))}`],
    ['quran', "Baca Al-Qur'an", 'Cuma kalau hari itu belum kebuka. Jumat plus Al-Kahfi'], ['puasa', 'Puasa sunnah', `Jam ${jam(JEDA.puasa)}, malam sebelumnya`],
    ['rekap', 'Rekap malam', `Jam ${jam(JEDA.rekap)}, kalau ada shalat yang bolong atau belum ada amalan produktif`], ['rapor', 'Rapor pekanan dan bulanan', 'Tiap Senin pagi dan tanggal 1']
  ];
  $('#t-pengingat').innerHTML = `<div class="jam"><small>${info(b.i, b.k).n} berikutnya</small><div class="bes num">${jam(b.m)}</div><p><span id="pg-s">${lama(b.sisa)} lagi</span> di ${esc(c[0])}</p></div>
  ${kartuPush()}
  <div class="g waktu">${br.map(([i, t]) => WAJIB.includes(i) ? `<div class="${i === skr ? 'skr' : ''}">${coret(i)}<span>${t}</span><b class="num">${jam(j[i])}</b><input type="checkbox" role="switch" id="ing-${i}" data-ing="${i}" aria-label="Pengingat ${t}"${S.set.ing[i] ? ' checked' : ''}></div>` : `<div><span></span><span class="kc">${t}</span><b class="num">${jam(j[i])}</b><span></span></div>`).join('')}<div><span></span><span class="kc">Sepertiga malam terakhir</span><b class="num">${jam(sepertiga(geser(n.k, 1)))}</b><span></span></div></div>
  ${DI_CLAUDE ? kartuKalender() : `<div class="g bagian"><h3>Pengingat lain</h3><p>Rawatib udah nempel di notif shalatnya, jadi ga nambah notif sendiri.</p><div class="ingat">${lain.map(([i, t, d]) => `<label><span><b>${t}</b><small>${d}</small></span><input type="checkbox" role="switch" id="psh-${i}" data-psh="${i}"${on[i] ? ' checked' : ''}></label>${i === 'quran' && on.quran ? `<div class="ank"><small>Diingetinnya kapan?</small><select id="s-qjam" aria-label="Jam pengingat Al-Qur'an">${[['subuh', 'Habis Subuh'], ['maghrib', 'Habis Maghrib'], ['isya', 'Habis Isya']].map(([v, l]) => `<option value="${v}"${S.set.qjam === v ? ' selected' : ''}>${l}</option>`).join('')}</select></div>` : ''}`).join('')}</div></div>`}
  <div class="g bagian"><h3>Pas aplikasinya kebuka</h3><p>Begitu masuk waktu, muncul banner sama bunyi lonceng.</p><button class="pil" style="justify-self:start" data-tesbunyi>Coba bunyinya</button></div>
  <div class="g bagian"><h3>Puasa berikutnya</h3><div class="dt">${ps.map(([k, q]) => `<div><b class="num">${pendek(k)}</b><span>${q.n}</span><small>${/Senin|Kamis/.test(q.n) ? '' : HARI[hariKe(k)] + ', '}${hijriTeks(k, 0)}</small></div>`).join('')}</div>${rm ? `<p>Ramadan ${hijri(rm[0]).t} H diperkirakan ${HARI[hariKe(rm[0])]}, ${tanggal(rm[0], 1)}. <b>${rm[1]} hari lagi.</b> Awal resminya nunggu sidang isbat.</p>` : ''}</div>`;
};

/* ---------- banner pas masuk waktu, selama aplikasinya kebuka ---------- */
let sudah = coba(() => localStorage.getItem('ttbb-ingat'), '') || '';
const cekWaktu = () => {
  const n = kini(), j = jadwal(n.k), i = WAJIB.find(x => j[x] <= n.m && n.m - j[x] < 2); if (!i || document.hidden || !S.set.ing[i] || S.hari[n.k]?.a[i]) return;
  const t = n.k + i; if (sudah === t) return; sudah = t; coba(() => localStorage.setItem('ttbb-ingat', t));
  const x = info(i, n.k), b = $('#masuk'); lapis().append(b); b.innerHTML = `<span><b>Udah masuk ${x.n}</b><small>${jam(j[i])} di ${esc(kota()[0])}</small></span><button class="ttp" aria-label="Tutup pengingat">${ik('tutup')}</button><button class="pil">Catat</button>`;
  $('.ttp', b).onclick = () => b.classList.remove('on');
  $('.pil', b).onclick = () => { b.classList.remove('on'); tutup(); PIL = i; pindah('beranda'); }; void b.offsetWidth; b.classList.add('on'); setTimeout(() => b.classList.remove('on'), 6e5);
  getar(); if (DI_CLAUDE) notifLaptop(`Udah masuk ${x.n}, ${jam(j[i])} di ${kota()[0]}`); if (statusPush() !== 'nyala') lonceng(); // kalau notifikasinya nyala, bunyinya udah dari sana
};
