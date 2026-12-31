'use strict';
// Ikon garis 24 x 24
const IKON = {
  pengingat: '<path d="M6.2 16.6V11a5.8 5.8 0 0 1 11.6 0v5.6l1.4 1.6H4.8zM10 20.6a2.1 2.1 0 0 0 4 0"/>',
  cek: '<path d="m5.2 12.6 4.4 4.4L18.8 7.6"/>',
  tambah: '<path d="M12 5v14M5 12h14"/>', kurang: '<path d="M5 12h14"/>',
  kiri: '<path d="m14.5 5.5-6.5 6.5 6.5 6.5"/>', kanan: '<path d="m9.5 5.5 6.5 6.5-6.5 6.5"/>',
  panah: '<path d="M4.5 12h15M13.5 6l6 6-6 6"/>', tutup: '<path d="M6 6l12 12M18 6 6 18"/>',
  hapus: '<path d="M5 7h14M10 7V4.8h4V7M7 7l.8 12.2h8.4L17 7M10.4 10.5v5.4M13.6 10.5v5.4"/>',
  kalender: '<path d="M5 6.5h14V19H5zM5 10.5h14M9 4v4M15 4v4"/>',
  lokasi: '<path d="M12 21s6.6-6 6.6-11.2a6.6 6.6 0 0 0-13.2 0C5.4 15 12 21 12 21z"/><circle cx="12" cy="9.8" r="2.4"/>',
  unduh: '<path d="M12 4v11M7.5 11l4.5 4.4 4.5-4.4M5 19.5h14"/>', bagikan: '<path d="M12 14.5V3.5M8.4 7 12 3.5 15.6 7M8 10.5H6v10h12v-10h-2"/>',
  pasang: '<path d="M7 4h10a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3zM12 8.4v7.2M8.4 12h7.2"/>',
  rumah: '<path d="M7 3.5h10v17H7zM10.5 6h3"/><path d="M10 13.5h4M12 11.5v4"/>',
  tabel: '<path d="M4 5h16v14H4zM4 10h16M4 14.5h16M10 10v9"/>', salin: '<path d="M9 9h10.5v11H9zM15 9V4.5H4.5v11H9"/>',
  gelap: '<circle cx="12" cy="12" r="8.2"/><path d="M12 3.8a8.2 8.2 0 0 1 0 16.4z" fill="currentColor"/>',
  mata: '<path d="M2.8 12S6.2 5.8 12 5.8 21.2 12 21.2 12 17.8 18.2 12 18.2 2.8 12 2.8 12z"/><circle cx="12" cy="12" r="2.8"/>', matatutup: '<path d="M4 9.2c1.5 2.2 4.2 4.6 8 4.6s6.500-2.400 8-4.600M12 13.800v3.400M6.800 12.500l-1.900 2.800M17.200 12.500l1.900 2.800"/>',
  mundur: '<path d="M9 6h11v12H9l-5.5-6zM12.5 9.8l4.4 4.4M16.9 9.8l-4.4 4.4"/>'
};

