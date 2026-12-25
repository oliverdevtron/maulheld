// ─── Die Höhle zeichnen ──────────────────────────────────────────────────────
// Der Spielkern springt von Takt zu Takt. Hier wird dazwischen geglitten: f läuft von 0 bis 1 durch den laufenden Takt.
const farbeNah = (r, g, b) => { let best = 0, w = 1e9; for (let i = 0; i < WSBLAU; i++) { const h = PAL[i], d = (parseInt(h.slice(1, 3), 16) - r) ** 2 * 0.9 + (parseInt(h.slice(3, 5), 16) - g) ** 2 * 1.3 + (parseInt(h.slice(5, 7), 16) - b) ** 2; if (d < w) { w = d; best = i; } } return best; };
const mischTab = (ziel, k) => Uint8Array.from(PAL, (h) => { const q = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); return farbeNah(...q.map((v, i) => v * (1 - k) + ziel[i] * k)); });
const NASSTAB = mischTab([34, 120, 170], 0.5), FEUCHTTAB = mischTab([10, 40, 70], 0.42), DUNKELTAB = mischTab([10, 8, 16], 0.62);

// Bildzustand neben der Welt: wer kriecht gerade woher, welche Krümel fliegen
const neuesBild = (w) => ({ d: new Uint8Array(w.n), t: new Int32Array(w.n).fill(-99), alter: new Map(), kruemel: [], ruck: 0, pegel: w.pegel, kx: null, ky: 0 });
function bildTakt(w, v) {   // nach jedem schritt(): Bewegungen langsamer Tiere merken
  for (let i = 0; i < w.n; i++) if (w.m[i] && TIER[w.typ[i]]) { v.d[i] = w.m[i]; v.t[i] = w.t; }
  if (w.pilzneu && w.t % REGEL.pilz === 0) for (const i of w.pilzneu) v.alter.set(i, w.t);
}
function kruemel(v, i, b, n, farben, o = {}) { const x = (i % b) * K + K / 2, y = ((i / b) | 0) * K + K / 2; for (let k = 0; k < n && v.kruemel.length < 160; k++) v.kruemel.push({ x: x + rnd(12) - 6, y: y + rnd(12) - 6, vx: rnd(2) - 1, vy: -rnd(1.6) - 0.2, g: 0.09, t: 14 + rnd(16), c: farben[Math.floor(rnd(farben.length))], ...o }); }
function kruemelTakt(v) { for (const k of v.kruemel) { k.x += k.vx; k.y += k.vy; k.vy += k.g; k.t--; } v.kruemel = v.kruemel.filter((k) => k.t > 0); if (v.ruck > 0) v.ruck -= 0.5; }

