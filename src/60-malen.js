// ─── Felder und Dinge ────────────────────────────────────────────────────────
// Alle Kacheln werden beim ersten Gebrauch gezeichnet und dann als kleine Farbfelder wiederverwendet.
const NIX = 255, kachelCache = new Map();
const LEINWAND = new Uint8Array(W * H);
// Malt f auf eine leere Kachel (n × n) und merkt sich das Ergebnis. Der Ursprung liegt bei rand, rand.
function kachel(name, f, n = K, rand = 0) {
  let c = kachelCache.get(name); if (c) return c;
  LEINWAND.set(fb); const a = [ox, oy, cx0, cy0, cx1, cy1]; for (let y = 0; y < n; y++) fb.fill(NIX, y * W, y * W + n);
  ox = oy = rand; cx0 = cy0 = 0; cx1 = cy1 = n; f(); c = { n, rand, d: new Uint8Array(n * n) }; for (let y = 0; y < n; y++) c.d.set(fb.subarray(y * W, y * W + n), y * n);
  [ox, oy, cx0, cy0, cx1, cy1] = a; fb.set(LEINWAND); kachelCache.set(name, c); return c;
}
function stempel(c, x, y) {
  x = Math.round(x + ox) - c.rand; y = Math.round(y + oy) - c.rand; const n = c.n, x0 = Math.max(0, cx0 - x), x1 = Math.min(n, cx1 - x);
  for (let j = Math.max(0, cy0 - y), e = Math.min(n, cy1 - y); j < e; j++) { let q = (y + j) * W + x + x0; for (let i = x0; i < x1; i++, q++) { const f = c.d[j * n + i]; if (f !== NIX) fb[q] = f; } }
}
const hasch = (x, y, s = 0) => { let h = (x * 374761393 + y * 668265263 + s * 1274126177) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

// maske: 1 links, 2 rechts, 4 oben, 8 unten ist etwas anderes (dort bekommt die Kachel eine Kante)
function erdKachel(g, v, m) {
  return kachel(`e${g}.${v}.${m}`, () => {
    const E = FARBEN[g].erde; rect(0, 0, K, K, E[1]);
    for (let y = 0; y < K; y++) for (let x = 0; x < K; x++) { const r = hasch(x, y, v * 7 + 1), q = hasch((x + v * 3) >> 2, (y + v) >> 1, v + 40); if (q > 0.72) px(x, y, E[2]); else if (q < 0.2) px(x, y, E[0]); if (r > 0.95) px(x, y, E[3]); else if (r < 0.05) px(x, y, E[0]); }
    if (v === 1) { disc(6, 13, 2.2, E[0]); disc(6, 12.4, 1.8, E[3]); px(5, 12, E[4]); }                                          // Kiesel
    if (v === 2) { disc(14, 6, 1.6, E[0]); disc(14, 5.5, 1.2, E[3]); disc(4, 15, 1.2, E[3]); }
    if (v === 3 && g === 0) { line(2, 2, 8, 9, E[4]); line(8, 9, 7, 16, E[4]); line(8, 9, 14, 13, E[3]); line(5, 5, 11, 4, E[3]); }  // Würzelchen
    if (v === 3 && g === 1) { rect(3, 9, 9, 2, H1); rect(3, 9, 9, 1, H2); }                                                       // Holzsplitter
    if (v === 3 && g === 2) for (const [x, y] of [[5, 5], [12, 9], [7, 14]]) { px(x, y, T1); px(x + 1, y, T1); px(x, y - 1, T2); } // Pilzfäden
    if (v === 3 && g === 3) { disc(10, 10, 3.4, E[0]); disc(10, 10, 2.6, E[2]); disc(10.4, 10.2, 1.2, E[0]); }                     // Schneckenabdruck
    kante(m, E[4], E[3], E[0], FARBEN[g].gang[1]);
  });
}
function kante(m, hell, mittel, dunkel, hinter) {
  const Z = (n, s) => 1 + (hasch(n, s, 9) > 0.55 ? 1 : 0);
  for (let i = 0; i < K; i++) {
    if (m & 4) { const t = Z(i >> 1, 1) - 1; rect(i, 0, 1, t, hinter); px(i, t, hell); px(i, t + 1, mittel); }
    if (m & 8) { const t = Z(i >> 1, 2) - 1; px(i, K - 1 - t, dunkel); px(i, K - 2 - t, dunkel); if (t) rect(i, K - t, 1, t, hinter); }
    if (m & 1) { const t = Z(i >> 1, 3) - 1; rect(0, i, t, 1, hinter); px(t, i, mittel); }
    if (m & 2) { const t = Z(i >> 1, 4) - 1; px(K - 1 - t, i, dunkel); if (t) rect(K - t, i, t, 1, hinter); }
  }
  for (const [a, x, y, dx, dy] of [[5, 0, 0, 1, 1], [6, K - 1, 0, -1, 1], [9, 0, K - 1, 1, -1], [10, K - 1, K - 1, -1, -1]]) if ((m & a) === a) for (let j = 0; j < 4; j++) for (let i = 0; i < 4 - j; i++) px(x + dx * i, y + dy * j, i === 3 - j ? (dy > 0 ? mittel : dunkel) : hinter);
}
function felsKachel(g, v, m) {
  return kachel(`f${g}.${v}.${m}`, () => {
    const F = FARBEN[g].fels; rect(0, 0, K, K, F[1]);
    for (let y = 0; y < K; y++) for (let x = 0; x < K; x++) { const r = hasch(x, y, v + 90); if (r > 0.93) px(x, y, F[2]); else if (r < 0.06) px(x, y, F[0]); }
    // Bruchstein: zwei Reihen mit Fugen
    const s = v & 1 ? 5 : 12; rect(0, 9, K, 1, F[0]); rect(0, 19, K, 1, F[0]); rect(s, 0, 1, 9, F[0]); rect((s + 9) % K, 10, 1, 9, F[0]);
    rect(0, 0, K, 1, F[2]); rect(0, 10, K, 1, F[2]); rect(s, 0, 1, 1, F[0]); rect((s + 9) % K, 10, 1, 1, F[0]); rect(s + 1, 1, 1, 7, F[2]); rect(((s + 9) % K) + 1, 11, 1, 7, F[2]);
    if (v === 2) { line(3, 3, 7, 7, F[0]); px(8, 7, F[0]); } if (v === 3) { disc(14, 14, 1.5, F[0]); px(14, 14, F[2]); }
    kante(m, F[3], F[2], F[0], FARBEN[g].gang[1]);
  });
}
const gangKachel = (g, v) => kachel(`g${g}.${v}`, () => { const G = FARBEN[g].gang; rect(0, 0, K, K, G[1]); for (let y = 0; y < K; y++) for (let x = 0; x < K; x++) { const q = hasch((x + v * 5) >> 2, (y + v * 3) >> 2, v + 3); if (q > 0.74) px(x, y, G[2]); else if (q < 0.25) px(x, y, G[0]); } if (v === 1) { line(4, 6, 9, 8, G[2]); line(9, 8, 14, 5, G[2]); } });

// Kugel mit Licht von links oben; n Stufen aus f, dunkel nach hell. Die Oberfläche dreht sich mit w.
function kugel(cx, cy, r, f, w, krater) {
  for (let y = -Math.ceil(r); y <= r; y++) for (let x = -Math.ceil(r); x <= r; x++) {
    const q = (x * x + y * y) / (r * r); if (q > 1) continue;
    const l = (-x * 0.55 - y * 0.75) / r * 0.75 + Math.sqrt(1 - q) * 0.62, d = (BAYER[((y + 32) & 3) * 4 + ((x + 32) & 3)] - 7.5) / 60; let s = clamp(Math.floor((l + d + 0.42) * f.length * 0.78), 0, f.length - 1);
    if (krater) { const c = Math.cos(w), n = Math.sin(w), u = (x * c + y * n) / r, v = (-x * n + y * c) / r, k = krater(u, v); s = clamp(s + k, 0, f.length - 1); }
    px(cx + x, cy + y, f[s]);
  }
}
const STEINF = [G1, G2, G3, G4, G5, WEISS];
const furche = (u, v) => (Math.abs(v - 0.35 * Math.sin(u * 3 + 0.6)) < 0.075 && u > -0.75 && u < 0.45 ? -2 : (u - 0.42) ** 2 + (v + 0.42) ** 2 < 0.035 ? -1 : (u + 0.4) ** 2 + (v - 0.55) ** 2 < 0.03 ? -1 : 0);
const steinKachel = (dreh = 0) => kachel('stein' + (dreh & 15), () => { disc(9.5, 9.5, 9.6, SCHWARZ); kugel(9.5, 9.5, 8.6, STEINF, (dreh & 15) * Math.PI / 8, furche); });
const kugelKachel = (dreh = 0) => kachel('assel' + (dreh & 15), () => { disc(9.5, 9.5, 9, SCHWARZ); kugel(9.5, 9.5, 8, [F0, F1, H1, H2, H3, H4], (dreh & 15) * Math.PI / 8, (u, v) => (Math.abs(((u * 2.6 + 10) % 1) - 0.5) < 0.12 ? -2 : 0)); });
const fassKachel = (dreh = 0) => kachel('fass' + (dreh & 15), () => {
  rect(3, 1, 14, 18, SCHWARZ); rect(2, 4, 16, 12, SCHWARZ); for (let y = 2; y < 18; y++) { const b = 5.6 + 1.9 * Math.sin((y - 1) / 18 * Math.PI); for (let x = -Math.round(b); x < b; x++) { const l = (x + b) / (2 * b), s = (x + 40) % 4 === 0 ? 0 : l < 0.2 ? 2 : l < 0.5 ? 3 : l < 0.8 ? 2 : 1; px(10 + x, y, [H0, H1, H2, H3][s]); } }
  for (const y of [5, 14]) { const b = 7; rect(10 - b, y, b * 2, 2, G2); rect(10 - b + 2, y, 5, 1, G5); } if (dreh & 4) disc(10, 10, 1.5, H0);
});
const kristallKachel = (g, blitz = 0) => kachel(`k${g}.${blitz}`, () => {
  const C = FARBEN[g].kristall, A = [[10, 1], [17, 7], [14, 17], [6, 17], [3, 7]], M = [10, 9];
  poly([[10, -0.5], [18.5, 7], [15, 18.6], [5, 18.6], [1.5, 7]], SCHWARZ);
  poly([A[4], A[0], M], C[2]); poly([A[0], A[1], M], C[1]); poly([A[1], A[2], M], C[0]); poly([A[2], A[3], M], C[1]); poly([A[3], A[4], M], C[2]);
  poly([[10, 5], [13, 8], [10, 12], [7, 8]], C[2]); poly([[10, 5], [10, 12], [7, 8]], C[3]); line(3, 7, 10, 1, C[3]); line(10, 1, 17, 7, C[2]);
  if (blitz) { const [x, y] = [[6, 5], [14, 6], [12, 14]][blitz - 1]; rect(x - 3, y, 7, 1, C[3]); rect(x, y - 3, 1, 7, C[3]); rect(x - 1, y - 1, 3, 3, WEISS); }
});
const balkenKachel = (u = 0) => kachel('balken' + (u > 9 ? 1 : u > 4 ? 2 : u > 0 ? 3 : 0), () => {
  const k = u > 9 ? 1 : u > 4 ? 2 : u > 0 ? 3 : 0;
  rect(1, 0, 18, 5, SCHWARZ); rect(2, 1, 16, 3, H2); rect(2, 1, 16, 1, H4); rect(6, 4, 8, 16, SCHWARZ); rect(7, 5, 6, 15, H2); rect(7, 5, 2, 15, H3); rect(12, 5, 1, 15, H1); rect(10, 7, 1, 11, H1); poly([[3, 5], [6, 5], [6, 9]], H1); poly([[13, 5], [17, 5], [13, 9]], H1);
  if (k) line(7, 12, 12, 10, SCHWARZ); if (k > 1) { line(7, 13, 10, 15, SCHWARZ); line(9, 5, 11, 10, SCHWARZ); px(13, 11, H4); } if (k > 2) { line(8, 8, 12, 14, SCHWARZ); line(7, 16, 12, 17, SCHWARZ); rect(4, 13, 2, 1, H4); rect(14, 15, 2, 1, H4); line(3, 1, 6, 3, SCHWARZ); line(13, 3, 16, 1, SCHWARZ); }
});
const pilzKachel = (v, gross = 3) => kachel(`p${v}.${gross}`, () => {
  const k = [0.4, 0.65, 0.85, 1][gross], y = 19 - 11 * k, r = 8.6 * k, x = 10 + (v - 1); rect(x - 2 * k - 1, y, 4 * k + 2, 19 - y + 1, SCHWARZ); rect(x - 2 * k, y, 4 * k, 19 - y, T3); rect(x + 1 * k, y, 1 * k, 19 - y, T2);
  const hut = (d, f) => { for (let j = -Math.ceil(r + d); j <= 1 + d; j++) for (let i = -Math.ceil(r + d); i <= r + d; i++) if (i * i / ((r + d) ** 2) + j * j / ((r * 0.88 + d) ** 2) <= 1) px(x + i, y + j, typeof f === 'function' ? f(i / r, j / r) : f); };
  hut(1.2, SCHWARZ); hut(0, (i, j) => (j > -0.08 ? T0 : i + j < -0.75 ? T3 : i + j < -0.1 ? T2 : i < 0.55 ? T1 : T0)); if (gross > 1) for (const [a, b] of [[-3, -4], [3, -5], [5, -2], [-6, -1]]) { disc(x + a * k, y + b * k, 1.2 * k, T3); }
});
const pumpeKachel = (hub = 0) => kachel('pumpe' + hub, () => { rect(5, 6, 8, 14, SCHWARZ); rect(6, 7, 6, 13, R1); rect(6, 7, 2, 13, R2); rect(11, 7, 1, 13, R0); rect(4, 17, 12, 3, SCHWARZ); rect(5, 18, 10, 2, G3); rect(12, 9, 6, 3, SCHWARZ); rect(12, 10, 5, 1, G4); rect(16, 11, 2, 3, G3); const h = hub ? 3 : 0; line(9, 5, 2, 1 + h * 3, SCHWARZ); line(9, 4, 2, h * 3, G5); line(9, 3, 2, h * 3 - 1, G4); rect(7, 3, 5, 4, G2); rect(8, 4, 2, 1, G5); });
function ausgangKachel(g, auf, t) {
  return kachel(`x${g}.${auf}.${t}`, () => {
    const F = FARBEN[g].fels; rect(0, 0, K, K, F[1]); for (let i = 0; i < 9; i++) { const a = Math.PI * (1 + i / 8), x = 10 + Math.cos(a) * 9, y = 10 + Math.sin(a) * 8; disc(x, y, 2.3, SCHWARZ); disc(x, y, 1.8, i & 1 ? F[2] : F[3]); } rect(0, 10, 3, 10, F[2]); rect(17, 10, 3, 10, F[2]);
    disc(10, 10, 6.6, SCHWARZ); rect(3, 10, 14, 10, SCHWARZ);
    if (auf) { disc(10, 10, 6, Y1); rect(4, 10, 12, 10, Y1); disc(10, 11, 4.6 + (t & 1), Y2); rect(6, 11, 8, 9, Y2); disc(10, 12, 2.6 + (t & 1), Y3); rect(8, 12, 4, 8, Y3); for (let i = 0; i < 4; i++) rect(5 + i, 18 - i * 3, 10 - i * 2, 1, Y0); }
    else { disc(10, 10, 6, H1); rect(4, 10, 12, 10, H1); for (const x of [6, 10, 13]) rect(x, 5, 1, 15, H0); rect(4, 9, 12, 1, H2); rect(4, 15, 12, 1, H2); disc(13, 13, 1.3, Y1); }
  });
}
// ── Höhlentiere ──
const asselKachel = (d, t) => kachel(`a${d}.${t & 3}`, () => {
  const q = (u, v, r, f) => { const [x, y] = d === 1 ? [-u, v] : d === 2 ? [u, v] : d === 3 ? [v, -u] : [-v, u]; disc(9.5 + x, 9.5 + y, r, f); };
  for (let i = 0; i < 5; i++) { const s = ((i + t) & 1 ? 1.6 : -0.6); q(-6 + i * 3, 6.6 + s * 0.4, 1, F1); q(-6 + i * 3 + s, 8.2, 0.9, F0); }
  for (let i = 0; i < 5; i++) q(-6 + i * 2.9, 1 + (i === 0 || i === 4 ? 1 : 0), 5.2 - Math.abs(i - 2) * 0.7, SCHWARZ);
  for (let i = 0; i < 5; i++) { const r = 4.3 - Math.abs(i - 2) * 0.7, y = 1 + (i === 0 || i === 4 ? 1 : 0); q(-6 + i * 2.9, y, r, i & 1 ? H1 : H2); q(-6.3 + i * 2.9, y - 1.4, r * 0.45, H4); }
  q(7.8, 1, 2.6, SCHWARZ); q(7.6, 1, 2, H3); q(8.4, 0, 0.9, WEISS); q(8.8, 0, 0.4, SCHWARZ); q(9.6, -2.6, 0.6, H3); q(9, -1.8, 0.6, H3);
});
const schneckeKachel = (d, t) => kachel(`s${d}.${t & 3}`, () => {
  const s = d === 1 ? -1 : 1, X = (u) => 9.5 + s * u, e = [0, 0.7, 1.2, 0.7][t & 3];
  limb(X(-7.5), 17, X(5 + e), 17, 2.6, 2.6, SCHWARZ); limb(X(5 + e), 16, X(7 + e), 11, 2.8, 2.8, SCHWARZ); limb(X(-7.5), 17.4, X(5 + e), 17, 1.6, 2, P1); limb(X(5 + e), 16, X(7 + e), 11.4, 2, 2, P1); limb(X(-6), 16.6, X(4), 16.4, 0.6, 0.6, P2);
  for (const q of [0, 2.6]) { line(X(6.4 + e + q * 0.6), 10, X(6.6 + e + q), 6, P1); disc(X(6.6 + e + q), 5.6, 1.1, WEISS); px(X(7 + e + q), 5.6, SCHWARZ); }
  disc(X(-1.5), 9.5, 7.4, SCHWARZ); disc(X(-1.5), 9.5, 6.5, Y0); disc(X(-1.8), 9, 5.2, Y1); disc(X(-1.5), 9.6, 3.9, Y0); disc(X(-1.6), 9.2, 2.8, Y2); disc(X(-1.4), 9.6, 1.3, Y0); disc(X(-3.8), 6, 1, Y3);
});
const flederKachel = (z, t) => kachel(`w${z}.${t & 3}`, () => {
  if (z === 0) { limb(9.5, 3, 9.5, 12, 4.6, 5.4, SCHWARZ); limb(9.5, 3, 9.5, 12, 3.6, 4.4, G4); limb(6.5, 3, 7.6, 14, 2.4, 1.8, G3); limb(12.5, 3, 11.4, 14, 2.4, 1.8, G3); disc(9.5, 13.5, 4, SCHWARZ); disc(9.5, 13.3, 3.2, G4); poly([[6, 14], [7, 19], [9, 16]], G4); poly([[13, 14], [12, 19], [10, 16]], G4); rect(7, 1, 1, 3, P1); rect(11, 1, 1, 3, P1); rect(7, 13, 2, 1, SCHWARZ); rect(11, 13, 2, 1, SCHWARZ); if (t & 2) px(9, 11, P1); return; }
  const f = [-5, -2, 2, -2][t & 3], k = z === 1 ? 2 : 0; for (const s of [-1, 1]) { poly([[9.5, 8], [9.5 + s * 5, 6 + f * 0.6], [9.5 + s * 10, 8 + f], [9.5 + s * 7, 12 + f * 0.3], [9.5 + s * 3, 13]], SCHWARZ); poly([[9.5, 9], [9.5 + s * 5, 7 + f * 0.6], [9.5 + s * 9, 8.6 + f], [9.5 + s * 6, 11 + f * 0.3], [9.5 + s * 3, 12]], R0); line(9.5, 9, 9.5 + s * 9, 8 + f, G3); }
  poly([[5, 9], [5, 2], [9, 6]], SCHWARZ); poly([[14, 9], [14, 2], [10, 6]], SCHWARZ); disc(9.5, 10.5, 5, SCHWARZ); disc(9.5, 10.5, 4.1, G3); disc(8.6, 9.6, 2, G4); poly([[6, 8], [6, 4], [8.4, 6.6]], P0); poly([[13, 8], [13, 4], [10.6, 6.6]], P0); disc(7.6, 10, 1.4, WEISS); disc(11.4, 10, 1.4, WEISS); px(8, 10, SCHWARZ); px(11, 10, SCHWARZ); rect(7, 13, 5, k ? 3 : 1, SCHWARZ); if (k) rect(8, 14, 3, 1, R1); px(7, 13, WEISS); px(11, 13, WEISS);
});
const olmKachel = (d, t, wach) => kachel(`o${d}.${t & 3}.${wach}`, () => {
  const q = (u, v) => (d === 1 ? [9.5 - u, 11 + v] : d === 3 ? [9.5 + v, 9.5 - u] : d === 4 ? [9.5 - v, 9.5 + u] : [9.5 + u, 11 + v]), w = (u) => Math.sin(u * 0.55 + (t & 3) * Math.PI / 2) * 1.7;
  const L = (a, b, r, s, f) => { const [x, y] = a, [m, n] = b; limb(...q(x, y), ...q(m, n), r, s, f); };
  for (const [r, f] of [[1, SCHWARZ], [0, P1]]) { for (let u = -9; u < 5; u += 2) L([u, w(u)], [u + 2, w(u + 2)], 1.4 + (u + 9) * 0.13 + r, 1.6 + (u + 9) * 0.13 + r, f); L([5, w(5)], [7, 0], 3.2 + r, 2.6 + r, f); }
  for (let u = -7; u < 5; u += 2) L([u, w(u) - 0.8], [u + 2, w(u + 2) - 0.8], 0.8, 0.8, P2); L([-4, 3], [-5, 5.4], 0.8, 0.8, P0); L([3, 3], [2, 5.6], 0.8, 0.8, P0);
  for (const i of [0, 1, 2]) { L([3.5 - i * 0.8, -2.6], [1.5 - i * 1.8, -5.6 + i], 0.9, 0.7, R1); } if (wach) { L([8.6, 1.4], [6, 1.8], 0.5, 0.5, R0); L([6.8, -3.5], [6.8, -3.5], 0.7, 0.7, P0); } else L([6, 1.2], [8.4, 0.9], 0.5, 0.5, P0);
});
