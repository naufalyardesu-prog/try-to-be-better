// Tulis gambar ke aplikasinya: node ekspor.mjs <folder public>
import fs from 'node:fs'; import path from 'node:path'; import { G } from './isi.mjs';
const O = process.argv[2], W = { t: '#3e7480', m: '#548e99', p: '#d8cfcb', k: '#08171c', d: '#0f2a32', t2: '#548e99' }; fs.mkdirSync(path.join(O, 'coret'), { recursive: true });
const tulis = (berkas, n, g, x = {}) => { const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${G[n].v}">${G[n].l.map(([c, d]) => `<path fill="${c === 'g' ? g : x[c] || W[c]}" d="${d}"/>`).join('')}</svg>`; fs.writeFileSync(path.join(O, 'coret', berkas + '.svg'), s); return berkas + ' ' + s.length; };
const T = '#e9e3df', H = '#08171c', o = [];
o.push(tulis('lentera', 'lentera', '#eef4f4'), tulis('mushaf-h', 'mushaf', H, { h: H }), tulis('meja-h', 'meja', H), tulis('latar', 'latar', '#dfeaec'));
for (const n of ['sajadah', 'mushaf', 'rumah', 'malam', 'tasbih', 'kurma', 'kotak', 'meja']) o.push(tulis(n, n, T, { h: '#3e7480' }));
// ikon waktu shalat dan menu: digambar langsung di halaman biar warnanya bisa ikut keadaan
const ik = ['subuh', 'dzuhur', 'ashar', 'maghrib', 'isya', 'n_beranda', 'n_amalan', 'n_performa', 'n_pengingat', 'n_atur'].map(n => `  ${n}: ${JSON.stringify([+G[n].v.split(' ')[2], ...G[n].l.flat()])}`);
const KAKI = String.raw`const coret = n => { const [u, ...l] = TINTA[n]; let s = ''; for (let i = 0; i < l.length; i += 2) s += '<path ' + (l[i] === 'g' ? 'fill="currentColor"' : 'class="' + l[i] + '"') + ' d="' + l[i + 1] + '"/>'; return '<svg viewBox="0 0 ' + u + ' ' + u + '" aria-hidden="true">' + s + '</svg>'; };`;
fs.writeFileSync(path.join(O, 'ikon.js'), `'use strict';\n// Ikon coretan tinta: ukuran kanvas, lalu pasangan warna dan jalurnya (g ikut warna teks, t teal, k tinta)\nconst TINTA = {\n${ik.join(',\n')}\n};\n${KAKI}\n`);
console.log(o.join(' | '), '| ikon.js', fs.statSync(path.join(O, 'ikon.js')).size);
