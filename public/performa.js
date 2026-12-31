'use strict';
/* ---------- performa ---------- */
const contohHari = () => {
  const T = kini().k, h = {}; let s = 7; const acak = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 66; i >= 0; i--) {
    const k = geser(T, -i), a = {}, w = hariKe(k), g = .62 + .3 * (1 - i / 66), q = puasa(k);
    WAJIB.forEach((id, n) => { const u = acak(), b = id === 'subuh' ? g - .16 : g; a[id] = u < b * .62 ? 4 : u < b * .86 ? 3 : u < b * 1.02 ? 2 : u < b * 1.08 ? 1 : 0; });
    for (const [id, p, v] of [['qbl_subuh', .55, 1], ['qbl_dzuhur', .4, 1], ['bdy_dzuhur', .5, 1], ['bdy_maghrib', .72, 1], ['bdy_isya', .5, 1], ['dhuha', .42, 2], ['witir', .4, 1], ['dz_pagi', .5, 1], ['dz_petang', .4, 1], ['tahajud', .16, 4], ['sedekah', .25, 1], ['ortu', .4, 1]]) if (acak() < p * g * 1.25) a[id] = v;
    if (acak() < g) a.tilawah = 1 + Math.floor(acak() * 7); a.dz_shalat = Math.floor(acak() * 6); if (w === 5 && acak() < .7) a.kahfi = 1; if (q.st === 'anjur' && acak() < .45) a.puasa = 1;
    h[k] = { a, p: acak() < .6 ? [{ i: 'c' + i, t: 'Contoh', d: 1 + Math.floor(acak() * 3) }] : [], u: 0, m: 1 };
  }
  const t = h[T]; for (const id of WAJIB) if (jadwal(T)[id] > kini().m) t.a[id] = 0; return h;
};
let dContoh = null;
const sumber = () => P.contoh ? { hari: dContoh ||= contohHari(), r: rekap(dContoh, kini().k) } : { hari: S.hari, r: R };
const rentang = off => {
  const T = kini().k;
  if (P.mode === 'minggu') { const s = geser(T, -((hariKe(T) + 6) % 7) + off * 7); return Array.from({ length: 7 }, (_, i) => geser(s, i)); }
  const [y, m] = T.split('-').map(Number), d = new Date(Date.UTC(y, m - 1 + off, 1)), n = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate(), a = d.toISOString().slice(0, 8);
  return Array.from({ length: n }, (_, i) => a + p2(i + 1));
};
const WARNA = [['w', 'Wajib', 'var(--cw)'], ['s', 'Sunnah', 'var(--cs)'], ['p', 'Produktif', 'var(--cp)']];
const atasan = m => [50, 100, 150, 200, 300, 400, 500, 600, 800, 1000, 1200, 1500, 2000, 2500, 3000, 4000, 5000].find(x => x >= m) || Math.ceil(m / 1000) * 1000;
const rinci = o => `<span><b class="num">${ribu(o.tot)} EXP</b></span> ` + WARNA.map(([i, n, c]) => `<span><i style="background:${c}"></i>${n} <b class="num">${ribu(o[i])}</b></span> `).join('');
const grafik = (it, id) => {
  const mx = atasan(Math.max(...it.map(x => x.tot), 1)), n = it.length, pil = P.pilih?.[id] ?? it.reduce((b, x, i) => x.tot && !x.nt ? i : b, 0);
  return `<div class="baca" aria-live="polite"><b>${it[pil].j}</b><br>${rinci(it[pil])}</div><div class="grafik" style="--k:${n}">${[1, .5].map(f => `<div class="gr" style="bottom:${f * 100}%"><span class="num">${ribu(mx * f)}</span></div>`).join('')}${it.map((x, i) => `<button class="kol" data-kol="${id}:${i}" aria-pressed="${i === pil}" aria-label="${x.j}: ${x.tot} EXP"><div style="--h:${x.tot / mx * 100}%">${WARNA.slice().reverse().filter(([c]) => x[c]).map(([c, , w]) => `<s style="--v:${x[c]};--c:${w}"></s>`).join('')}</div></button>`).join('')}</div><div class="sumbu" style="--k:${n}">${it.map(x => `<span>${x.l}</span>`).join('')}</div><div class="leg">${WARNA.map(([, n, c]) => `<span><i style="--c:${c}"></i>${n}</span>`).join('')}</div>`;
};
const legS = `<div class="leg"><span><i style="--c:var(--o4)"></i>Jamaah</span><span><i style="--c:var(--o3)"></i>Awal waktu</span><span><i style="--c:var(--o2)"></i>Akhir waktu</span><span><i style="--c:var(--o1)"></i>Qadha</span><span><i class="kos"></i>Kosong</span></div>`;
const TIPS = { subuh: () => 'Benahi jam tidurnya dulu, bukan alarmnya.', dzuhur: () => 'Biasanya kegeser kerjaan. Taruh shalat sebelum makan siang.', ashar: () => 'Jam ngantuk. Shalat dulu, baru rebahan.', maghrib: () => `Waktunya paling sempit, cuma sekitar ${jadwal(kini().k).isya - jadwal(kini().k).maghrib} menit. Jangan ditunda.`, isya: () => 'Kebanyakan ditunda sampai ketiduran. Kerjakan sebelum buka HP lagi.' };
const jujur = (lalu, jln, { hari, r }) => {
  const o = [], sah = lalu.filter(k => !hari[k]?.u), kos = Object.fromEntries(WAJIB.map(i => [i, sah.filter(k => !hari[k]?.a[i]).length])), tk = Object.values(kos).reduce((a, b) => a + b, 0);
  if (!sah.length) o.push('Belum ada satu hari penuh yang bisa dinilai. Besok angkanya mulai jujur.');
  else if (tk) { const w = WAJIB.reduce((a, b) => kos[b] > kos[a] ? b : a); o.push(`${PETA[w].n} paling sering kosong: ${kos[w]} dari ${sah.length} hari. ${TIPS[w]()}`); }
  else o.push(`Lima waktu lengkap ${sah.length} dari ${sah.length} hari. Ini fondasinya, jaga.`);
  const t = jml(jln, r); if (t.f >= 5) { const pc = Math.round(100 * t.j / t.f); o.push(pc < 50 ? `Jamaah baru ${pc}% dari shalat yang dicatat. Pilih satu waktu dulu buat dirutinkan ke masjid.` : `Jamaah ${pc}% dari shalat yang dicatat. Pertahankan.`); }
  if (tk >= 4 && t.s > t.w * .5) o.push('Sunnahnya jalan, tapi yang wajib masih bolong. Beresin yang wajib dulu, itu yang paling dicintai Allah.');
  const hl = jln.reduce((a, k) => a + (hari[k]?.a.tilawah || 0), 0), rt = hl / Math.max(1, jln.length);
  if (jln.length >= 2) o.push(hl ? `Baca Al-Qur'an rata-rata ${rt.toLocaleString('id-ID', { maximumFractionDigits: 1 })} halaman sehari. Dengan ritme ini, sekali khatam butuh sekitar ${ribu(Math.ceil(604 / rt))} hari.` : "Al-Qur'an belum kebuka di periode ini. Mulai satu halaman habis Maghrib.");
  if (jln.length >= 5 && !S.set.off.includes('tahajud')) { const n = jln.filter(k => hari[k]?.a.tahajud).length; o.push(n ? `Tahajud ${n} malam.` : 'Tahajud masih nol. Coba sekali dulu, dua rakaat cukup.'); }
  return o.slice(0, 4);
};
const performa = () => {
  const el = $('#t-performa'), T = kini().k, src = sumber(), { hari, r } = src, ks = rentang(P.off), jln = ks.filter(k => k <= T && k >= r.awal), lalu = jln.filter(k => k < T), mg = P.mode === 'minggu', t = jml(ks, r), ada = Object.keys(r.hr).length;
  const seb = rentang(P.off - 1).slice(0, P.off ? undefined : ks.filter(k => k <= T).length), ts = jml(seb, r), bd = ts.tot ? Math.round(100 * (t.tot - ts.tot) / ts.tot) : null, nm = mg ? 'minggu' : 'bulan';
  const per = mg ? `${pendek(ks[0])} - ${pendek(ks[6])}` : `${BULAN[+ks[0].slice(5, 7) - 1]} ${ks[0].slice(0, 4)}`;
  const kepalaP = `${P.contoh ? '<div class="conto"><span>Ini data contoh, bukan data asli.</span><button class="pil" data-contoh="0">Tutup</button></div>' : ''}<div class="g seg" style="--i:${mg ? 0 : 1}"><button data-mode="minggu" aria-pressed="${mg}">Mingguan</button><button data-mode="bulan" aria-pressed="${!mg}">Bulanan</button></div><div class="prd"><button class="bl" data-mundur="-1" aria-label="${nm} sebelumnya">${ik('kiri')}</button><b>${per}</b><button class="bl" data-mundur="1" aria-label="${nm} berikutnya"${P.off >= 0 ? ' disabled style="opacity:.35"' : ''}>${ik('kanan')}</button></div>`;
  el.classList.toggle('pekan', mg);
  if (!ada) { el.innerHTML = kepalaP + `<div class="kosong">${gambar('malam')}<b>Belum ada yang dicatat</b>Begitu shalat pertama ditandai, rapornya mulai kecetak di sini.</div><button class="tb" data-tab="beranda" data-m=".06">Catat sekarang</button><button class="teks" data-contoh="1">Lihat contohnya</button>`; return; }
  const o1 = [0, 'var(--o1)', 'var(--o2)', 'var(--o3)', 'var(--o4)'];
  const kolom = mg ? ks.map(k => { const x = r.hr[k] || NOL; return { l: HARI3[hariKe(k)], j: `${HARI[hariKe(k)]}, ${tanggal(k)}`, w: x.w + x.b, s: x.s, p: x.p, tot: x.tot, nt: k > T }; })
    : ks.reduce((a, k) => { if (!a.length || hariKe(k) === 1) a.push([]); a[a.length - 1].push(k); return a; }, []).map(g => ({ ...jml(g, r), l: `${+g[0].slice(8)}-${+g[g.length - 1].slice(8)}`, j: `${pendek(g[0])} sampai ${pendek(g[g.length - 1])}`, nt: g[0] > T }));
  const hl = jln.reduce((a, k) => a + (hari[k]?.a.tilawah || 0), 0), pj = Math.max(0, ...ks.map(k => r.hr[k]?.run || 0));
  const kali = i => jln.filter(k => hari[k]?.a[i]).length;
  const nanti = (k, i) => k === T && jadwal(k)[i] > kini().m, penyebut = i => jln.filter(k => hari[k]?.a[i] || !nanti(k, i)).length;
  const baca = P.pilih?.sel, matriks = () => `<div class="mat"><span></span>${ks.map(k => `<span class="tl">${['Ah', 'Sn', 'Sl', 'Rb', 'Km', 'Jm', 'Sb'][hariKe(k)]}</span>`).join('')}<span></span>${WAJIB.map(i => `<span>${PETA[i].n}</span>${ks.map(k => { const v = hari[k]?.a[i] || 0, nt = !v && (k > T || k < r.awal || nanti(k, i)); return `<button data-sel="${k}|${i}" class="${nt ? 'nt' : v ? '' : 'kos'}" style="--c:${v ? o1[v] : 'transparent'}" aria-pressed="${baca === k + '|' + i}" aria-label="${PETA[i].n}, ${HARI[hariKe(k)]} ${tanggal(k)}: ${v ? STATUS_P[v] : hari[k]?.u ? 'udzur' : 'kosong'}">${!v && hari[k]?.u ? '-' : ''}</button>`; }).join('')}<span class="hs num">${penyebut(i) ? jln.filter(k => hari[k]?.a[i]).length + '/' + penyebut(i) : ''}</span>`).join('')}</div>`;
  const kalender = () => { const m0 = (hariKe(ks[0]) + 6) % 7, pn = PENUH + S.set.target; return `<div class="kal">${['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Ahd'].map(x => `<span>${x}</span>`).join('')}${'<span></span>'.repeat(m0)}${ks.map(k => { const x = r.hr[k]?.tot || 0, q = !x ? 0 : x >= pn ? 4 : x >= pn * .66 ? 3 : x >= pn * .33 ? 2 : 1; return `<button data-sel="${k}" class="${k > T ? 'nt' : q ? '' : 'kos'}${k === T ? ' kini' : ''}" style="--c:${q ? o1[q] : 'transparent'};--t:${q > 1 ? 'var(--tinta)' : 'var(--teks)'}" aria-pressed="${baca === k}" aria-label="${tanggal(k)}: ${x} EXP">${+k.slice(8)}</button>`; }).join('')}</div><div class="leg"><span>Sedikit</span>${[1, 2, 3, 4].map(q => `<span><i style="--c:var(--o${q})"></i></span>`).join('')}<span>Penuh</span></div>`; };
  const bilahS = () => `<div class="bat">${WAJIB.map(i => { const c = [4, 3, 2, 1].map(v => [v, jln.filter(k => hari[k]?.a[i] === v).length]); return `<span>${PETA[i].n}</span><span class="tr" role="img" aria-label="${c.map(([v, n]) => STATUS_P[v] + ' ' + n).join(', ')}">${c.filter(x => x[1]).map(([v, n]) => `<i style="--l:${100 * n / jln.length}%;--c:${o1[v]}"></i>`).join('')}</span><span class="hs num">${c.reduce((a, x) => a + x[1], 0)}/${penyebut(i)}</span>`; }).join('')}</div>`;
  const sun = [...new Set([...jln.flatMap(aktif)])].filter(i => PETA[i] && PETA[i].t !== 'shalat').map(i => { const e = jln.filter(k => i === 'puasa' ? puasa(k).st !== 'bebas' && puasa(k).st !== 'haram' : aktif(k).includes(i)); return [i, jln.filter(k => hari[k]?.a[i]).length, e.length]; }).filter(x => x[2]).sort((a, b) => b[1] / b[2] - a[1] / a[2] || b[1] - a[1]), rajin = sun.filter(x => x[1]).slice(0, mg ? 7 : 9), sepi = sun.filter(x => !x[1]).map(x => PETA[x[0]].n);
  const pilihan = baca ? (() => { const [k, i] = baca.split('|'), x = r.hr[k] || NOL; return i ? `<b>${PETA[i].n}, ${HARI[hariKe(k)]} ${tanggal(k)}</b><br>${hari[k]?.a[i] ? `${STATUS_P[hari[k].a[i]]}, +${nilai(i, hari[k].a[i], k)} EXP` : hari[k]?.u ? 'Udzur' : k > T || nanti(k, i) ? 'Belum masuk waktunya' : k < r.awal ? 'Sebelum mulai mencatat' : 'Kosong'}` : `<b>${HARI[hariKe(k)]}, ${tanggal(k)}</b><br>${x.tot} EXP, shalat ${x.f}/5${hari[k]?.a.tilawah ? `, ${hari[k].a.tilawah} halaman` : ''}`; })() : mg ? 'Ketuk kotaknya buat lihat detail.' : 'Ketuk tanggalnya buat lihat detail.';
  el.innerHTML = kepalaP + `<div class="temuan"><small>Total ${P.off ? P.off === -1 ? nm + ' lalu' : 'EXP' : nm + ' ini'}</small><h2 class="num">${ribu(t.tot)} EXP</h2><p>${bd === null ? `Belum ada ${nm} sebelumnya buat dibandingin.` : bd === 0 ? `Sama persis dengan ${nm} lalu di titik yang sama.` : `${bd > 0 ? 'Naik' : 'Turun'} ${Math.abs(bd)}% dari ${nm} lalu${P.off ? '' : ' di hari yang sama'}.`}</p></div>
  <div class="struk"><span class="cap">Rapor ${P.off ? P.off === -1 ? nm + ' lalu' : per : nm + ' ini'}</span>${bk('Wajib', ribu(t.w) + ' EXP')}${bk('Sunnah', ribu(t.s) + ' EXP')}${bk('Produktif', ribu(t.p) + ' EXP')}
  <div class="sela"><b>Catatan jujur</b><ul class="jujur">${jujur(lalu, jln, src).map(x => `<li>${x}</li>`).join('')}</ul></div>
  ${bk('Lima waktu lengkap', t.penuh + ' hari')}${bk('Shalat berjamaah', `${t.j} dari ${t.f}`)}${bk("Baca Al-Qur'an", ribu(hl) + ' halaman')}${bk('Tahajud', kali('tahajud') + ' malam')}${bk('Puasa', kali('puasa') + ' hari')}${bk('Istiqomah', pj + ' hari')}</div>
  <div class="g panel"><h3>${mg ? 'EXP per hari' : 'EXP per pekan'}</h3>${grafik(kolom, 'kol')}</div>
  <div class="g panel"><h3>${mg ? 'Lima waktu' : 'Kalender'}</h3><div class="baca" aria-live="polite">${pilihan}</div>${mg ? matriks() + legS : kalender()}</div>
  ${mg ? '' : `<div class="g panel"><h3>Lima waktu</h3>${bilahS()}${legS}</div>`}
  <div class="g panel"><h3>Sunnah paling rutin</h3><div class="bat">${rajin.map(([i, n, e]) => `<span>${esc(PETA[i].n)}</span><span class="tr"><i style="--l:${100 * Math.min(1, n / e)}%;--c:var(--cs)"></i></span><span class="hs num">${n}/${e}</span>`).join('')}</div>${sepi.length ? `<p class="sisa">Belum kesentuh: ${esc(sepi.slice(0, 8).join(', '))}${sepi.length > 8 ? `, dan ${sepi.length - 8} lagi` : ''}.</p>` : ''}</div>
  <details><summary>Lihat sebagai tabel</summary><div class="scroll"><table><thead><tr><th>Tanggal</th><th>Shalat</th><th>Wajib</th><th>Sunnah</th><th>Produktif</th><th>Total</th></tr></thead><tbody>${jln.map(k => { const x = r.hr[k] || NOL; return `<tr class="num"><td>${pendek(k)}</td><td>${x.f}/5</td><td>${x.w + x.b}</td><td>${x.s}</td><td>${x.p}</td><td>${x.tot}</td></tr>`; }).join('')}</tbody></table></div></details>`;
};

