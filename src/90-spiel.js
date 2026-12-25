// ─── Das Spiel ───────────────────────────────────────────────────────────────
// Takt für Takt den Spielkern füttern, dazwischen gleiten, dazu Klänge, Krümel und Bodos Gesicht.
const TOD = {
  stein: ['DAS WAR KEIN HUT.', 'ER HATTE GEWACKELT. DU HAST ES GESEHEN.', 'STEINE HABEN IMMER VORFAHRT.'], assel: ['VIERZEHN FÜSSE, ALLE KALT.', 'ASSELN WEICHEN NICHT AUS.'],
  fleder: ['SIE HATTE GERADE SO SCHÖN GESCHLAFEN.', 'NICHT DRUNTER STEHEN BLEIBEN.'], olm: ['DER OLM WOLLTE NUR HÖREN, WER DA IST.', 'DU WARST ZU LAUT.'], luft: ['VIERZEHN TAKTE SIND KÜRZER, ALS MAN DENKT.'], lampe: ['DAS LAMPENÖL IST ALLE.'],
};
const HELM_ALLE = 10000, RUECK_MAX = 160;
const alleKristalle = (h) => zaehle(h.karte, '*');
const punkteFuer = (w, h, G, ruhig, neu) => (w.punkte + (ruhig || !w.zeit ? 0 : Math.floor((w.zeit - w.t) / 2)) + neu * 250) * (ruhig ? 1 : G.mal);
const abzeichenFuer = (w, h, ruhig) => 1 | (w.kristalle >= alleKristalle(h) ? 2 : 0) | (!ruhig && h.par && w.t <= h.par ? 4 : 0) | (h.kunst && kunstOk(h.kunst, w) ? 8 : 0);

