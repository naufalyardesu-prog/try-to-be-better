// Dijalanin Vercel tiap deploy (npm run build): rakit tokoh 3D jadi satu berkas, terus versi service worker-nya
import { build } from 'esbuild'; import path from 'node:path';
const akar = path.resolve(import.meta.dirname, '..');
await build({ entryPoints: [path.join(akar, 'tokoh/utama.js')], bundle: true, minify: true, format: 'iife', target: ['es2020', 'safari16'], outfile: path.join(akar, 'public/tokoh.js'), legalComments: 'none', logLevel: 'info' });
await import('./rakit.mjs');
