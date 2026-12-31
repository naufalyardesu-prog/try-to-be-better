// Ambil huruf Mushaf Madinah ke public/mushaf/: KFGQPC V2, satu berkas per halaman, 604 berkas, 98 MB. Dipanggil alat/bangun.mjs.
// Ga ditaruh di repo biar repo-nya tetap enteng. Diambil dari commit yang dikunci, terus sidik jarinya dicocokin: beda satu byte pun, deploy-nya batal.
import fs from 'node:fs'; import path from 'node:path'; import { createHash } from 'node:crypto'; import { execFileSync } from 'node:child_process';
const akar = path.resolve(import.meta.dirname, '..'), TUJU = path.join(akar, 'public/mushaf'), CACHE = path.join(akar, 'node_modules/.cache/mushaf'), N = 604;
const SIDIK = 'df9e0c46fb5d9ec2ba565f887a38deace9fc03981db35dc82cb1991d742d0535'; // sha256 dari gabungan sha256 tiap berkas, urut halaman
const SUMBER = [
  { url: 'https://github.com/quran/quran.com-frontend-next.git', sha: '4e2473e7fc659554f493234833f2466146a0c5b4', di: 'public/fonts/quran/hafs/v2/woff2', nama: h => `p${h}.woff2` }, // situs Quran.com
  { url: 'https://github.com/zonetecde/mushaf-layout.git', sha: 'd826d1b6640483ae02707a050774e6b0665ffce2', di: 'fonts/QPC2', nama: h => `p${String(h).padStart(3, '0')}.woff2` } // cadangan, isinya sama persis
];
const sidik = (dir, nama = h => `p${h}.woff2`) => { try { const j = createHash('sha256'); for (let h = 1; h <= N; h++) j.update(createHash('sha256').update(fs.readFileSync(path.join(dir, nama(h)))).digest()); return j.digest('hex'); } catch { return ''; } };
const salin = (dari, ke, nama = h => `p${h}.woff2`) => { fs.rmSync(ke, { recursive: true, force: true }); fs.mkdirSync(ke, { recursive: true }); for (let h = 1; h <= N; h++) fs.copyFileSync(path.join(dari, nama(h)), path.join(ke, `p${h}.woff2`)); };

export const mushaf = () => {
  if (sidik(TUJU) === SIDIK) return 'udah ada';
  if (sidik(CACHE) === SIDIK) { salin(CACHE, TUJU); return 'dari cache'; }
  for (const s of SUMBER) {
    const d = CACHE + '-git', git = (...a) => execFileSync('git', a, { cwd: d, stdio: ['ignore', 'ignore', 'pipe'], timeout: 240000, env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } });
    try {
      fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true });
      git('init', '-q'); git('remote', 'add', 'origin', s.url); git('sparse-checkout', 'set', '--no-cone', `/${s.di}/`); // cuma folder hurufnya, bukan seisi repo
      git('fetch', '-q', '--depth', '1', '--filter=blob:none', 'origin', s.sha); git('checkout', '-q', 'FETCH_HEAD');
      const p = path.join(d, s.di), x = sidik(p, s.nama); if (x !== SIDIK) throw new Error('sidik jarinya beda: ' + (x || 'berkasnya ga lengkap'));
      salin(p, CACHE, s.nama); salin(p, TUJU, s.nama); return 'dari ' + s.url;
    } catch (e) { console.warn('mushaf:', s.url, 'gagal,', String(e.stderr || e.message).trim().split('\n').pop()); } finally { fs.rmSync(d, { recursive: true, force: true }); }
  }
  throw new Error('Huruf mushafnya ga bisa diambil dari dua sumbernya. Deploy dibatalin, versi yang lagi tayang tetap jalan.');
};
if (process.argv[1] === import.meta.filename) console.log('mushaf', mushaf());