Szenen.spiel = {
  start({ nr = null, art = 'einzel', hoehle = null, demo = null } = {}) {
    this.nr = nr; this.art = art; this.h = hoehle || HOEHLEN[nr]; this.ruhig = S.ruhig && art !== 'reise'; this.G = GRADE[S.grad]; this.demo = demo; this.pause = null; this.g = this.h.gegend; this.msg = null; this.balkenGesehen = false;
    Ton.musik(STUECK[this.g]); this.neu(true); document.body.classList.toggle('ruhig', this.ruhig);
  },
  weg() { document.body.classList.remove('ruhig'); },
  neu(erst) { this.w = neueWelt(this.h, { ohneUhr: this.ruhig, zeitfaktor: this.G.zeit }); this.v = neuesBild(this.w); this.sub = 0; this.phase = erst ? 'karte' : 'lauf'; this.pt = 0; this.rueck = []; this.spur = []; this.wunsch = 0; this.wGrab = false; this.bereit = false; this.frost = true; this.still = 0; this.letzte = 0; this.bilanz = null; kamera(this.w, this.v, 1, true); },
  fokusWeg() { if (this.phase === 'lauf' && !this.demo && !this.pause && !this.frost) this.pause = { w: 0 }; },
  pauseListe() {
    const r = this.art === 'reise'; return [['WEITER', () => { this.pause = null; }], [r ? 'NEU ANFANGEN (KOSTET EINEN HELM)' : 'NEU ANFANGEN', () => { this.pause = null; this.neustart(); }], ['TON: ' + (Ton.an ? 'AN' : 'AUS'), () => Ton.schalte('an')], ['LEISER MODUS: ' + (Ton.psst ? 'AN' : 'AUS'), () => Ton.schalte('psst')], [r ? 'AUFHÖREN (REISE BLEIBT GESPEICHERT)' : this.art === 'probe' ? 'ZURÜCK IN DIE WERKSTATT' : 'AUFHÖREN', () => this.raus()]];
  },
  raus() { if (this.art === 'probe') los('werkstatt', { zurueck: true }); else if (this.art === 'reise') { if (this.phase === 'tot' && this.helmWeg()) return; los('titel'); } else los('auswahl', this.nr); },
  neustart() { if (this.art === 'reise' && this.w.t > 0 && this.w.status === 'spiel') { if (this.helmWeg()) return; } this.neu(false); Ton.fxAb('zahl'); },
  helmWeg() { reise.helme--; if (reise.helme < 1) { const r = reise; reise = null; merkReise(); los('vorbei', { punkte: r.punkte, hoehle: r.nr + 1, grad: r.grad }); return true; } merkReise(); return false; },
  zurueck() {   // einen Schritt von Bodo zurücknehmen, samt allem, was die Höhle seitdem getan hat
    if (!this.ruhig || !this.rueck.length) { Ton.fxAb('zu'); return; } let q; do { q = this.rueck.pop(); this.spur.pop(); } while (this.rueck.length && !q.e);
    const ky = this.v.ky, kx = this.v.kx; this.w = q.w; this.w.m.fill(0); this.v = neuesBild(this.w); this.v.kx = kx; this.v.ky = ky; this.phase = 'lauf'; this.frost = true; this.sub = 0; this.wunsch = 0; this.bereit = false; Ton.fxAb('zurueck');
  },
  schritt() {
    this.pt++; const m = tonTasten(); if (m) this.msg = [m, 70]; if (this.msg && --this.msg[1] <= 0) this.msg = null;
    if (this.demo) return this.demoSchritt();
    if (this.pause) { if (E.n('pause') || E.n('esc')) { this.pause = null; return; } menueSchritt(this.pause, this.pauseListe(), 120, 128, 300, 18); return; }
    kruemelTakt(this.v);
    if (this.phase === 'karte') { if (E.n('esc')) return this.raus(); if (this.pt > 12 && (E.weiter() || E.richtung())) { this.phase = 'lauf'; E.neu = {}; } return; }
    if (this.phase === 'tot') {
      if (E.n('zurueck') && this.ruhig) return this.zurueck(); if (E.n('esc') && this.pt > 20) return this.raus();
      if (this.pt > 26 && (E.weiter() || E.n('neu'))) { if (this.art === 'reise' && this.helmWeg()) return; this.neu(false); } return;
    }
    if (this.phase === 'sieg') { if (this.pt === 55) this.abrechnen(); if (this.pt > 75 && (E.weiter() || E.n('esc'))) this.fertig(); return; }
    if (E.n('pause') || E.n('esc')) { this.pause = { w: 0 }; Ton.fxAb('klick'); return; }
    if (E.n('neu')) return this.neustart(); if (E.n('zurueck')) return this.zurueck();
    if (E.n('z')) { if (this.w.balken > 0) { this.bereit = !this.bereit; Ton.fxAb('klick'); } else { Ton.fxAb('zu'); this.msg = ['KEIN BALKEN DABEI', 50]; } }
    for (const [k, d] of [['l', 1], ['r', 2], ['u', 3], ['d', 4]]) if (E.n(k)) { this.wunsch = d; this.wGrab = E.h('F'); }
    this.still++; const d = E.richtung() || this.wunsch; if (d) this.still = 0;
    if (this.frost) { if (!d) return; this.frost = false; this.sub = this.G.takt; } else this.sub++;
    if (this.sub < this.G.takt) return; this.sub = 0;
    const grab = E.richtung() ? E.h('F') : this.wGrab, e = !d ? 0 : grab ? 4 + d : this.bereit && this.w.balken > 0 ? 8 + d : d; this.wunsch = 0; this.takt(e);
  },
  takt(e) {
    const w = this.w; if (this.ruhig) { this.rueck.push({ w: kopie(w), e }); if (this.rueck.length > RUECK_MAX) this.rueck.shift(); }
    const n = w.zahl.gesetzt; schritt(w, e); this.spur.push(e); this.letzte = e; if (w.zahl.gesetzt > n) this.bereit = false; bildTakt(w, this.v); this.ereignisse();
    if (w.status !== 'spiel') { this.phase = w.status === 'tot' ? 'tot' : 'sieg'; this.pt = 0; if (w.status === 'gewonnen') { Ton.stille(); Ton.fxAb('raus'); } else this.spruch = TOD[w.grund][w.t % TOD[w.grund].length]; }
    else if (w.zeit && !this.demo) { const rest = w.zeit - w.t; if (rest < 60 && rest % 6 === 0) Ton.fxAb('lampe'); }
  },
  ereignisse() {
    const w = this.w, v = this.v, b = w.b, F = FARBEN[this.g], da = new Set(); for (const [was, i, x] of w.ev) {
      if (was === 'grab') kruemel(v, i, b, 5, F.erde); if (was === 'kristall') kruemel(v, i, b, 9, F.kristall, { g: 0.03 }); if (was === 'schub') kruemel(v, i, b, 3, [G3, G4]); if (was === 'plumps' && x !== KRISTALL) { kruemel(v, i, b, 5, [G3, G4, G5], { vy: -0.8 }); v.ruck = Math.min(4, v.ruck + 2); }
      if (was === 'bricht') kruemel(v, i, b, 14, [H1, H2, H3, H4]); if (was === 'pilz' || was === 'mampf') kruemel(v, i, b, 6, [T1, T2, T3]); if (was === 'getroffen') kruemel(v, i, b, 10, x === ASSEL ? [H1, H3] : x === FLEDER ? [G2, G3, R0] : [P1, P2]); if (was === 'pumpe') kruemel(v, i, b, 8, [W2, W3, W4]);
      if (was === 'knarrt') kruemel(v, i, b, 3, [H2, H3], { vy: 0.2 }); if (was === 'blubb') kruemel(v, i, b, 2, [W4], { g: -0.05, vy: -0.4 });
      const k = was + (was === 'plumps' ? x : ''); if (da.has(k)) continue; da.add(k); Ton.fxAb(was, was === 'kristall' ? w.kristalle - 1 : x);
    }
  },
  pose() {
    const w = this.w, t = T, i = w.p, b = w.b, d = w.m[i], basis = { blick: w.blick, t: t * 0.22 };
    if (w.status === 'tot') return { ...basis, art: this.pt < 10 && w.grund === 'stein' ? 'zu' : 'um', t: this.pt * 0.5 };
    if (w.status === 'gewonnen') return this.pt > 30 ? null : { ...basis, art: 'jubel', t: t * 0.3 };
    const ev = (n) => w.ev.some((e) => e[0] === n); if (nass(w, i)) return { ...basis, art: 'taucht' };
    if (!this.frost && (w.stemm || ev('schub'))) return { ...basis, art: 'schieb' };
    if (d && !this.frost && this.phase === 'lauf') return { ...basis, art: d === 3 ? 'hoch' : d === 4 ? 'runter' : ev('grab') ? 'grab' : 'geht' };
    if (!this.frost && this.letzte > 4 && this.letzte < 9 && ev('grab')) return { ...basis, art: 'grab' };
    // Was ist über ihm los?
    for (let k = i - b, n = 0; k > b && n < 6; k -= b, n++) { const c = w.typ[k]; if (c === LEER) continue; if (LOSE[c] && c !== KRISTALL && w.z[k] !== RUHT && w.z[k] !== STEIGT) return { ...basis, art: 'zu' }; if (n === 0 && LOSE[c]) return { ...basis, art: 'traegt', blinzel: t % 100 < 5 }; break; }
    // Und unter ihm? Ab drei Feldern freier Tiefe ist es ein Schacht.
    let tief = 0; for (let k = i + b; w.typ[k] === LEER && !nass(w, k) && tief < 9; k += b) tief++; for (const s of [-1, 1]) if (w.typ[i + s] === LEER) { let n = 0; for (let k = i + s; w.typ[k] === LEER && !nass(w, k) && n < 9; k += b) n++; tief = Math.max(tief, n - 1); }
    if (tief >= 3) return { ...basis, art: 'knie' };
    if (this.still > 700) return { ...basis, art: 'sitzt', t: t * 0.12 }; if (this.still > 260 && (t >> 7) & 1) return { ...basis, art: 'denkt', t: t * 0.1 };
    return { ...basis, art: 'steht', blinzel: t % 110 < 5, schau: Math.round(Math.sin(t * 0.03)) };
  },
  abrechnen() {
    const { w, h } = this, bits = abzeichenFuer(w, h, this.ruhig); let neu = 0; if (this.art !== 'probe') { const e = fortschritt[this.nr]; for (const k of [2, 4, 8]) if (bits & k && !(e.m & k)) neu++; const p = punkteFuer(w, h, this.G, this.ruhig, [2, 4, 8].filter((k) => bits & k).length); this.bilanz = { bits, neu, p }; e.m |= bits; e.p = Math.max(e.p, p); Speicher.schreib('hoehlen', fortschritt); if (this.art === 'reise') { const a = Math.floor(reise.punkte / HELM_ALLE); reise.punkte += p; const plus = Math.floor(reise.punkte / HELM_ALLE) - a; if (plus > 0) { reise.helme = Math.min(9, reise.helme + plus); this.bilanz.helm = true; } reise.nr++; if (reise.nr < HOEHLEN.length) merkReise(); else Speicher.schreib('reise', null); } }
    else { const f = packen(this.spur), ok = loest(h, f); this.bilanz = { bits, neu: 0, p: 0, ok }; if (ok) h.loesung = f; }
    if (bits > 1) Ton.fxAb('stern');
  },
  fertig() {
    if (this.art === 'probe') return los('werkstatt', { zurueck: true, loesung: this.bilanz.ok ? this.h.loesung : '' });
    if (this.art === 'reise') { if (reise.nr >= HOEHLEN.length) { const r = reise; reise = null; merkReise(); return los('ende', { punkte: r.punkte, grad: r.grad }); } return los('spiel', { nr: reise.nr, art: 'reise' }); }
    if (this.nr === HOEHLEN.length - 1) return los('ende', null); los('auswahl', Math.min(offenBis(), this.nr + 1));
  },
  demoSchritt() { if (T > 5 && (E.weiter() || E.n('esc') || E.tipp.length || E.richtung())) return los('titel'); kruemelTakt(this.v); if (this.phase === 'karte') { this.phase = 'lauf'; this.frost = false; } if (this.phase !== 'lauf') { if (this.pt > 90) los('titel'); return; } if (++this.sub < 8) return; this.sub = 0; if (!this.demo.length) return los('titel'); this.takt(this.demo.shift()); },

  male() {
    leer(); const w = this.w, f = this.phase === 'lauf' ? (this.frost ? 1 : clamp((this.sub + 1) / (this.demo ? 8 : this.G.takt), 0, 1)) : 1; kamera(w, this.v, f);
    maleWelt(w, this.v, f, { g: this.g, t: this.pause ? 0 : T, bodo: this.pose() }); this.leiste();
    if (this.demo) { if (blink()) mittig('VORFÜHRUNG', 30, Y2); if (T > 40) mittig(TOUCH ? 'ANTIPPEN' : 'TASTE DRÜCKEN', H - 14, WEISS); return; }
    if (this.phase === 'karte') this.karte(); else if (this.frost && this.phase === 'lauf' && !this.pause && w.t > 0 && blink(4)) { rect(150, H - 18, 180, 13, SCHWARZ); mittig('DIE HÖHLE WARTET', H - 15, Y3); }
    if (this.phase === 'tot' && this.pt > 18) this.todTafel(); if (this.phase === 'sieg' && this.bilanz) this.siegTafel();
    if (this.msg) { const n = this.msg[0].length * 8 + 16; rect((W - n) / 2, 26, n, 14, SCHWARZ); mittig(this.msg[0], 29, Y2); }
    if (this.pause) { tafel(100, 92, 280, 134); mittig('PAUSE', 104, Y2); menueMalen(this.pause, this.pauseListe().map((q) => [q[0].length > 28 ? q[0].slice(0, 13).trim() + (q[0].includes('HELM') ? ' (−1 HELM)' : '') : q[0]]), 128, 128, 18); }
  },
  leiste() {
    const w = this.w, G = FARBEN[this.g]; rect(0, 0, W, KOPF, SCHWARZ); rect(0, KOPF - 1, W, 1, G.fels[0]); const auf = w.kristalle >= w.ziel;
    poly([[8, 3], [13, 7], [11, 15], [5, 15], [3, 7]], G.kristall[1]); poly([[8, 5], [11, 8], [8, 12], [5, 8]], G.kristall[3]); text(`${String(w.kristalle).padStart(2, '0')}/${String(w.ziel).padStart(2, '0')}`, 18, 6, auf ? (blink(4) ? WEISS : GR3) : WEISS);
    let x = 70; if (w.zeit) { const r = clamp((w.zeit - w.t) / w.zeit, 0, 1), knapp = w.zeit - w.t < 60; disc(x + 3, 9, 4, G2); disc(x + 3, 9, 3, knapp && blink(3) ? R1 : Y3); rect(x + 11, 6, 72, 7, G1); rect(x + 12, 7, Math.round(70 * r), 5, knapp ? R1 : Y1); rect(x + 12, 7, Math.round(70 * r), 1, knapp ? R2 : Y3); } else text('OHNE UHR', x, 6, T2);
    x = 164; if (w.balken || this.h.karte.includes('H')) { const a = this.bereit && blink(3); if (this.bereit) box(x - 3, 2, 33, 16, a ? Y3 : Y1); rect(x, 4, 12, 3, H3); rect(x + 4, 7, 4, 9, H2); text('×' + w.balken, x + 14, 6, w.balken ? WEISS : G3); }
    x = 206; if (nass(w, w.p)) { const n = clamp(w.luft, 0, REGEL.luft); for (let i = 0; i < 7; i++) disc(x + 4 + i * 9, 9, 3.4, i * 2 < n ? (n < 5 && blink(2) ? R2 : W3) : W0); } else if (w.zeit && this.art === 'einzel' && this.h.par) text(`${w.t}/${this.h.par}`, x, 6, w.t <= this.h.par ? G5 : G3); else if (!w.zeit) text(`${w.t}`, x, 6, G3);
    const name = this.h.name, nx = W - 6 - (this.art === 'reise' && !this.demo ? 0 : name.length * 8); if (this.art === 'reise' && !this.demo) { for (let i = 0; i < Math.min(9, reise.helme); i++) { const X = 290 + i * 13; ellipse(X, 11, 5, 5, Y1); rect(X - 6, 12, 13, 5, SCHWARZ); rect(X - 6, 11, 13, 2, Y2); px(X - 2, 8, Y3); } const s = String(reise.punkte + (this.bilanz ? 0 : w.punkte * this.G.mal)).padStart(6, '0'); text(s, W - 6 - s.length * 8, 6, Y3); } else text(name, nx, 6, G4);
  },
  karte() {
    const h = this.h, tip = umbruch(h.tipp || 'Eine selbst gebaute Höhle. Viel Glück.', 44), kn = h.kunst ? 'Kunststück: ' + KUNST[h.kunst.was](h.kunst) : '', y = 88, hh = 84 + tip.length * 11 + (kn ? 14 : 0); tafel(44, y, 392, hh); mittig(this.nr === null ? 'SELBST GEBAUT' : `HÖHLE ${this.nr + 1} · ${GEGENDEN[h.gegend].name}`, y + 12, G5); mittig(h.name, y + 28, Y2, h.name.length < 23 ? 2 : 1); mittig(`${h.ziel} VON ${alleKristalle(h) + zaehle(h.karte, 'S')} KRISTALLEN`, y + 50, FARBEN[h.gegend].kristall[2]); tip.forEach((z, i) => mittig(z, y + 66 + i * 11, WEISS)); if (kn) mittig(kn, y + 68 + tip.length * 11, R2); if (blink()) mittig(TOUCH ? 'STEUERKREUZ ODER ANTIPPEN' : 'LOSLAUFEN', y + hh - 12, G5);
  },
  todTafel() { const r = this.art === 'reise', n = Math.max(this.spruch.length * 8 + 40, 260); tafel((W - n) / 2, 122, n, 62); mittig(this.spruch, 136, WEISS); if (r) mittig(reise.helme > 1 ? `NOCH ${reise.helme - 1} ${reise.helme === 2 ? 'HELM' : 'HELME'}` : 'DAS WAR DER LETZTE HELM', 150, reise.helme > 1 ? Y2 : R2); else if (this.ruhig) mittig(TOUCH ? '↶ NIMMT DEN SCHRITT ZURÜCK' : 'RÜCKTASTE NIMMT DEN SCHRITT ZURÜCK', 150, T2); if (blink()) mittig(TOUCH ? 'ANTIPPEN: NOCH MAL' : 'LEERTASTE: NOCH MAL', 166, G5); },
  siegTafel() {
    const { w, h, bilanz: B } = this, t = this.pt - 55; tafel(90, 84, 300, 146); mittig(this.art === 'probe' ? (B.ok ? 'SELBST GESCHAFFT!' : 'GESCHAFFT, ABER ZU LANGSAM') : 'WIEDER AM TAGESLICHT', 98, Y2);
    const Z = [[2, `KRISTALLE  ${w.kristalle} VON ${alleKristalle(h)}`]]; if (h.par) Z.push([4, this.ruhig ? `${w.t} SCHRITTE, OHNE UHR` : `SCHRITTE  ${w.t}, FLINK BIS ${h.par}`]); if (h.kunst) Z.push([8, 'KUNSTSTÜCK']); if (this.art !== 'probe') Z.forEach(([k, s], i) => { if (t < i * 9) return; const y = 120 + i * 18, an = B.bits & k; Szenen.auswahl.zeichen(112, y + 1, Math.log2(k), an); schatten(s, 126, y, an ? WEISS : G4); if (an) schatten('✦', 366, y, Y2); });
    else umbruch(B.ok ? 'Damit ist bewiesen, dass sie lösbar ist. Deine Lösung reist beim Weitergeben mit.' : 'So viel Lampenöl gibt die Höhle nicht her. Stell in der Werkstatt mehr Zeit ein.', 32).forEach((z, i) => mittig(z, 124 + i * 12, WEISS));
    if (this.art !== 'probe' && t > 24) mittig(`${B.p} PUNKTE`, 180, Y3); if (B.helm && t > 30 && blink(3)) mittig('EIN HELM DAZU!', 194, GR3); if (t > 20 && blink()) mittig(TOUCH ? 'ANTIPPEN' : 'LEERTASTE', 212, G5);
  },
};
Szenen.demo = { start() { const [nr, f] = DEMO[(this.k = ((this.k ?? -1) + 1) % DEMO.length)]; szene = Szenen.spiel; szene.start({ nr, art: 'einzel', demo: auspacken(f) }); }, schritt() {}, male() {} };

