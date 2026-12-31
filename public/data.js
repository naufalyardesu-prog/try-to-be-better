'use strict';
// Data tetap: kota, kalender, dan amalan. Dipakai di HP dan di server notifikasi.

// nama kota, lintang, bujur, zona waktu (7 WIB, 8 WITA, 9 WIT)
const KOTA = [
  ['Depok', -6.40, 106.82, 7], ['Jakarta', -6.18, 106.83, 7], ['Bogor', -6.60, 106.80, 7], ['Bekasi', -6.24, 106.99, 7],
  ['Tangerang', -6.18, 106.63, 7], ['Tangerang Selatan', -6.29, 106.72, 7], ['Serang', -6.12, 106.15, 7], ['Cilegon', -6.00, 106.05, 7],
  ['Bandung', -6.91, 107.61, 7], ['Sukabumi', -6.92, 106.93, 7], ['Cianjur', -6.82, 107.14, 7], ['Karawang', -6.30, 107.30, 7],
  ['Cirebon', -6.71, 108.56, 7], ['Tasikmalaya', -7.33, 108.22, 7], ['Garut', -7.21, 107.91, 7], ['Semarang', -6.97, 110.42, 7],
  ['Surakarta', -7.57, 110.82, 7], ['Yogyakarta', -7.80, 110.37, 7], ['Purwokerto', -7.42, 109.24, 7], ['Tegal', -6.87, 109.14, 7],
  ['Magelang', -7.47, 110.22, 7], ['Surabaya', -7.26, 112.75, 7], ['Malang', -7.98, 112.63, 7], ['Kediri', -7.82, 112.01, 7],
  ['Madiun', -7.63, 111.52, 7], ['Ponorogo', -7.87, 111.46, 7], ['Jember', -8.17, 113.70, 7], ['Banyuwangi', -8.22, 114.37, 7],
  ['Banda Aceh', 5.55, 95.32, 7], ['Medan', 3.59, 98.67, 7], ['Padang', -0.95, 100.35, 7], ['Bukittinggi', -0.31, 100.37, 7],
  ['Pekanbaru', 0.51, 101.45, 7], ['Batam', 1.13, 104.05, 7], ['Tanjungpinang', 0.92, 104.46, 7], ['Jambi', -1.61, 103.61, 7],
  ['Palembang', -2.99, 104.76, 7], ['Bengkulu', -3.80, 102.27, 7], ['Bandar Lampung', -5.43, 105.26, 7], ['Pangkalpinang', -2.13, 106.11, 7],
  ['Pontianak', -0.03, 109.34, 7], ['Palangka Raya', -2.21, 113.92, 7],
  ['Banjarmasin', -3.32, 114.59, 8], ['Samarinda', -0.50, 117.15, 8], ['Balikpapan', -1.24, 116.85, 8], ['Tarakan', 3.30, 117.63, 8],
  ['Denpasar', -8.65, 115.22, 8], ['Mataram', -8.58, 116.12, 8], ['Kupang', -10.18, 123.61, 8], ['Makassar', -5.15, 119.43, 8],
  ['Mamuju', -2.68, 118.89, 8], ['Palu', -0.90, 119.87, 8], ['Kendari', -3.99, 122.52, 8], ['Gorontalo', 0.54, 123.06, 8], ['Manado', 1.47, 124.84, 8],
  ['Ternate', 0.79, 127.38, 9], ['Ambon', -3.70, 128.18, 9], ['Sorong', -0.88, 131.26, 9], ['Manokwari', -0.86, 134.06, 9],
  ['Nabire', -3.36, 135.50, 9], ['Timika', -4.53, 136.89, 9], ['Wamena', -4.10, 138.95, 9], ['Jayapura', -2.53, 140.72, 9], ['Merauke', -8.49, 140.40, 9]
];

