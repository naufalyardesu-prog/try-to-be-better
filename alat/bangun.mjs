// Dijalanin Vercel tiap deploy (npm run build): rakit tokoh 3D jadi satu berkas, ambil huruf mushaf, terus versi service worker-nya
import { build } from 'esbuild'; import path from 'node:path'; import { mushaf } from './mushaf.mjs';
const akar = path.resolve(import.meta.dirname, '..');
await build({ entryPoints: [path.join(akar, 'tokoh/utama.js')], bundle: true, minify: true, format: 'iife', target: ['es2020', 'safari16'], outfile: path.join(akar, 'public/tokoh.js'), legalComments: 'none', logLevel: 'info' });
{ const t = Date.now(), dari = mushaf(); console.log('mushaf 604 halaman,', dari + ',', ((Date.now() - t) / 1000).toFixed(1), 'detik'); }
await import('./rakit.mjs');
