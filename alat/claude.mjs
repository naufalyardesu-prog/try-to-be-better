// Rakit versi yang jalan di dalam Claude: node alat/claude.mjs  ->  kirim-claude/
// Isinya sama dengan public/, cuma awan.js diganti claude/awan.js dan semua alamatnya jadi relatif.
import fs from 'node:fs'; import path from 'node:path';
const akar = path.resolve(import.meta.dirname, '..'), P = f => path.join(akar, f), keluar = P('kirim-claude'), sah = (c, t) => { if (!c) throw new Error(t); };
const salin = ['app.js', 'atur.js', 'baca.js', 'bacaan.js', 'mushaf.js', 'mushaf/p1.woff2', 'mushaf/p42.woff2', 'mushaf/p604.woff2', 'data.js', 'gambar.js', 'gaya.css', 'ikon.js', 'inti.js', 'pangkat.js', 'pengingat.js', 'performa.js', 'tokoh.js', 'coret', 'font', 'tokoh', 'ikon/192.png'];
fs.mkdirSync(path.join(keluar, 'ikon'), { recursive: true });
for (const f of salin) fs.cpSync(P('public/' + f), path.join(keluar, f), { recursive: true });
fs.copyFileSync(P('claude/awan.js'), path.join(keluar, 'awan.js'));
let h = fs.readFileSync(P('public/index.html'), 'utf8');
h = h.replace('<html lang="id">', '<html lang="id" data-rumah="claude">').replace(/^<(?:link rel="(?:manifest|icon|apple-touch-icon|apple-touch-startup-image)"|meta name="(?:apple-mobile|mobile-web)).*\n/gm, '').replace(/(href|src)="\/(?=[a-z])/g, '$1="')
  .replace('</title>\n', `</title>\n<meta name="claude:search" content="Aplikasi pencatat amalan harian seorang Muslim, dari shalat lima waktu sampai sunnah, dengan EXP dan hari istiqomah. Orang menandai shalat, rawatib, puasa, Al-Qur'an, dzikir, dan amalan produktif, lalu naik pangkat lewat tujuh tokoh prajurit Muslim 3D yang bergerak, dari Bronze Rekrut sampai Al-Mukhlis. Ada performa mingguan dan bulanan. Tampilannya gelap, teal, dan pasir dengan coretan tinta. Nama lain: mutabaah yaumiyah, habit tracker Islami, prayer tracker, jadwal shalat.">\n<script type="application/json" id="claude-artifacts-manifest">{"permissions": ["notifications", "menu-bar"]}</script>\n`);
fs.writeFileSync(path.join(keluar, 'index.html'), h);
const semua = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(x => x.isDirectory() ? semua(path.join(d, x.name)) : [path.join(d, x.name)]);
const F = semua(keluar).map(f => path.relative(keluar, f)).sort();
for (const f of F.filter(f => /\.(js|css|html)$/.test(f) && f !== 'tokoh.js')) { const s = fs.readFileSync(path.join(keluar, f), 'utf8'); sah(!/(?:src|href)="\/[a-z]|url\(\/|'\/[a-z]+(?:\/|\.js')/.test(s.replace(/'\/(?:hal|shalat)\b[^']*'/g, '')), 'masih ada alamat mutlak di ' + f); }
sah(h.includes('data-rumah="claude"') && !h.includes('manifest.webmanifest') && h.includes('claude:search'), 'index.html belum pas');
fs.writeFileSync(P('kirim-claude.json'), JSON.stringify(F.map(f => ({ as: f, path: path.join(keluar, f) })), null, 1));
console.log(F.length, 'berkas,', F.reduce((a, f) => a + fs.statSync(path.join(keluar, f)).size, 0), 'byte');
