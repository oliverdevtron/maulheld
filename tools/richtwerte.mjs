// Setzt Lampenöl (zeit) und „flink“ (par) aller Höhlen aus den gespeicherten Lösungen: node tools/richtwerte.mjs
// zeit = 450 + 3 × Schritte für alle Kristalle, par = kürzeste gefundene Lösung + 15 %
import { readFileSync, writeFileSync } from 'node:fs';
const L = JSON.parse(readFileSync(new URL('../tests/loesungen.json', import.meta.url), 'utf8')), p = new URL('../src/54-hoehlen.js', import.meta.url); let i = 0;
const s = readFileSync(p, 'utf8').replace(/(\{ name: '[^']*', ziel: \d+,)( zeit: \d+, par: \d+,)?/g, (_, a) => { const q = L[i++]; return `${a} zeit: ${Math.round((450 + 3 * q.nAlle) / 10) * 10}, par: ${Math.ceil(q.n1 * 1.15)},`; });
if (i !== 24) throw new Error(i + ' Höhlen gefunden'); writeFileSync(p, s);
