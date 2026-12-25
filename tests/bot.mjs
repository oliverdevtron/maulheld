// Der Lösungssucher. Er spielt mit den echten Regeln: von Kristall zu Kristall per Breitensuche, die Reihenfolge würfelt er.
export const wuerfel = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
function schluessel(g, w) {   // gleiche Lage, wenn Bodo, alles Lose, die Tiere, Balken und Pilze gleich stehen. Gegrabene Gänge zählen nicht.
  let a = 0x811c9dc5 ^ w.p, b = 0x9e3779b9 ^ (w.balken * 7919 + w.pegel * 131 + w.stemm * 17 + w.zahl.graben * 101), tiere = false;
  for (let i = w.b; i < w.n - w.b; i++) { const t = w.typ[i]; if (t < 3 || t === 5 || t === 8 || t === 15) continue; if (t >= 10 && t <= 14) tiere = true; const v = (i << 12) ^ (t << 8) ^ (w.z[i] << 6) ^ w.u[i]; a = Math.imul(a ^ v, 0x01000193); b = Math.imul(b ^ v, 0x5bd1e995) ^ (b >>> 13); }
  const phase = (tiere ? w.t & 3 : 0) + (w.pilze ? (w.t & 7) * 4 : 0) + (w.luft < 14 ? w.luft * 32 : 0) + (tiere && w.laut >= 0 ? w.laut * 512 : 0);
  return (a >>> 0) * 1048576 + ((b ^ Math.imul(phase, 2654435761)) >>> 12);
}
function zuege(g, w, balken, ruht) {
  const z = [1, 2, 3, 4, 0], T = w.typ;
  for (let d = 1; d < 5; d++) { const j = w.p + g.wohin(w, d), t = T[j]; if (t === g.KRISTALL || (t === g.PILZ) || (t === g.ERDE && g.LOSE[T[j - w.b]])) z.push(4 + d); if (balken && w.balken > 0 && (t === g.LEER || t === g.ERDE || t === g.KRISTALL) && (g.LOSE[T[w.p - w.b]] || balken === 2)) z.push(8 + d); }
  if (ruht && w.anstieg && w.pegel > w.stand) z.push(99);                       // 99: abwarten, bis das Wasser eine Zeile höher steht
  return z;
}
function zieh(g, w, e) { if (e !== 99) return g.schritt(w, e); const p = w.pegel; let n = 0; do { g.schritt(w, 0); n++; } while (w.status === 'spiel' && w.pegel === p && n < 100); w.gewartet = n; return w; }
// Entfernung zum nächsten Ausgang, nur Fels zählt als Hindernis
function heimweg(g, h, ziel = (i) => h.karte[i] === 'X') {
  const n = h.b * h.h, D = new Int32Array(n).fill(999), Q = []; for (let i = 0; i < n; i++) if (ziel(i)) { D[i] = 0; Q.push(i); }
  for (let a = 0; a < Q.length; a++) { const i = Q[a], x = i % h.b; for (const j of [x ? i - 1 : -1, x < h.b - 1 ? i + 1 : -1, i - h.b, i + h.b]) if (j >= 0 && j < n && D[j] === 999 && h.karte[j] !== '#' && h.karte[j] !== 'P') { D[j] = D[i] + 1; Q.push(j); } }
  return D;
}
// Eine Etappe: alle Wege zum nächsten Fortschritt, kürzeste zuerst. Ist alles beisammen, geht es mit Blick auf den Ausgang heim (A*).
function etappe(g, start, o) {
  const da = new Set([schluessel(g, start)]), funde = [], orte = new Map(), stand = (w) => w.kristalle * 100 + (o.tier ? w.zahl.tier : 0), s0 = stand(start), fertig = start.kristalle >= o.ziel && !(o.tier && start.zahl.tier < o.tier);
  // o.rang(x, y): Welche Kristalle zuerst? Nur die mit dem kleinsten Rang zählen als Fortschritt.
  const ort = (i) => o.rang(i % start.b, (i / start.b) | 0); let vorn = 99; if (o.rang) for (let i = 0; i < start.n; i++) if (start.typ[i] === g.KRISTALL) vorn = Math.min(vorn, ort(i));
  const hin = fertig ? o.heim : o.rang ? heimweg(g, o.h, (i) => start.typ[i] === g.KRISTALL && ort(i) <= vorn) : null;
  const zaehlt = (w) => !o.rang || w.ev.some(([was, i]) => was === 'kristall' && ort(i) <= vorn);
  const F = [], rang = (w) => w.t - start.t + (hin ? 2 * hin[w.p] : 0), leg = (n) => { const r = rang(n.w); (F[r] ||= []).push(n); if (r < tief) tief = r; }; let tief = 0, zahl = 1; leg({ w: start, v: null, e: 0 });
  const kopf = new Map();
  while (tief < F.length && zahl < (fertig ? o.knoten * 2 : o.knoten) && funde.length < o.auswahl) {
    const L = F[tief], c = kopf.get(tief) || 0; if (!L || c >= L.length) { tief++; continue; } kopf.set(tief, c + 1);
    const k = L[c]; if (k.w.t >= o.maxT) continue;
    for (const e of zuege(g, k.w, o.balken ?? 1, !k.v || k.e === 99)) {
      const w = g.kopie(k.w); zieh(g, w, e); if (w.status === 'tot' || (o.verbot && o.verbot(w))) continue;
      if (w.status === 'gewonnen') { if (o.fertigOk(w)) return [{ w, v: k, e }]; continue; }
      const s = schluessel(g, w); if (da.has(s)) continue; da.add(s); const n = { w, v: k, e }; leg(n); zahl++;
      if (!fertig && stand(w) > s0 && zaehlt(w)) { const v = orte.get(w.p) || 0; if (v < 2 || w.zahl.gesetzt > start.zahl.gesetzt && v < 4 || w.zahl.tier > start.zahl.tier) { orte.set(w.p, v + 1); funde.push(n); } }
    }
  }
  return fertig ? [] : funde;
}
const spur = (n) => { const a = []; for (; n.v; n = n.v) if (n.e === 99) for (let i = n.w.gewartet; i--;) a.push(0); else a.push(n.e); return a.reverse(); };
export function loese(g, h, saat, opt = {}) {
  const r = wuerfel(saat), ziel = opt.alle ? (h.karte.split('*').length - 1) : h.ziel, o = { knoten: 6000, auswahl: 10, maxT: Math.min(h.zeit, opt.maxT || 1e9) - 1, fertigOk: () => true, ziel, h, heim: heimweg(g, h), ...opt };
  let stapel = [{ w: g.neueWelt(h), weg: [] }], versuche = 0;
  const ende = Date.now() + (opt.ms || 6000);
  while (stapel.length && versuche++ < (opt.versuche || 200) && Date.now() < ende) {
    const s = stapel[stapel.length - 1], F = s.f || (s.f = etappe(g, s.w, o)); if (!F.length) { stapel.pop(); if (stapel.length > 3 && r() < 0.3) stapel.length -= 2; continue; }
    const i = Math.min(F.length - 1, Math.floor(r() ** (opt.mut || 1.6) * F.length)), n = F.splice(i, 1)[0], weg = [...s.weg, ...spur(n)];
    if (n.w.status === 'gewonnen') return { weg, w: n.w };
    if (opt.merke) opt.merke(n.w);
    stapel.push({ w: n.w, weg });
  }
  return null;
}
// Betretene Felder und Reihenfolge der Kristalle einer Lösung
export function fussspur(g, h, weg) {
  const w = g.neueWelt(h), felder = new Set([w.p]), folge = [];
  for (const e of weg) { g.schritt(w, e); felder.add(w.p); for (const [was, i] of w.ev) if (was === 'kristall') folge.push(i); }
  return { felder, folge, w };
}
export function verschieden(a, b) { let n = 0; for (const i of a.felder) if (b.felder.has(i)) n++; return 1 - n / (a.felder.size + b.felder.size - n); }
