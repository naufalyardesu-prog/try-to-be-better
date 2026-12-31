# Try to be better

Pencatat amalan harian dengan EXP: shalat lima waktu, rawatib, puasa sunnah, Al-Qur'an, dzikir, tahajud, dhuha, dan amalan produktif.

Buka: https://try-to-be-better-pied.vercel.app. Tiap kiriman ke `main` langsung tayang.

- **Vercel** jadi rumahnya: aplikasi yang bisa dipasang di Layar Utama, jalan tanpa sinyal, dan pengirim notifikasi (`/api`).
- **Google Apps Script + Sheets** jadi gudang catatan dan alarm tiap masuk waktu shalat.

## Pasang Apps Script (sekali aja)

1. Buka [sheets.new](https://sheets.new), kasih nama "Try to be better".
2. Ekstensi > Apps Script. Hapus isinya, tempel isi `apps-script/Kode.gs`, simpan.
3. Terapkan > Deployment baru > jenis **Aplikasi web**. Jalankan sebagai **Saya**, yang memiliki akses **Siapa saja**. Izinkan.
4. Salin URL yang ujungnya `/exec`, simpan di Vercel > Settings > Environment Variables sebagai `GAS_URL`, lalu Redeploy.
5. Buka aplikasinya di HP, pasang ke Layar Utama, bikin PIN, nyalain notifikasi di tab Pengingat.

Cuma ada satu rahasia, `GAS_URL`, dan adanya di Vercel. Kunci notifikasi dan PIN dibikin sendiri pas pertama masuk dan disimpan di Apps Script.
Lupa PIN? Buka Sheet-nya, menu **Try to be better > Reset PIN**.

## Tujuh pangkat

Kebuka kalau dua-duanya kena: istiqomah lima waktu berturut-turut dan total EXP. Yang udah kebuka ga ditarik lagi, tapi kalau runtutannya putus tokohnya lesu.

| Level | Pangkat | Istiqomah | EXP |
| --- | --- | --- | --- |
| 1 | Bronze, Rekrut | 0 hari | 0 |
| 2 | Silver, Prajurit | 3 hari | 400 |
| 3 | Gold, Ksatria | 7 hari | 1.000 |
| 4 | Platinum, Kapten | 14 hari | 2.500 |
| 5 | Diamond, Panglima | 30 hari | 6.000 |
| 6 | Emerald, Ulama Ksatria | 60 hari | 12.500 |
| 7 | Al-Mukhlis, Panglima Tertinggi | 100 hari | 22.000 |

Angkanya di `PANGKAT` dalam `public/inti.js`. Modelnya dirakit dari kode di `tokoh/` pakai three.js, ga ada berkas 3D yang perlu diunduh.

## Isi folder

| Folder | Isinya |
| --- | --- |
| `public/` | Aplikasinya. `inti.js` itu hitungan jadwal, hijriah, dan EXP |
| `api/awan.js` | Pintu ke Google Sheets, sesi di cookie HttpOnly |
| `api/alarm.js`, `lib/otak.js` | Nentuin notifikasi apa yang dikirim. Yang udah dicatat ga diingetin lagi |
| `apps-script/Kode.gs` | Kode buat ditempel di Apps Script |
| `public/coret/`, `public/ikon.js` | Ilustrasi dan ikon coretan tinta, hasil `node alat/coret/ekspor.mjs public` |
| `tokoh/` | Tujuh tokoh 3D: bentuk, bahan, gerakan, panggung. Dirakit jadi `public/tokoh.js` pas deploy |
| `claude/` | Penyimpanan buat versi yang jalan di dalam Claude. `node alat/claude.mjs` ngerakitnya ke `kirim-claude/` |
| `alat/` | Perakit tokoh, ilustrasi, ikon, huruf, dan versi |
| `uji/` | Tes, pakai tiruan Google dan Vercel |

## Habis ngubah kode

```bash
npm install
npm run build                # tokoh 3D dan versi di HP. Vercel ngejalanin ini sendiri tiap deploy
python3 alat/tokoh.py        # cuma kalau tokohnya diubah: potret dan ikon
node uji/otak.mjs            # isi dan waktu notifikasi
node uji/server.mjs          # Vercel + Apps Script dari ujung ke ujung
bash uji/nyala.sh && python3 uji/aplikasi.py && python3 uji/aturan.py && python3 uji/tokoh.py
bash uji/nyala.sh && python3 uji/belakangan.py   # dipakai dulu, disambungin ke Sheets belakangan
```

Tab di Sheet: `Harian`, `Amalan`, `Pekanan`, `Bulanan` buat dibaca dan diolah, `Notifikasi` buat ngecek telat berapa detik, `_data` (disembunyiin) catatan mentahnya.
Huruf: Plus Jakarta Sans dan Amiri, lisensi SIL OFL 1.1. Ilustrasinya digambar sendiri pakai kode di `alat/coret/`.