// Awal bulan hijriah menurut Kalender Hijriah Indonesia (Kemenag, kriteria MABIMS): tanggal 1, bulan, tahun
const HIJRI = [
  ['2026-12-10', 7, 1448], ['2027-01-09', 8, 1448], ['2027-02-08', 9, 1448], ['2027-03-10', 10, 1448], ['2027-04-08', 11, 1448],
  ['2027-05-08', 12, 1448], ['2027-06-06', 1, 1449], ['2027-07-06', 2, 1449], ['2027-08-04', 3, 1449], ['2027-09-02', 4, 1449],
  ['2027-10-02', 5, 1449], ['2027-10-31', 6, 1449], ['2027-11-30', 7, 1449], ['2027-12-29', 8, 1449]
];
const HIJRI_AKHIR = '2028-01-27';
const BULAN_H = ['', 'Muharram', 'Safar', 'Rabiul Awal', 'Rabiul Akhir', 'Jumadil Awal', 'Jumadil Akhir', 'Rajab', "Sya'ban", 'Ramadan', 'Syawal', 'Zulkaidah', 'Zulhijah'];
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const HARI = ['Ahad', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'], HARI3 = ['Ahd', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

const STATUS = ['Belum', 'Qadha', 'Akhir', 'Awal', 'Jamaah'];
const STATUS_P = ['Belum dicatat', 'Qadha', 'Akhir waktu', 'Awal waktu', 'Jamaah'];
const TINGKAT = ['', 'Ringan', 'Sedang', 'Berat', 'Paling berat'];
const GRUP = [
  ['wajib', 'Wajib'], ['rawatib', 'Rawatib'], ['malam', 'Shalat sunnah'], ['quran', "Al-Qur'an"], ['dzikir', 'Dzikir'],
  ['puasa', 'Puasa'], ['sesama', 'Sesama'], ['sendiri', 'Tambahan sendiri'], ['produktif', 'Produktif']
];

// t = cara mencatat: shalat (5 posisi), cek, rakaat, halaman, kali, hitung, puasa
// x = EXP, a = tambahan EXP per 2 rakaat, cap = batas yang dihitung, tk = tingkat kesusahan
const RAWATIB = ['Siapa menjaga 12 rakaat sunnah sehari semalam, dibangunkan rumah di surga: 4 sebelum Dzuhur, 2 sesudahnya, 2 sesudah Maghrib, 2 sesudah Isya, 2 sebelum Subuh.', 'HR. Tirmidzi 415, Muslim 728'];
const AMALAN = [
  { id: 'subuh', g: 'wajib', n: 'Subuh', ar: 'الصبح', t: 'shalat', tk: 4, x: [0, 8, 18, 30, 45], d: 'Isya berjamaah seperti menghidupkan separuh malam, dan Subuh berjamaah seperti shalat semalam penuh.', r: 'HR. Muslim 656' },
  { id: 'dzuhur', g: 'wajib', n: 'Dzuhur', ar: 'الظهر', t: 'shalat', tk: 3, x: [0, 5, 12, 20, 30], d: 'Shalat berjamaah lebih utama 27 derajat daripada shalat sendirian.', r: 'HR. Bukhari 645' },
  { id: 'ashar', g: 'wajib', n: 'Ashar', ar: 'العصر', t: 'shalat', tk: 3, x: [0, 5, 12, 20, 30], d: 'Siapa yang shalat di dua waktu dingin, Subuh dan Ashar, masuk surga.', r: 'HR. Bukhari 574' },
  { id: 'maghrib', g: 'wajib', n: 'Maghrib', ar: 'المغرب', t: 'shalat', tk: 3, x: [0, 5, 12, 20, 30], d: 'Shalat lima waktu itu seperti mandi di sungai depan rumah lima kali sehari. Tidak ada kotoran yang tersisa.', r: 'HR. Bukhari 528' },
  { id: 'isya', g: 'wajib', n: 'Isya', ar: 'العشاء', t: 'shalat', tk: 4, x: [0, 6, 14, 24, 36], d: 'Shalat paling berat buat orang munafik adalah Isya dan Subuh. Andai tahu keutamaannya, orang tetap datang walau merangkak.', r: 'HR. Bukhari 657' },

  { id: 'qbl_subuh', g: 'rawatib', n: 'Qabliyah Subuh', s: '2 rakaat', ar: 'سنة الفجر', t: 'cek', x: 15, tk: 2, d: 'Dua rakaat sebelum Subuh lebih baik daripada dunia dan isinya.', r: 'HR. Muslim 725' },
  { id: 'qbl_dzuhur', g: 'rawatib', n: 'Qabliyah Dzuhur', s: '4 rakaat, dua salam', ar: 'قبل الظهر', t: 'cek', x: 12, tk: 2, d: RAWATIB[0], r: RAWATIB[1] },
  { id: 'bdy_dzuhur', g: 'rawatib', n: "Ba'diyah Dzuhur", s: '2 rakaat', ar: 'بعد الظهر', t: 'cek', x: 6, tk: 1, d: RAWATIB[0], r: RAWATIB[1] },
  { id: 'bdy_maghrib', g: 'rawatib', n: "Ba'diyah Maghrib", s: '2 rakaat', ar: 'بعد المغرب', t: 'cek', x: 6, tk: 1, d: RAWATIB[0], r: RAWATIB[1] },
  { id: 'bdy_isya', g: 'rawatib', n: "Ba'diyah Isya", s: '2 rakaat', ar: 'بعد العشاء', t: 'cek', x: 6, tk: 1, d: RAWATIB[0], r: RAWATIB[1] },

  { id: 'tahajud', g: 'malam', n: 'Tahajud', s: 'Sepertiga malam terakhir', ar: 'التهجد', t: 'rakaat', max: 8, x: 28, a: 4, tk: 4, d: 'Shalat paling utama setelah yang wajib adalah shalat malam.', r: 'HR. Muslim 1163' },
  { id: 'witir', g: 'malam', n: 'Witir', s: 'Ganjil, minimal 1 rakaat', ar: 'الوتر', t: 'cek', x: 10, tk: 2, d: 'Jadikan witir sebagai penutup shalat malam.', r: 'HR. Bukhari 998' },
  { id: 'dhuha', g: 'malam', n: 'Dhuha', s: '2 sampai 8 rakaat', ar: 'الضحى', t: 'rakaat', max: 8, x: 10, a: 3, tk: 2, d: 'Tiap persendian perlu disedekahi setiap pagi, dan dua rakaat Dhuha mencukupi semuanya.', r: 'HR. Muslim 720' },
  { id: 'tarawih', g: 'malam', n: 'Tarawih', s: 'Khusus malam Ramadan', ar: 'التراويح', t: 'cek', x: 25, tk: 3, hanya: 'ramadan', d: 'Siapa menghidupkan malam Ramadan karena iman dan berharap pahala, dosanya yang lalu diampuni.', r: 'HR. Bukhari 37' },

  { id: 'tilawah', g: 'quran', n: "Baca Al-Qur'an", s: 'EXP sampai 20 halaman', u: 'halaman', ar: 'التلاوة', t: 'halaman', max: 604, cap: 20, x: 2, tk: 2, d: "Satu huruf dari Al-Qur'an dibalas satu kebaikan, dan satu kebaikan dilipatkan jadi sepuluh.", r: 'HR. Tirmidzi 2910' },
  { id: 'murojaah', g: 'quran', n: 'Murojaah hafalan', s: 'EXP sampai 10 halaman', u: 'halaman', ar: 'المراجعة', t: 'halaman', max: 604, cap: 10, x: 2, tk: 2, d: "Jaga hafalan Al-Qur'an. Lepasnya lebih cepat daripada unta dari ikatannya.", r: 'HR. Bukhari 5033' },
  { id: 'kahfi', g: 'quran', n: 'Surat Al-Kahfi', s: 'Khusus hari Jumat', ar: 'الكهف', t: 'cek', x: 20, tk: 3, hanya: 'jumat', d: 'Siapa membaca Al-Kahfi di hari Jumat, diterangi cahaya di antara dua Jumat.', r: 'HR. Al-Hakim dan Al-Baihaqi, shahih menurut Al-Albani' },
  { id: 'mulk', g: 'quran', n: 'Surat Al-Mulk', s: 'Sebelum tidur', ar: 'الملك', t: 'cek', x: 6, tk: 1, off: 1, d: 'Ada surat 30 ayat yang memberi syafaat sampai pembacanya diampuni: Tabarak, surat Al-Mulk.', r: 'HR. Tirmidzi 2891, hasan' },

  { id: 'dz_pagi', g: 'dzikir', n: 'Dzikir pagi', s: 'Dari Subuh sampai matahari naik', ar: 'أذكار الصباح', t: 'cek', x: 10, tk: 2, d: 'Berdzikirlah sebanyak-banyaknya, dan bertasbihlah pagi dan petang.', r: 'QS. Al-Ahzab 41-42' },
  { id: 'dz_petang', g: 'dzikir', n: 'Dzikir petang', s: 'Dari Ashar sampai malam', ar: 'أذكار المساء', t: 'cek', x: 10, tk: 2, d: 'Sayyidul istighfar yang dibaca petang dengan yakin, lalu meninggal malam itu, termasuk penghuni surga.', r: 'HR. Bukhari 6306' },
  { id: 'dz_shalat', g: 'dzikir', n: 'Dzikir setelah shalat', s: 'Sampai 5 shalat', u: 'shalat', ar: 'بعد الصلاة', t: 'kali', max: 5, x: 2, tk: 1, d: 'Tasbih, tahmid, takbir masing-masing 33 kali lalu ditutup tahlil: kesalahan diampuni walau sebanyak buih di lautan.', r: 'HR. Muslim 597' },
  { id: 'istighfar', g: 'dzikir', n: 'Istighfar', s: '100 kali sehari', ar: 'الاستغفار', t: 'hitung', max: 100, x: 5, tk: 1, d: 'Nabi ﷺ beristighfar 100 kali dalam sehari.', r: 'HR. Muslim 2702' },
  { id: 'shalawat', g: 'dzikir', n: 'Shalawat', s: '100 kali sehari', ar: 'الصلاة على النبي', t: 'hitung', max: 100, x: 5, tk: 1, off: 1, d: 'Satu shalawat dibalas Allah sepuluh kali.', r: 'HR. Muslim 408' },

  { id: 'puasa', g: 'puasa', n: 'Puasa', ar: 'الصيام', t: 'puasa', x: 40, tk: 4 },

  { id: 'sedekah', g: 'sesama', n: 'Sedekah', s: 'Berapa pun jumlahnya', ar: 'الصدقة', t: 'cek', x: 10, tk: 2, d: 'Sedekah tidak mengurangi harta.', r: 'HR. Muslim 2588' },
  { id: 'ortu', g: 'sesama', n: 'Berbakti ke orang tua', s: 'Bantu, telepon, atau doakan', ar: 'بر الوالدين', t: 'cek', x: 10, tk: 2, d: 'Amal yang paling dicintai Allah: shalat pada waktunya, lalu berbakti ke orang tua, lalu jihad.', r: 'HR. Bukhari 527' }
];
const JUMAT = { n: 'Jumat', ar: 'الجمعة', d: 'Dari Jumat ke Jumat berikutnya, dosa di antaranya dihapus selama dosa besar dijauhi.', r: 'HR. Muslim 233' };