const DX = [0, -1, 1, 0, 0], DY = [0, 0, 0, -1, 1];
function kamera(w, v, f, sofort) {
  const d = w.m[w.p], px0 = (w.p % w.b) * K - DX[d] * K * (1 - f), py0 = ((w.p / w.b) | 0) * K - DY[d] * K * (1 - f), hh = H - KOPF, bw = w.b * K, bh = w.h * K;
  const zx = bw <= W ? (bw - W) / 2 : clamp(px0 + K / 2 - W / 2, 0, bw - W), zy = bh <= hh ? (bh - hh) / 2 : clamp(py0 + K / 2 - hh / 2, 0, bh - hh);
  if (v.kx === null || sofort) { v.kx = zx; v.ky = zy; } v.kx += (zx - v.kx) * 0.14; v.ky += (zy - v.ky) * 0.14;
}
function dingKachel(w, i, g, t, rollt = 0) {
  const x = i % w.b, u = w.u[i];
  switch (w.typ[i]) {
    case STEIN: return steinKachel(Math.round((x + rollt) * 3.2 + ((i / w.b) | 0) * 5)); case KUGEL: return kugelKachel(Math.round((x + rollt) * 3.2)); case FASS: return fassKachel(Math.round((x + rollt) * 4));
    case KRISTALL: { const q = (t + i * 37) % 170; return kristallKachel(g, q < 12 ? 1 + ((q / 4) | 0) : 0); }
    case BALKEN: return balkenKachel(u); case PUMPE: return pumpeKachel(0);
    case ASSEL: return asselKachel(w.z[i], t >> 2); case SCHNECKE: return schneckeKachel(w.z[i], t >> 4); case FLEDER: return flederKachel(w.z[i], w.z[i] ? t >> 2 : t >> 5);
    case OLM: return olmKachel(w.m[i] || 2, t >> 3, w.laut >= 0 ? 1 : 0);
  }
  return null;
}
// opt: { g: Gegend, t: Bildzähler, bodo: Pose oder null, raster }
function maleWelt(w, v, f, opt) {
  const g = opt.g, t = opt.t, b = w.b, wackel = v.ruck > 0 ? Math.round(rnd(v.ruck) - v.ruck / 2) : 0, OX = -Math.round(v.kx), OY = KOPF - Math.round(v.ky) + wackel;
  bildVoll(); cy0 = KOPF; rect(0, KOPF, W, H - KOPF, SCHWARZ); ox = OX; oy = OY;
  const x0 = Math.max(0, Math.floor(-OX / K)), x1 = Math.min(b, Math.ceil((W - OX) / K)), y0 = Math.max(0, Math.floor((KOPF - OY) / K)), y1 = Math.min(w.h, Math.ceil((H - OY) / K)), bewegt = [], T = w.typ;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const i = y * b + x, c = T[i], X = x * K, Y = y * K, hv = hasch(x, y, 5);
    if (c === ERDE || c === FELS) {
      const fest1 = (j, aus) => (aus ? false : c === FELS ? T[j] !== FELS && T[j] !== AUSGANG : T[j] !== ERDE && T[j] !== FELS), m = (fest1(i - 1, x === 0) ? 1 : 0) | (fest1(i + 1, x === b - 1) ? 2 : 0) | (fest1(i - b, y === 0) ? 4 : 0) | (fest1(i + b, y === w.h - 1) ? 8 : 0);
      stempel(c === ERDE ? erdKachel(g, hv < 0.55 ? 0 : hv < 0.75 ? 1 : hv < 0.9 ? 2 : 3, m) : felsKachel(g, hv < 0.3 ? 0 : hv < 0.8 ? 1 : hv < 0.92 ? 2 : 3, m), X, Y); continue;
    }
    stempel(gangKachel(g, hv < 0.2 ? 1 : 0), X, Y); if (c === LEER) { if (y && (T[i - b] === ERDE || T[i - b] === FELS)) rect(X, Y, K, 2, FARBEN[g].gang[0]); continue; }
    if (c === AUSGANG) { stempel(ausgangKachel(g, w.kristalle >= w.ziel ? 1 : 0, w.kristalle >= w.ziel ? (t >> 3) & 1 : 0), X, Y); continue; }
    if (c === PILZ) { const a = v.alter.has(i) ? w.t - v.alter.get(i) : 9; stempel(pilzKachel((x + y) % 3, clamp(a, 0, 3)), X, Y); continue; }
    if (c === BODO) { bewegt.push([i, X, Y]); continue; }
    if (w.m[i] || (TIER[c] && v.d[i])) { bewegt.push([i, X, Y]); continue; }
    const q = LOSE[c] && w.z[i] === WACKELT ? Math.round(Math.sin(t * 1.6) * 1.3) : 0; stempel(dingKachel(w, i, g, t), X + q, Y);
  }
  for (const [i, X, Y] of bewegt) {
    const c = T[i]; let d = w.m[i], r = d ? 1 - f : 0;
    if (TIER[c]) { const dauer = c === SCHNECKE ? 3.6 : c === FLEDER && w.z[i] === 1 ? 1 : 1.8; d = v.d[i]; r = 1 - clamp((w.t - v.t[i] + f) / dauer, 0, 1); }
    const x = X - DX[d] * K * r, y = Y - DY[d] * K * r;
    if (c === BODO) { if (opt.bodo) bodo(x, y, opt.bodo); } else stempel(dingKachel(w, i, g, t, -DX[d] * r), x, y);
  }
  // Wasser: alles Offene wird blau, alles Feste feucht. Die Oberfläche schwappt.
  if (w.pegel < w.h || v.pegel < w.h) {
    v.pegel += clamp(w.pegel - v.pegel, -0.05, 0.05); const Y = v.pegel * K + OY; let yy = Math.max(KOPF, Math.round(Y));
    for (; yy < H; yy++) { const fy = Math.floor((yy - OY) / K); if (fy >= w.h) break; for (let x = x0; x < x1; x++) { const c = T[fy * b + x], tab = c === ERDE || c === FELS || c === AUSGANG ? FEUCHTTAB : NASSTAB; const a = Math.max(0, x * K + OX), e = Math.min(W, x * K + K + OX); for (let q = yy * W + a, z = yy * W + e; q < z; q++) fb[q] = tab[fb[q]]; } }
    const fy = Math.floor((Y - OY) / K + 0.01); if (fy < w.h && fy >= 0) for (let x = x0; x < x1; x++) { const c = T[fy * b + x]; if (c === ERDE || c === FELS || c === AUSGANG) continue; for (let q = 0; q < K; q++) { const s = Math.round(Math.sin((x * K + q) * 0.35 + t * 0.12) * 1); px(x * K + q, Y - OY + s, W4); px(x * K + q, Y - OY + s + 1, W3); } }
  }
  for (const k of v.kruemel) rect(k.x, k.y, k.gr || 2, k.gr || 2, k.c);
  bildVoll();
}
// Kleines Vorschaubild einer Karte: ein Farbklecks je Feld
function miniKarte(h, x, y, n, grau = false) {
  const F = FARBEN[h.gegend], f = { '.': F.erde[1], '#': F.fels[1], ' ': F.gang[0], 'O': G5, '*': F.kristall[2], 'X': Y2, '@': P1, 'H': H3, 'U': H2, 'P': R1, 'T': T2, 'S': P2, 'W': R0, '(': Y1, ')': Y1 };
  for (let i = 0; i < h.karte.length; i++) { let c = f[h.karte[i]] ?? H4; if (h.wasser && ((i / h.b) | 0) >= h.wasser[0]) c = NASSTAB[c]; rect(x + (i % h.b) * n, y + ((i / h.b) | 0) * n, n, n, grau ? DUNKELTAB[DUNKELTAB[c]] : c); }
}
