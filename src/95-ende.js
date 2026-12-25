// ─── Abspann ─────────────────────────────────────────────────────────────────
// Abends im Wurzelkeller. Alle warten darauf, dass er erzählt.
const ENDTEXT = [[60, 'edda', 'UND? WIE WAR ES DA UNTEN?'], [260, 'bodo', '. . .'], [420, 'bodo', 'ACH.'], [560, 'bodo', 'GANZ SCHÖN DUNKEL.'], [760, 'edda', 'UND SONST?'], [920, 'bodo', 'ICH HATTE ANGST.'], [1120, '', 'NIEMAND HAT GELACHT.'], [1290, 'edda', 'SETZ DICH. ES GIBT SUPPE.']];
const ABSPANN = [['MAULHELD', ''], ['IDEE UND RICHTUNG', 'OLIVER WISSMANN'], ['CODE, BILD UND KLANG', 'ASTRA'], ['24 HÖHLEN NACHGERECHNET', 'EIN SEHR GEDULDIGER LÖSER'], ['PILZREGELN', 'NACH JOHN CONWAY'], ['STEINE', 'FALLEN VON ALLEIN'], ['', 'DIE NÄCHSTE HÖHLE BAUST DU.']];
Szenen.ende = {
  start(r) { this.r = r; this.t = 0; this.ph = 0; Ton.musik('abspann'); },
  schritt() {
    this.t++; const w = E.weiter() || E.n('esc'); if (this.ph === 0) { if ((w && this.t > 30) || this.t > 1520) { this.ph = 1; this.t = 0; } else if (ENDTEXT.some(([a]) => a === this.t)) Ton.fxAb('klick'); }
    else if ((w && this.t > 30) || this.t > ABSPANN.length * 170 + 200) { if (this.r) los('vorbei', { punkte: this.r.punkte, hoehle: 25, grad: this.r.grad }); else los('titel'); }
  },
  male() { if (this.ph) this.rolle(); else this.keller(); },
  keller() {
    grund(0); const t = this.t, F = FARBEN[0]; for (let i = 0; i < 7; i++) line(30 + i * 70, 12, 20 + i * 70 + fest(i) * 40, 40 + fest(i + 5) * 40, F.erde[3]);
    for (let j = -60; j < 60; j++) for (let i = -110; i < 110; i++) { const d = Math.sqrt(i * i * 0.35 + j * j) + BAYER[((j & 3) << 2) + (i & 3)]; if (d < 50 + Math.sin(t * 0.06) * 2) px(240 + i, 92 + j, F.gang[2]); }
    rect(238, 12, 2, 66, G2); disc(239, 84, 8, SCHWARZ); disc(239, 84, 6.4, Y1); disc(239, 84, 4.4, Y3);
    rect(0, 244, W, 76, F.erde[0]); rect(0, 244, W, 2, F.erde[2]); bodo(118, 156, { s: 4, art: t > 1290 ? 'sitzt' : 'steht', t: t * 0.1, blinzel: t % 100 < 6, schau: t < 900 ? 1 : 0 }); edda(284, 156, true); stempel(asselKachel(1, 0), 396, 224); stempel(schneckeKachel(1, t >> 5), 424, 224); stempel(olmKachel(1, t >> 5, 1), 56, 222); if (t % 260 < 200) stempel(flederKachel(0, t >> 5), 330, 12);
    rect(92, 224, 296, 8, SCHWARZ); rect(93, 225, 294, 5, H2); rect(93, 225, 294, 1, H4); rect(120, 232, 8, 26, H1); rect(352, 232, 8, 26, H1); for (const x of [180, 300]) { ellipse(x, 222, 9, 4, SCHWARZ); ellipse(x, 221, 8, 3, R1); if (t > 1290) for (let i = 0; i < 3; i++) { const q = (t * 0.3 + i * 9) % 26; px(x - 3 + i * 3 + Math.sin(q * 0.5) * 2, 216 - q, G5); } }
    let z = null; for (const e of ENDTEXT) if (t >= e[0]) z = e; if (z) { const s = z[2].slice(0, Math.floor((t - z[0]) / 2.5)); text(s, z[1] === 'bodo' ? 60 : z[1] === 'edda' ? 240 : 150, 280, z[1] === 'bodo' ? Y3 : z[1] === 'edda' ? GR3 : G5); }
  },
  rolle() { leer(); const t = this.t, i = Math.min(ABSPANN.length - 1, Math.floor(t / 170)), q = t - i * 170, [a, b] = ABSPANN[i], c = i < ABSPANN.length - 1 && (q < 10 || q > 158) ? G2 : q < 20 || (q > 146 && i < ABSPANN.length - 1) ? G4 : WEISS; if (a) mittig(a, b ? 132 : 140, b ? (c === WEISS ? G5 : c) : c === WEISS ? Y2 : c, b ? 1 : 3); if (b) mittig(b, 150, c, b.length < 26 ? 2 : 1); const x = (t * 0.7) % (W + 60) - 30; bodo(x, 262, { art: 'geht', t: t * 0.2 }); rect(0, 282, W, 1, G1); },
};
