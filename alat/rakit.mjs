// Rakit sebelum deploy: node alat/rakit.mjs
// 1. lib/inti.js dari public/data.js + public/inti.js (server dan HP pakai hitungan yang sama persis)
// 2. public/kode.txt dari apps-script/Kode.gs (buat tombol "Salin kode")
// 3. versi dan daftar berkas di public/sw.js
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
const akar = path.resolve(import.meta.dirname, '..'), baca = f => fs.readFileSync(path.join(akar, f), 'utf8'), tulis = (f, s) => fs.writeFileSync(path.join(akar, f), s);
const polos = s => s.replace(/^'use strict';\n/, '');
const nama = s => [...s.matchAll(/^(?:const|let) ([\w$]+)/gm)].map(m => m[1]).concat([...s.matchAll(/^const [\w$]+ = .*?, ([A-Z_]+) = /gm)].map(m => m[1]));

const data = polos(baca('public/data.js')), inti = polos(baca('public/inti.js'));
const ekspor = [...new Set([...nama(data), 'HARI3', ...nama(inti), 'CAP_P', 'PENUH'])];
tulis('lib/inti.js', `// DIBUAT OTOMATIS oleh alat/rakit.mjs dari public/data.js dan public/inti.js. Jangan diedit langsung.\n${data}\nexport const inti = S => {\n${inti}\nreturn { ${ekspor.join(', ')} };\n};\n`);
if (fs.existsSync(path.join(akar, 'apps-script/Kode.gs'))) tulis('public/kode.txt', baca('apps-script/Kode.gs'));

const semua = d => fs.readdirSync(path.join(akar, d), { withFileTypes: true }).flatMap(x => x.isDirectory() ? semua(d + '/' + x.name) : [d + '/' + x.name]);
// Dari 604 huruf mushaf, yang ikut disimpan dari awal cuma halaman 1 (basmalah), 42 (Ayat Kursi), dan 604 (tiga surat terakhir). Sisanya kesimpen pas kebuka
const berkas = semua('public').filter(f => !/\/(sw\.js|kode\.txt)$|\/ikon\/(awal|512|maskable)|\/mushaf\/p(?!(1|42|604)\.)/.test(f)).sort(), cap = createHash('sha256');
for (const f of berkas) cap.update(f).update(fs.readFileSync(path.join(akar, f)));
const versi = cap.digest('hex').slice(0, 10), isi = ['/', ...berkas.map(f => f.slice(6)).filter(f => f !== '/index.html')];
if (fs.existsSync(path.join(akar, 'public/sw.js'))) tulis('public/sw.js', baca('public/sw.js').replace(/^const VERSI = .*$/m, `const VERSI = '${versi}';`).replace(/^const ISI = .*$/m, `const ISI = ${JSON.stringify(isi)};`));
console.log('versi', versi, '|', isi.length, 'berkas');