// ── Letzter Helm: Eintrag in die Bestenliste ──
Szenen.vorbei = {
  start(r) { this.r = r; Ton.musik('abspann'); this.rein = bestenliste.length < 10 || r.punkte > bestenliste[bestenliste.length - 1].p; this.n = [...(Speicher.lies('name', '') + '').toUpperCase().replace(/[^A-ZÄÖÜ0-9 ]/g, '').slice(0, 8)]; this.c = this.n.length; },
  A: 'ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜ0123456789 ',
  schritt() {
    if (T < 25) return; if (!this.rein) { if (E.weiter() || E.n('esc')) los('best'); return; }
    for (const k of E.tipp) { if (k === 'Backspace') { this.n.pop(); this.getippt = true; } else if (k === 'Enter') return this.fertig(); else if (/^[a-zäöü0-9 ]$/i.test(k) && this.n.length < 8) { this.n.push(k.toUpperCase()); this.getippt = true; } } if (E.tipp.length) return;
    const A = this.A, l = this.n.length - 1; if (E.n('u') || E.n('d')) { if (l < 0) this.n.push('A'); else this.n[l] = A[(A.indexOf(this.n[l]) + (E.n('u') ? 1 : A.length - 1)) % A.length]; Ton.fxAb('zahl'); } if (E.n('r') && this.n.length < 8) this.n.push('A'); if (E.n('l')) this.n.pop(); if (E.n('start') || E.n('klick')) this.fertig();
  },
  fertig() { const n = this.n.join('').trim() || 'BODO', e = { n, p: this.r.punkte, h: Math.min(24, this.r.hoehle), g: this.r.grad }; Speicher.schreib('name', n); bestenliste = [...bestenliste, e].sort((a, b) => b.p - a.p).slice(0, 10); Speicher.schreib('best', bestenliste); los('best', bestenliste.indexOf(e)); },
  male() { grund(2); mittig(this.r.hoehle > 24 ? 'ALLE 24. WIRKLICH ALLE.' : `BIS HÖHLE ${this.r.hoehle}. IMMERHIN.`, 60, WEISS, 2); mittig(`${this.r.punkte} PUNKTE`, 92, Y2, 2); bodo(200, 112, { s: 4, art: 'sitzt', t: T * 0.1, blinzel: T % 80 < 5 }); if (this.rein) { mittig('WIE HEISST DU?', 212, G5); const s = this.n.join(''); text(s + (blink() ? '█' : ' '), W / 2 - 64, 230, Y3, 2); mittig('TIPPEN ODER PFEILE HOCH/RUNTER, DANN RETURN', 262, G4); } else if (blink()) mittig(TOUCH ? 'ANTIPPEN' : 'LEERTASTE', 230, G5); },
};
