// Rendert Szenen ohne Browser direkt aus dem Bildspeicher als PNG.
// node tools/bilder.mjs           → Bilder für die README nach assets/
// node tools/bilder.mjs bogen DIR → Kontaktbögen zum Durchsehen
import { writeFileSync, mkdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { lade } from '../tests/lade.mjs';
import { png, gross } from './png.mjs';
const g = lade({ datum: '2026-10-07T20:15:00' }), { W, H } = g, LP = new URL('../tests/loesungen.json', import.meta.url), LOES = existsSync(LP) ? JSON.parse(readFileSync(LP, 'utf8')) : [];
const knips = (name, arg, n, vor) => { g.los(name, arg); if (vor) vor(g.szene()); for (let i = 0; i < n; i++) g.tick(); g.szene().male(); return g.fb.slice(); };
// Eine Höhle nach n Takten der gespeicherten Lösung
const spiel = (nr, n, art = 'einzel', welche = 'weg1') => { if (art === 'reise') g.reise = { nr, helme: 3, punkte: 1240 * nr, grad: 1 }; g.los('spiel', { nr, art }); const s = g.szene(); s.phase = 'lauf'; s.frost = false; const f = g.auspacken(LOES[nr]?.[welche] || '20r'); for (let i = 0; i < Math.min(n, f.length - 1); i++) { s.takt(f[i]); for (let k = 0; k < 8; k++) { s.v.kruemel.length > 60 && (s.v.kruemel.length = 60); g.tick.call; } } s.v.kx = null; for (let i = 0; i < 40; i++) s.male(); return g.fb.slice(); };
const bogen = (B, sp) => { const z = Math.ceil(B.length / sp), o = new Uint8Array(W * sp * H * z); B.forEach((b, i) => { const X = (i % sp) * W, Y = ((i / sp) | 0) * H; for (let y = 0; y < H; y++) o.set(b.subarray(y * W, y * W + W), (Y + y) * W * sp + X); }); return [o, W * sp, H * z]; };
if (process.argv[2] === 'bogen') {
  const dir = process.argv[3], nur = process.argv[4]; mkdirSync(dir, { recursive: true }); const ab = (n, b, sp = 2, k = 2) => { if (nur && nur !== n) return; const [o, w, h] = bogen(b().filter(Boolean), sp); writeFileSync(join(dir, n + '.png'), png(w * k, h * k, gross(o, w, h, k), g.PAL)); };
  ab('s1', () => [knips('auf', 0, 40), knips('logo', undefined, 340), knips('crack', 0, 260), knips('titel', 0, 60)]);
  ab('s2', () => [knips('grad', 0, 20), knips('vorgeschichte', 0, 620), knips('auswahl', 3, 20), knips('einst', 'titel', 20)]);
  ab('s3', () => [0, 1, 2, 3].map((i) => knips('hilfe', 0, 20, (s) => { s.s = i; })));
  ab('s4', () => [knips('best', 2, 30), knips('vorbei', { punkte: 4711, hoehle: 9, grad: 1 }, 40), knips('ende', null, 1000), knips('ende', null, 60, (s) => { s.ph = 1; s.t = 250; })]);
  ab('s5', () => [knips('spiel', { nr: 0, art: 'einzel' }, 20), spiel(8, 20, 'reise'), spiel(18, 40), knips('werkstatt', undefined, 10)]);
  for (let q = 0; q < 4; q++) ab('h' + q, () => [0, 1, 2, 3, 4, 5].map((i) => spiel(q * 6 + i, 14 + i * 2)), 2, 1);
} else {
  const aus = (n, b, k = 2) => writeFileSync(new URL(`../assets/${n}.png`, import.meta.url), png(W * k, H * k, gross(b, W, H, k), g.PAL));
  aus('titel', knips('titel', 0, 60)); aus('cracktro', knips('crack', 0, 260)); aus('auswahl', knips('auswahl', 3, 20)); aus('abspann', knips('ende', null, 1000));
  aus('werkstatt', knips('werkstatt', undefined, 10, (q) => q.laden(g.HOEHLEN[12])));
  for (const [n, nr, t] of [['bild-wiese', 4, 26], ['bild-stollen', 8, 22], ['bild-pilze', 17, 40], ['bild-wasser', 18, 48]]) aus(n, spiel(nr, t));
}
