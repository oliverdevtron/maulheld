// Sucht für jede Höhle Lösungen und schreibt sie nach tests/loesungen.json:
// weg1 (die kürzeste gefundene), weg2 (die ihr unähnlichste), alle (jeder Kristall), kunst (das Kunststück).
// node tools/loesen.mjs        alle Höhlen     node tools/loesen.mjs 7 12   nur diese (Nummern ab 1)
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { ladeKern } from '../tests/lade.mjs';
import { loese, fussspur, verschieden } from '../tests/bot.mjs';
import { verteile, istHaupt } from './parallel.mjs';
let g = null; const F = +(process.env.GEDULD || 1);   // GEDULD=5 sucht fünfmal so lange
// Wo „alle Kristalle“ eine kluge Reihenfolge braucht: kleiner Rang zuerst
const ZUERST = {
  7: (x, y) => (y === 5 ? (x < 8 ? 0 : x < 15 ? 1 : 2) : 3),            // die drei Kammern, solange die Balken reichen
  11: (x, y) => (x < 10 && y > 13 ? 0 : y > 11 ? 1 : 2),                            // erst zu den Asseln, solange der Weg hinunter frei ist
  20: (x, y) => (y >= 12 ? 0 : y >= 9 ? 1 : 2),                          // vor dem Wasser her nach oben
  23: (x, y) => (y >= 19 ? 0 : y >= 15 ? 1 : y >= 12 ? 2 : x === 24 ? 3 : 4),
};
export function arbeite(nr) {
  g ??= ladeKern(); const h = g.HOEHLEN[nr], t0 = Date.now(), gut = [], aus = { nr }, zeit = (ms) => Date.now() - t0 < ms; let versucht = 0;
  const nimm = (saat, opt) => { const r = loese(g, h, saat, { knoten: versucht > 1 && !gut.length ? 30000 : 6000, ...opt }); versucht++; return r && { weg: r.weg, n: r.weg.length, w: r.w, ...fussspur(g, h, r.weg) }; };
  for (let s = 1; s < 60 && gut.length < 24 && zeit(30000 * F); s++) { const r = nimm(s, { mut: s % 3 ? 1.2 : 2.4 }); if (r) gut.push(r); }
  aus.quote = `${gut.length}/${versucht}`;
  const alleZahl = h.karte.split('*').length - 1; let best = null; for (const q of gut) if (q.w.kristalle >= alleZahl) { best = q; break; }
  for (let s = 100; s < 160 && !best && zeit(50000 * F); s++) best = nimm(s, { alle: true, fertigOk: (w) => w.kristalle >= alleZahl, versuche: 400, mut: 1.4, ms: 12000, knoten: s & 1 ? 20000 : 6000, rang: ZUERST[nr] }); if (best) { aus.alle = g.packen(best.weg); aus.nAlle = best.n; }
  if (best && !gut.includes(best)) gut.push(best);
  const k = h.kunst; let kk = gut.find((q) => g.kunstOk(k, q.w)) || null;
  for (let s = 200; s < 280 && !kk && zeit(80000 * F); s++) { const r = nimm(s, { verbot: k.max !== undefined ? (w) => w.zahl[k.was] > k.max : null, tier: k.was === 'tier' ? k.min : 0, balken: k.was === 'gesetzt' && k.min ? 2 : 1, fertigOk: (w) => g.kunstOk(k, w), versuche: 200, knoten: 9000 }); if (r) kk = r; }
  if (kk) aus.kunst = g.packen(kk.weg);
  if (kk && !gut.includes(kk)) gut.push(kk);
  if (gut.length) {
    gut.sort((a, b) => a.n - b.n); const a = gut[0]; let b = null, v = -1; for (const q of gut.slice(1)) { const d = verschieden(a, q); if (q.n < h.zeit * 0.8 && d > v && q.folge.join() !== a.folge.join()) { v = d; b = q; } }
    aus.weg1 = g.packen(a.weg); aus.n1 = a.n; if (b) { aus.weg2 = g.packen(b.weg); aus.n2 = b.n; aus.abstand = +v.toFixed(2); }
    aus.werte = Object.keys(gut[0].w.zahl).map((k) => { const v = gut.map((q) => q.w.zahl[k]).sort((x, y) => x - y); return v[v.length - 1] ? `${k} ${v[0]}/${v[v.length >> 1]}/${v[v.length - 1]}` : ''; }).filter(Boolean).join(' ');
  }
  aus.sek = Math.round((Date.now() - t0) / 1000); return aus;
}
// Die Vorführung auf dem Titelbild besteht aus drei der gefundenen Lösungen.
const demo = (L) => `// Vorführung auf dem Titelbild. Wird von tools/loesen.mjs aus den Lösungen geschrieben.\nconst DEMO = ${JSON.stringify([0, 8, 16].filter((n) => L[n]?.weg1).map((n) => [n, L[n].weg1]))};\n`;
if (istHaupt(import.meta.url)) {
  const ziel = new URL('../tests/loesungen.json', import.meta.url), alt = existsSync(ziel) ? JSON.parse(readFileSync(ziel, 'utf8')) : [], nur = process.argv.slice(2).map((n) => +n - 1), L = nur.length ? nur : Array.from({ length: 24 }, (_, i) => i);
  await verteile(import.meta.url, L, (r) => { alt[r.nr] = r; console.log(`${String(r.nr + 1).padStart(2)} ${r.sek}s Quote ${r.quote}  Wege ${r.n1 ?? '–'}/${r.n2 ?? '–'} Abstand ${r.abstand ?? '–'}  alle ${r.nAlle ?? '–'}  Kunst ${r.kunst ? 'ja' : 'NEIN'} (${r.werte ?? ''})`); });
  writeFileSync(ziel, JSON.stringify(alt.map(({ werte, sek, quote, ...r }) => r), null, 1) + '\n');
  writeFileSync(new URL('../src/75-demo.js', import.meta.url), demo(alt));
}
