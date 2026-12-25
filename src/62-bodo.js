// ─── Bodo ────────────────────────────────────────────────────────────────────
// Ein Maulwurf aus Kreisen und Kapseln, in jeder Größe zeichenbar. (x, y) ist die linke obere Ecke seines Feldes, s die Vergrößerung.
// art: steht, geht, hoch, runter, grab, schieb, zu (Augen zu), knie (weiche Knie), traegt, taucht, um, jubel, sitzt, denkt
function bodo(x, y, { art = 'steht', blick = 2, t = 0, s = 1, schau = 0, blinzel = false } = {}) {
  const sp = blick === 1 ? -1 : 1, X = (u) => x + (sp > 0 ? u : 20 - u) * s - 0.5, Y = (v) => y + v * s - 0.5;
  const D = (u, v, r, c) => disc(X(u), Y(v), r * s, c), L = (a, b, c, d, r, q, f) => limb(X(a), Y(b), X(c), Y(d), r * s, q * s, f), Q = (u, v, a, b, c) => ellipse(X(u), Y(v), a * s, b * s, c);
  const P = (p, c) => poly(p.map(([u, v]) => [X(u), Y(v)]), c), bahn = Math.floor(t) & 3, auf = [0, 1, 0, -1][bahn];
  const hand = (u, v, w = 0) => { D(u, v, 2.5, P1); D(u - 0.6, v - 0.7, 1.2, P2); for (const i of [-1.4, 0, 1.4]) D(u + i * Math.cos(w) + Math.sin(w) * 2.2, v + 2.2 * Math.cos(w) - i * Math.sin(w), 0.62, WEISS); };
  const helm = (u, v, licht = true) => { for (let j = -5; j <= 0; j += 1 / s) { const b = 5.9 * Math.sqrt(1 - (j / 5.4) ** 2); rect(X(u) - b * s, Y(v + j), b * 2 * s, 1, j < -3.6 ? Y3 : j < -1.4 ? Y2 : Y1); } L(u - 6.4, v + 0.6, u + 6.4, v + 0.6, 0.9, 0.9, Y1); L(u - 6, v + 0.2, u + 4, v + 0.2, 0.35, 0.35, Y3); };
  const lampe = (u, v) => { D(u, v, 2, G2); D(u, v, 1.4, Y3); D(u - 0.3, v - 0.4, 0.6, WEISS); };
  const auge = (u, v, dx = 0, dy = 0, r = 1.7) => { D(u, v, r, WEISS); D(u + dx, v + dy, 0.85, SCHWARZ); };
  const male = {
    vorn(o = {}) {
      const { hl = [3.6, 13.4], hr = [16.4, 13.4], b1 = 7, b2 = 13, ky = 0, wl = 0, wr = 0, mund = 0, backen = 0, dx = 0, dy = 0, vorneHand = false, augen = 1 } = o;
      Q(b1, 18.6, 2.2, 1.2, P0); Q(b2, 18.6, 2.2, 1.2, P0); if (!vorneHand) { hand(...hl, wl); hand(...hr, wr); }
      Q(10, 13.4 + ky, 6.4, 5.4, F2); Q(10, 9.4 + ky, 6 + backen * 0.6, 5.2, F2); Q(7.6, 11 + ky, 2.6, 5, F3); Q(10, 15 + ky, 3.8, 3.2, F4);
      L(5, 12.9 + ky, 15, 12.9 + ky, 1.1, 1.1, R1); L(5.4, 12.5 + ky, 11, 12.5 + ky, 0.4, 0.4, R2);
      if (backen) { D(5.4, 10.6 + ky, 2.4, F3); D(14.6, 10.6 + ky, 2.4, F3); }
      if (augen) { if (blinzel) { L(6.6, 7.9 + ky, 8.4, 7.9 + ky, 0.4, 0.4, F0); L(11.6, 7.9 + ky, 13.4, 7.9 + ky, 0.4, 0.4, F0); } else { auge(7.4, 7.7 + ky, dx, dy); auge(12.6, 7.7 + ky, dx, dy); } }
      D(10, 10.2 + ky, 2.3, P1); D(9.4, 9.5 + ky, 1, P2); if (mund === 1) L(8.6, 12.4 + ky, 11.4, 12.4 + ky, 0.5, 0.5, F0); if (mund === 2) { Q(10, 12.8 + ky, 2.2, 1.1, F0); L(8.6, 12.5 + ky, 11.4, 12.5 + ky, 0.35, 0.35, WEISS); } if (mund === 3) { Q(10, 13 + ky, 1.9, 1.7, R0); }
      helm(10, 5.1 + ky); lampe(10, 3.2 + ky); if (vorneHand) { hand(...hl, wl); hand(...hr, wr); }
    },
    seite(o = {}) {
      const { h1 = [14, 15.6], h2 = [6, 16], w1 = 0, w2 = 0, f1 = 0, f2 = 0, nick = 0, augeZu = blinzel } = o;
      hand(...h2, w2); Q(6 + f1, 18.6, 2.3, 1.2, P0); Q(11 + f2, 18.6, 2.3, 1.2, P0);
      Q(8, 13.2, 6.2, 5.2, F2); D(10.6, 9.6 + nick, 5.4, F2); L(12, 10.8 + nick, 17.2, 11.6 + nick, 3.3, 1.7, F2); Q(7, 11.6, 4, 3.6, F3); Q(9, 15.4, 4.4, 2.8, F4); L(4.6, 12.7, 13, 13, 1.1, 1.1, R1); L(4, 13, 1.6, 14.4 - auf * 0.8, 1, 0.8, R1); L(5, 12.3, 11, 12.5, 0.4, 0.4, R2);
      D(18, 11.2 + nick, 1.7, P1); D(17.6, 10.7 + nick, 0.7, P2); if (augeZu) L(11.8, 8.2 + nick, 14, 8.2 + nick, 0.4, 0.4, F0); else auge(12.8, 8 + nick, 0.6, 0); helm(10.4, 5.4 + nick); lampe(14.4, 3.6 + nick); hand(...h1, w1);
    },
    rueck(o = {}) { const { hl = [4, 7], hr = [16, 11] } = o; Q(7, 18.4, 2.2, 1.3, P0); Q(13, 18.4, 2.2, 1.3, P0); hand(...hl, Math.PI); hand(...hr, Math.PI); Q(10, 13.2, 6.4, 5.6, F2); Q(10, 9.4, 6, 5, F2); Q(8, 12, 3, 5, F3); L(5, 12.6, 15, 12.6, 1.1, 1.1, R1); L(8, 13, 7, 16, 0.9, 0.7, R1); D(10, 18.2, 1.1, F1); helm(10, 6.2); },
    um() { const z = Math.sin(t * 0.3) * 0.4; Q(10, 15.6, 7.6, 3.6, F2); Q(10, 14.6, 5, 2.4, F4); L(12.6, 12.6, 12.8, 17, 1.1, 1.1, R1); D(15.8, 14.8, 3.9, F2); hand(7, 11.6, Math.PI * 0.9); hand(11, 11.2 + z, Math.PI * 1.1); D(17.6, 13, 1.5, P1); for (const [u, v] of [[14.4, 13.4]]) { L(u - 1, v - 1, u + 1, v + 1, 0.4, 0.4, F0); L(u + 1, v - 1, u - 1, v + 1, 0.4, 0.4, F0); } Q(2.6, 13.4, 1.4, 2.2, P0); Q(2.6, 17, 1.4, 2.2, P0); },
  };
  const w = Math.sin(t * 1.9) * 0.9, f = {
    steht: () => male.vorn({ dx: schau * 0.7 }),
    geht: () => male.seite({ h1: [14 + auf * 1.8, 15.4], h2: [6 - auf * 1.8, 15.8], f1: auf * 2, f2: -auf * 2, nick: bahn & 1 ? 0.5 : 0 }),
    grab: () => male.seite({ h1: [17.4, 13 + auf * 2.4], h2: [15.6, 13.6 - auf * 2.4], w1: Math.PI / 2, w2: Math.PI / 2, f1: auf, f2: -auf, nick: bahn & 1 ? 0.6 : 0 }),
    schieb: () => male.seite({ h1: [18, 12.6], h2: [17.4, 15.4], w1: Math.PI / 2, w2: Math.PI / 2, f1: -2 + auf, f2: -1 - auf, nick: 1.2, augeZu: true }),
    hoch: () => male.rueck({ hl: [4, 7 + auf * 2.4], hr: [16, 7 - auf * 2.4] }),
    runter: () => male.vorn({ hl: [4.4, 16.4 + auf * 1.6], hr: [15.6, 16.4 - auf * 1.6], dy: 0.8 }),
    zu: () => male.vorn({ hl: [7, 8.4 + w * 0.2], hr: [13, 8.4 - w * 0.2], wl: Math.PI, wr: Math.PI, vorneHand: true, augen: 0, mund: 1, b1: 8, b2: 12 }),
    knie: () => male.vorn({ b1: 8 + w * 1.4, b2: 12 - w * 1.4, ky: Math.abs(w) * 0.7, hl: [5.4, 12.6 + w * 0.4], hr: [14.6, 12.6 - w * 0.4], wl: Math.PI, wr: Math.PI, vorneHand: true, mund: 2, dy: 0.9 }),
    traegt: () => male.vorn({ hl: [4.4, 3.4], hr: [15.6, 3.4], wl: Math.PI, wr: Math.PI, ky: 0.8, mund: 1, dy: -0.8, b1: 6, b2: 14, vorneHand: true }),
    taucht: () => male.vorn({ hl: [3.4, 11 + auf * 2.4], hr: [16.6, 11 - auf * 2.4], wl: 1, wr: -1, backen: 1, dy: -0.4 }),
    jubel: () => male.vorn({ hl: [3.8, 6 + auf * 1.4], hr: [16.2, 6 - auf * 1.4], wl: Math.PI, wr: Math.PI, mund: 3, ky: bahn & 1 ? -0.8 : 0 }),
    sitzt: () => male.vorn({ hl: [7, 14.4], hr: [13, 14.4 + (Math.sin(t * 0.5) > 0 ? 0.6 : 0)], wl: 0.6, wr: -0.6, vorneHand: true, b1: 5, b2: 15, ky: 0.6, dy: 0.7, dx: Math.sin(t * 0.12) }),
    denkt: () => male.vorn({ hr: [12.6, 12.8], wr: Math.PI, vorneHand: true, dx: Math.sin(t * 0.2), dy: -0.8 }),
    um: () => male.um(),
  }[art] || male.vorn;
  umriss(f); if (s > 2.5) { /* größere Figuren bekommen eine kräftigere Kontur */ zwang = SCHWARZ; const a = ox, b = oy; for (const [i, j] of [[-2, 0], [2, 0], [0, -2], [0, 2], [-1, 1], [1, 1], [1, -1], [-1, -1]]) { ox = a + i; oy = b + j; f(); } zwang = -1; ox = a; oy = b; f(); }
  if (art === 'zu' || art === 'knie') for (let i = 0; i < 2; i++) { const q = ((t * 0.6 + i * 5) % 10) / 10; rect(X(i ? 18.4 : 1.4), Y(5 + q * 5), Math.max(1, s), Math.max(1, s * 1.5), q > 0.8 ? W2 : W3); }
  if (art === 'um') for (let i = 0; i < 3; i++) { const a = t * 0.25 + i * 2.1; const u = X(14 + Math.cos(a) * 5), v = Y(8 + Math.sin(a) * 1.8); rect(u - s, v, 3 * s, s, Y2); rect(u, v - s, s, 3 * s, Y2); }
  if (art === 'taucht') for (let i = 0; i < 3; i++) { const q = ((t * 0.35 + i * 3.3) % 10); disc(X(16 + Math.sin(q) * 1.2), Y(6 - q), (0.6 + i * 0.3) * s, W4); }
  if (art === 'sitzt') { const u = X(10), v = Y(13.6); rect(u - 4 * s, v, 8 * s, 3 * s, SCHWARZ); rect(u - 3.5 * s, v + 0.5 * s, 7 * s, 2 * s, GR2); line(u - 5 * s, v - 2 * s, u + 1 * s, v + 1 * s, G5); line(u + 5 * s, v - 2 * s, u - 1 * s, v + 1 * s, G5); }   // er strickt
}
