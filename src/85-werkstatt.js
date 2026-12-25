// ─── Die Werkstatt: eigene Höhlen bauen ──────────────────────────────────────
// Die Karte liegt auf der Leinwand, die Knöpfe daneben sind echtes HTML: groß genug für Kinderfinger, vorlesbar, kopierbar.
// Fremder Text kommt nur über ausText() herein und nur über textContent wieder heraus.
const WERKZEUG = [['.', 'Erde'], [' ', 'Gang (radieren)'], ['#', 'Fels'], ['O', 'Stein'], ['*', 'Kristall'], ['@', 'Bodo'], ['X', 'Ausgang'], ['H', 'Balken'], ['U', 'Fass'], ['P', 'Pumpe'], ['T', 'Pilz'], ['>', 'Assel'], [')', 'Schnecke'], ['W', 'Fledermaus'], ['S', 'Olm']];
const DREHT = { '>': '>v<^', ')': ')(' };                               // noch einmal antippen: andere Richtung
const PLAETZE = 40, GROESSEN = [[24, 15, 'Normal: ein Bild'], [32, 20, 'Groß'], [40, 24, 'Riesig'], [40, 15, 'Lang'], [16, 12, 'Klein']];
const leereKarte = (b, h) => { const k = []; for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) k.push(!x || !y || x === b - 1 || y === h - 1 ? '#' : '.'); k[b + 1] = '@'; k[(h - 1) * b - 2] = 'X'; return k.join(''); };
const neuerEntwurf = (b = 24, h = 15) => ({ name: 'Meine Höhle', gegend: 0, b, h, karte: leereKarte(b, h), ziel: 5, zeit: 600, balken: 0, wasser: null, loesung: '' });
// Auch der eigene Speicher wird nicht blind geglaubt
function saeubern(o) {
  if (!o || typeof o !== 'object') return null; const z = (v, a, b, d) => (Number.isFinite(v) ? clamp(Math.round(v), a, b) : d), b = z(o.b, GRENZE.bMin, GRENZE.bMax, 0), h = z(o.h, GRENZE.hMin, GRENZE.hMax, 0);
  if (!b || !h || typeof o.karte !== 'string' || o.karte.length !== b * h || [...o.karte].some((c) => !ZEICHEN[c])) return null;
  const w = Array.isArray(o.wasser) && o.wasser.length === 3 && o.wasser.every(Number.isFinite) ? [z(o.wasser[0], 2, h, h), z(o.wasser[1], 0, GRENZE.takt, 12), z(o.wasser[2], 2, h, 2)] : null; if (w && w[2] > w[0]) w[2] = w[0];
  const H = { name: typeof o.name === 'string' && NAME_OK.test(o.name) ? o.name : 'Ohne Namen', gegend: z(o.gegend, 0, 3, 0), b, h, karte: o.karte, ziel: z(o.ziel, 1, 999, 1), zeit: z(o.zeit, GRENZE.zeitMin, GRENZE.zeitMax, 600), balken: z(o.balken, 0, GRENZE.balken, 0), wasser: w, loesung: '' };
  if (typeof o.loesung === 'string' && o.loesung.length < GRENZE.text && /^(\d{0,4}[.lrudLRUDabce])*$/.test(o.loesung)) H.loesung = o.loesung; return H;
}
// Eine zufällige, aber brauchbare Höhle als Anfang
function wuerfelHoehle(h, r = Math.random) {
  const k = []; for (let y = 0; y < h.h; y++) for (let x = 0; x < h.b; x++) { const q = r(); k.push(!x || !y || x === h.b - 1 || y === h.h - 1 ? '#' : q < 0.13 ? 'O' : q < 0.19 ? '*' : q < 0.25 ? ' ' : q < 0.27 ? '#' : '.'); }
  k[h.b + 1] = '@'; k[h.b + 2] = '.'; k[2 * h.b + 1] = '.'; k[2 * h.b + 2] = '.'; k[(h.h - 1) * h.b - 2] = 'X'; k[(h.h - 1) * h.b - 3] = '.'; k[(h.h - 2) * h.b - 2] = '.'; const n = k.filter((c) => c === '*').length; if (!n) k[3 * h.b + 5] = '*'; return { karte: k.join(''), ziel: Math.max(1, Math.floor(n * 0.6)) };
}
function stempelZ(c, x, y, n) { if (n === K) return stempel(c, x, y); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const f = c.d[(((j * K / n) | 0) + c.rand) * c.n + ((i * K / n) | 0) + c.rand]; if (f !== NIX) px(x + i, y + j, f); } }

let entwurf = saeubern(Speicher.lies('entwurf', null)) || neuerEntwurf();
let regal = (() => { const l = Speicher.lies('regal', []); return Array.isArray(l) ? l.map(saeubern).filter(Boolean).slice(0, PLAETZE) : []; })();
let regalPlatz = -1;                                                    // Platz, von dem der Entwurf stammt

Szenen.werkstatt = {
  start(o = {}) {
    Ton.musik('titel'); this.wz ??= '.'; this.fuellen = false; this.lupe = 1; this.kx = this.ky = 0; this.cx ??= 1; this.cy ??= 1; this.tasten = false; this.rueck = []; this.mal = null; this.msg = null; this.takte = 0;
    if (o.loesung !== undefined) { entwurf.loesung = o.loesung; this.merke(); } this.pruefen(); this.bank(true);
  },
  weg() { this.bank(false); },
  merke() { Speicher.schreib('entwurf', entwurf); },
  pruefen() { this.p = pruefe(entwurf); this.leiste && this.leiste(); },
  aendern(f) { this.rueck.push(JSON.stringify(entwurf)); if (this.rueck.length > 60) this.rueck.shift(); f(entwurf); entwurf.loesung = ''; this.merke(); this.pruefen(); },
  zurueck() { const s = this.rueck.pop(); if (!s) { Ton.fxAb('zu'); return; } entwurf = saeubern(JSON.parse(s)) || entwurf; Ton.fxAb('zurueck'); this.merke(); this.pruefen(); },
  mass() { const g = Math.max(4, Math.min(Math.floor(W / entwurf.b), Math.floor(H / entwurf.h))), z = this.lupe > 1 ? Math.min(40, g * 2) : g, bw = entwurf.b * z, bh = entwurf.h * z; this.kx = bw <= W ? (bw - W) / 2 : clamp(this.kx, 0, bw - W); this.ky = bh <= H ? (bh - H) / 2 : clamp(this.ky, 0, bh - H); return z; },
  feldBei(x, y) { const z = this.mass(), c = Math.floor((x + this.kx) / z), r = Math.floor((y + this.ky) / z); return c >= 0 && r >= 0 && c < entwurf.b && r < entwurf.h ? [c, r] : null; },
  setzen(x, y) {   // ein Feld malen; Bodo gibt es nur einmal, der Rand bleibt Fels (oder wird Ausgang)
    const h = entwurf, i = y * h.b + x, rand = !x || !y || x === h.b - 1 || y === h.h - 1, c = this.wz; if (rand && c !== '#' && c !== 'X') return false; if (h.karte[i] === c) return false;
    const k = [...h.karte]; if (c === '@') k.forEach((q, j) => { if (q === '@') k[j] = '.'; }); k[i] = c; h.karte = k.join(''); return true;
  },
  flaeche(x, y) { const h = entwurf, von = h.karte[y * h.b + x], c = this.wz; if (von === c || c === '@') return this.setzen(x, y); const k = [...h.karte], Q = [y * h.b + x]; let n = 0; while (Q.length) { const i = Q.pop(), X = i % h.b, Y = (i / h.b) | 0; if (k[i] !== von || !X || !Y || X === h.b - 1 || Y === h.h - 1) continue; k[i] = c; n++; Q.push(i - 1, i + 1, i - h.b, i + h.b); } h.karte = k.join(''); return n > 0; },
  // Zeiger auf der Leinwand: 'an', 'zieh', 'ab'
  zeig(was, x, y, e) {
    if (this.blatt) return; if (was === 'ab') { if (this.mal && this.mal.neu) { this.merke(); this.pruefen(); } this.mal = null; return; }
    if (this.hand || (e && (e.button === 1 || e.button === 2))) { if (was === 'an') this.mal = { hand: true, x, y }; if (this.mal && this.mal.hand) { this.kx -= x - this.mal.x; this.ky -= y - this.mal.y; this.mal.x = x; this.mal.y = y; } return; }
    const f = this.feldBei(x, y); if (!f) return; this.tasten = false; [this.cx, this.cy] = f;
    if (was === 'an') { const vor = JSON.stringify(entwurf), neu = this.fuellen ? this.flaeche(...f) : this.setzen(...f); this.mal = { f, neu, vor }; if (neu) { this.gemalt(vor); Ton.fxAb('mal', this.wz); } return; }
    if (!this.mal || this.mal.hand || this.fuellen) return; const [a, b] = this.mal.f, n = Math.max(Math.abs(f[0] - a), Math.abs(f[1] - b)); let neu = false; for (let i = 1; i <= n; i++) neu = this.setzen(Math.round(a + (f[0] - a) * i / n), Math.round(b + (f[1] - b) * i / n)) || neu; this.mal.f = f; if (neu) { if (!this.mal.neu) this.gemalt(this.mal.vor); this.mal.neu = true; Ton.fxAb('mal', this.wz); }
  },
  gemalt(vor) { this.rueck.push(vor); if (this.rueck.length > 60) this.rueck.shift(); entwurf.loesung = ''; },
  waehle(c) { const d = DREHT[c]; if (d && d.includes(this.wz)) this.wz = d[(d.indexOf(this.wz) + 1) % d.length]; else this.wz = c; this.hand = false; Ton.fxAb('klick'); this.leiste(); },
  probieren() { this.pruefen(); if (this.p.fehler.length) { Ton.fxAb('zu'); this.melde(this.p.fehler[0]); return; } this.merke(); los('spiel', { art: 'probe', hoehle: { ...entwurf, tipp: 'Schaffst du deine eigene Höhle? Erst dann gilt sie als lösbar.' } }); },
  melde(s) { this.msg = [s, 220]; if (this.leiste) this.leiste(); },
  schritt() {
    const m = tonTasten(); if (m) this.melde(m); if (this.msg && --this.msg[1] <= 0) this.msg = null; if (this.blatt) { if (E.n('esc')) this.blattZu(); return; } if (E.n('esc')) { this.merke(); return los('titel'); }
    this.takte++; const d = E.richtung(); if (d) { this.halt = (this.halt || 0) + 1; if (this.halt === 1 || (this.halt > 14 && this.halt % 4 === 0)) { this.tasten = true; this.cx = clamp(this.cx + DX[d], 0, entwurf.b - 1); this.cy = clamp(this.cy + DY[d], 0, entwurf.h - 1); const z = this.mass(); if (this.lupe > 1) { this.kx = this.cx * z - W / 2; this.ky = this.cy * z - H / 2; } if (E.h('F')) this.stift(); } } else this.halt = 0;
    if (E.n('F')) this.stift(); if (E.n('zurueck')) this.zurueck(); if (E.n('start')) return this.probieren(); if (E.n('wz') || E.tipp.includes('+')) this.waehle(WERKZEUG[(WERKZEUG.findIndex(([c]) => c === this.wz || DREHT[c]?.includes(this.wz)) + 1) % WERKZEUG.length][0]); if (E.n('z')) this.waehle(WERKZEUG.find(([c]) => c === this.wz || DREHT[c]?.includes(this.wz))[0]);
  },
  stift() { const vor = JSON.stringify(entwurf); if (this.fuellen ? this.flaeche(this.cx, this.cy) : this.setzen(this.cx, this.cy)) { this.gemalt(vor); Ton.fxAb('mal', this.wz); this.merke(); this.pruefen(); } },
  male() {
    leer(); const h = entwurf, z = this.mass(), g = h.gegend, b = h.b, w = neueWelt(h, {}), X0 = -Math.round(this.kx), Y0 = -Math.round(this.ky);
    for (let y = Math.max(0, Math.floor(-Y0 / z)); y < h.h && y * z + Y0 < H; y++) for (let x = Math.max(0, Math.floor(-X0 / z)); x < b && x * z + X0 < W; x++) {
      const i = y * b + x, c = w.typ[i], X = X0 + x * z, Y = Y0 + y * z, hv = hasch(x, y, 5), T = w.typ, kant = (j, r) => (r ? 0 : c === FELS ? T[j] !== FELS : T[j] !== ERDE && T[j] !== FELS);
      if (c === ERDE || c === FELS) { const m = (kant(i - 1, !x) ? 1 : 0) | (kant(i + 1, x === b - 1) ? 2 : 0) | (kant(i - b, !y) ? 4 : 0) | (kant(i + b, y === h.h - 1) ? 8 : 0), v = hv < 0.55 ? 0 : hv < 0.75 ? 1 : hv < 0.9 ? 2 : 3; stempelZ(c === ERDE ? erdKachel(g, v, m) : felsKachel(g, v, m), X, Y, z); }
      else { stempelZ(gangKachel(g, 0), X, Y, z); const q = c === AUSGANG ? ausgangKachel(g, 0, 0) : c === PILZ ? pilzKachel((x + y) % 3, 3) : c === BODO ? bodoKachel() : dingKachel(w, i, g, 60); if (q) stempelZ(q, X, Y, z); }
      if (y >= w.pegel) for (let j = 0; j < z; j++) for (let i2 = 0; i2 < z; i2++) { const q = (Y + j) * W + X + i2; if (Y + j >= 0 && Y + j < H && X + i2 >= 0 && X + i2 < W) fb[q] = (c === ERDE || c === FELS ? FEUCHTTAB : NASSTAB)[fb[q]]; }
      if (z >= 12) { rect(X + z - 1, Y, 1, z, FARBEN[g].gang[0]); rect(X, Y + z - 1, z, 1, FARBEN[g].gang[0]); }
    }
    if (h.wasser) { const y = Y0 + h.wasser[2] * z; for (let x = 0; x < W; x += 8) rect(x + ((T >> 3) & 7), y, 4, 1, W3); }
    const X = X0 + this.cx * z, Y = Y0 + this.cy * z; box(X - 1, Y - 1, z + 1, z + 1, blink(3) ? WEISS : Y2); box(X - 2, Y - 2, z + 3, z + 3, SCHWARZ);
    if (!this.dom) { rect(0, H - 14, W, 14, SCHWARZ); text(this.stand()[0], 6, H - 11, WEISS); }
  },
  stand() { if (this.msg) return [this.msg[0], 'info']; const { fehler, hinweise } = this.p; if (fehler.length) return [fehler[0], 'schlecht']; if (entwurf.loesung) return ['Lösbar! Du hast es selbst bewiesen.', 'gut']; return [hinweise[0] || 'Sieht gut aus. Jetzt selbst ausprobieren.', 'info']; },

  // ── HTML-Teil ──
  bank(an) {
    const el = document.getElementById('bank'); document.body.classList.toggle('werkstatt', an); this.dom = !!el; if (!el) return; if (!an) { this.blattZu(); return; }
    if (!this.gebaut) { this.gebaut = true; this.bauen(el); } this.leiste();
  },
  bauen(el) {
    const mach = (t, o = {}, ...k) => { const e = document.createElement(t); for (const q in o) if (q.startsWith('on')) e.addEventListener(q.slice(2), o[q]); else if (q === 'text') e.textContent = o[q]; else if (q === 'class') e.className = o[q]; else e.setAttribute(q, o[q]); e.append(...k); return e; }; this.mach = mach;
    const knopf = (t, f, c = '', titel = '') => mach('button', { type: 'button', class: c, text: t, title: titel || t, onclick: () => { Ton.init(); f(); } }); this.knopf = knopf;
    this.wzEl = mach('div', { class: 'wz', role: 'group', 'aria-label': 'Werkzeuge' }); this.wzKn = WERKZEUG.map(([c, n]) => { const cv = mach('canvas', { width: K, height: K }), b = mach('button', { type: 'button', title: n, 'aria-label': n, onclick: () => { Ton.init(); this.waehle(c); } }, cv); this.wzEl.append(b); return [c, b, cv]; });
    this.wzName = mach('div', { class: 'wzname' }); this.standEl = mach('div', { class: 'stand', role: 'status' }); this.fuellKn = knopf('Fläche füllen', () => { this.fuellen = !this.fuellen; this.hand = false; this.leiste(); }); this.lupeKn = knopf('Lupe', () => { this.lupe = this.lupe > 1 ? 1 : 2; if (this.lupe > 1) { const z = this.mass(); this.kx = this.cx * z - W / 2; this.ky = this.cy * z - H / 2; } else this.hand = false; this.leiste(); }); this.handKn = knopf('Verschieben', () => { this.hand = !this.hand; this.leiste(); });
    el.append(mach('div', { class: 'oben' }, knopf('▶ Ausprobieren', () => this.probieren(), 'los'), knopf('↶ Zurück', () => this.zurueck())), this.standEl, this.wzEl, this.wzName,
      mach('div', { class: 'reihe' }, this.fuellKn, this.lupeKn, this.handKn), mach('div', { class: 'reihe' }, knopf('Einstellen', () => this.blattEinstellen()), knopf('Meine Höhlen', () => this.blattRegal()), knopf('Speichern', () => this.speichern())), mach('div', { class: 'reihe' }, knopf('Weitergeben', () => this.blattWeiter()), knopf('Einlesen', () => this.blattLesen()), knopf('Neu', () => this.blattNeu())), mach('div', { class: 'reihe' }, knopf('Zum Titelbild', () => { this.merke(); los('titel'); })));
    this.blattEl = document.getElementById('blatt');
  },
  leiste() {
    if (!this.dom || !this.gebaut) return; const g = entwurf.gegend; for (const [c, b, cv] of this.wzKn) { const an = c === this.wz || DREHT[c]?.includes(this.wz), z = an ? this.wz : c; b.classList.toggle('an', !!an && !this.hand); const [t, r = 0] = ZEICHEN[z], w = { b: 1, typ: [t], z: [r], u: [0], m: [0], laut: -1 }; aufCanvas(cv, t === ERDE ? erdKachel(g, 0, 15) : t === FELS ? felsKachel(g, 1, 15) : t === LEER ? gangKachel(g, 1) : t === AUSGANG ? ausgangKachel(g, 1, 0) : t === PILZ ? pilzKachel(1, 3) : t === BODO ? bodoKachel() : dingKachel(w, 0, g, 60), g); }
    const n = WERKZEUG.find(([c]) => c === this.wz || DREHT[c]?.includes(this.wz)); this.wzName.textContent = this.hand ? 'Karte verschieben' : n[1] + (DREHT[n[0]] ? ' (noch mal antippen: drehen)' : ''); const [s, k] = this.stand(); this.standEl.textContent = s; this.standEl.className = 'stand ' + k;
    this.fuellKn.classList.toggle('an', this.fuellen); this.lupeKn.classList.toggle('an', this.lupe > 1); this.handKn.classList.toggle('an', !!this.hand); this.handKn.disabled = this.lupe < 2;
  },
  blattAuf(titel, ...k) { this.blatt = true; this.blattEl.replaceChildren(this.mach('h2', { text: titel }), ...k); this.blattEl.hidden = false; }, blattZu() { this.blatt = false; if (this.blattEl) { this.blattEl.hidden = true; this.blattEl.replaceChildren(); } this.leiste && this.leiste(); },
  fussreihe(...k) { return this.mach('div', { class: 'reihe' }, ...k, this.knopf('Schließen', () => this.blattZu())); },
  blattEinstellen() {
    const h = entwurf, m = this.mach, zahl = (v, a, b) => m('input', { type: 'number', min: a, max: b, value: v, inputmode: 'numeric' }), wahl = (L, v) => { const s = m('select'); L.forEach(([w, t]) => { const o = m('option', { value: w, text: t }); if (String(w) === String(v)) o.selected = true; s.append(o); }); return s; }, feld = (t, e) => m('label', {}, m('span', { text: t }), e);
    const name = m('input', { type: 'text', maxlength: GRENZE.name, value: h.name }), geg = wahl(GEGENDEN.map((q, i) => [i, q.name]), h.gegend), ziel = zahl(h.ziel, 1, 999), sek = zahl(h.zeit, GRENZE.zeitMin, GRENZE.zeitMax), bal = zahl(h.balken, 0, 9), wa = wahl([[0, 'kein Wasser'], [1, 'steigt langsam'], [2, 'steigt schnell'], [3, 'steht still']], !h.wasser ? 0 : !h.wasser[1] ? 3 : h.wasser[1] > 12 ? 1 : 2), ws = zahl(h.wasser ? h.h - h.wasser[0] : 2, 0, h.h - 2), wo = zahl(h.wasser ? h.h - h.wasser[2] : h.h - 4, 0, h.h - 2), gr = wahl(GROESSEN.map(([b, q, t]) => [b + 'x' + q, `${t} (${b} × ${q})`]).concat(GROESSEN.some(([b, q]) => b === h.b && q === h.h) ? [] : [[h.b + 'x' + h.h, `${h.b} × ${h.h}`]]), h.b + 'x' + h.h), info = m('p', { class: 'klein', text: `In der Höhle liegen ${zaehle(h.karte, '*')} Kristalle. Lampenöl zählt in Schritten.` });
    this.blattAuf('Einstellen', feld('Name', name), feld('Aussehen', geg), feld('Kristalle zum Öffnen', ziel), feld('Lampenöl (Schritte)', sek), feld('Balken im Gepäck', bal), feld('Grundwasser', wa), feld('Wasserhöhe am Anfang (Zeilen)', ws), feld('Höchster Stand (Zeilen)', wo), feld('Größe', gr), info, this.fussreihe(this.knopf('Übernehmen', () => {
      if (!NAME_OK.test(name.value.trim())) { info.textContent = 'Im Namen gehen nur Buchstaben, Ziffern und einfache Satzzeichen.'; info.className = 'klein rot'; return; }
      const i = (e, a, b, d) => { const v = Math.round(+e.value); return Number.isFinite(v) ? clamp(v, a, b) : d; }, l = h.loesung, vor = JSON.stringify([h.karte, h.ziel, h.zeit, h.balken, h.wasser]);
      this.aendern((q) => { q.name = name.value.trim(); q.gegend = +geg.value; q.ziel = i(ziel, 1, 999, q.ziel); q.zeit = i(sek, GRENZE.zeitMin, GRENZE.zeitMax, q.zeit); q.balken = i(bal, 0, 9, 0); const [b, hh] = gr.value.split('x').map(Number); if (b !== q.b || hh !== q.h) groesse(q, b, hh); const start = clamp(q.h - i(ws, 0, q.h - 2, 2), 2, q.h), oben = Math.min(start, clamp(q.h - i(wo, 0, q.h - 2, 2), 2, q.h)), art = +wa.value; q.wasser = art ? [start, art === 3 ? 0 : art === 1 ? 18 : 8, art === 3 ? start : oben] : null; });
      if (vor === JSON.stringify([entwurf.karte, entwurf.ziel, entwurf.zeit, entwurf.balken, entwurf.wasser])) { entwurf.loesung = l; this.merke(); } this.blattZu();
    }, 'los')));
  },
  speichern() { const k = JSON.parse(JSON.stringify(entwurf)); let platz = regal.findIndex((q) => q.name === k.name); if (platz < 0) { if (regal.length >= PLAETZE) { this.melde('Das Regal ist voll. Lösch erst eine alte Höhle.'); return; } platz = regal.length; } regal[platz] = k; regalPlatz = platz; this.melde(Speicher.schreib('regal', regal) ? `„${k.name}“ liegt im Regal.` : 'Der Browser lässt mich hier nichts speichern. Gib sie als Text weiter.'); Ton.fxAb('balken'); },
  blattRegal() {
    const m = this.mach, L = m('div', { class: 'liste' }), bauen = () => { L.replaceChildren(); if (!regal.length) L.append(m('p', { text: 'Noch leer. „Speichern“ legt die Höhle hier ab.' })); regal.forEach((h, i) => { let sicher = false; const weg = this.knopf('Löschen', () => { if (!sicher) { sicher = true; weg.textContent = 'Wirklich?'; return; } regal.splice(i, 1); Speicher.schreib('regal', regal); bauen(); }); L.append(m('div', { class: 'eintrag' }, m('b', { text: h.name }), m('span', { text: h.loesung ? ' ✓ lösbar' : ' noch unbewiesen' }), this.knopf('Öffnen', () => { this.laden(h); this.blattZu(); }), weg)); }); }; bauen();
    const v = m('select', { 'aria-label': 'Vorlage' }); HOEHLEN.forEach((h, i) => v.append(m('option', { value: i, text: `${i + 1}. ${h.name}` }))); this.blattAuf('Meine Höhlen', L, m('p', { class: 'klein', text: 'Oder eine aus dem Spiel als Vorlage nehmen und umbauen:' }), m('div', { class: 'reihe' }, v, this.knopf('Als Vorlage', () => { const h = HOEHLEN[+v.value]; this.laden({ ...h, name: ('Umbau ' + h.name).slice(0, GRENZE.name).trim(), loesung: '' }); this.blattZu(); })), this.fussreihe());
  },
  laden(h) { this.rueck.push(JSON.stringify(entwurf)); entwurf = saeubern(h) || entwurf; this.cx = this.cy = 1; this.merke(); this.pruefen(); },
  blattNeu() { this.blattAuf('Neue Höhle', this.mach('p', { text: 'Die jetzige verschwindet vom Tisch. Mit „Zurück“ kommt sie wieder.' }), this.mach('div', { class: 'reihe' }, this.knopf('Nur Erde', () => { this.laden(neuerEntwurf(entwurf.b, entwurf.h)); this.blattZu(); }), this.knopf('Würfeln', () => { this.laden({ ...neuerEntwurf(entwurf.b, entwurf.h), gegend: entwurf.gegend, ...wuerfelHoehle(entwurf), name: 'Gewürfelt' }); this.blattZu(); }, 'los')), this.fussreihe()); },
  blattWeiter() {
    const m = this.mach; if (this.p.fehler.length) { this.blattAuf('Weitergeben', m('p', { class: 'rot', text: 'So geht es noch nicht: ' + this.p.fehler[0] }), this.fussreihe()); return; }
    const t = alsText(entwurf), a = m('textarea', { readonly: '', rows: 6, spellcheck: 'false', 'aria-label': 'Höhlentext' }), info = m('p', { class: 'klein', text: entwurf.loesung ? 'Deine Lösung ist als Beweis dabei. Wer die Höhle einliest, sieht: Sie ist lösbar.' : 'Achtung: Du hast sie noch nicht selbst geschafft. Sie geht als „noch unbewiesen“ auf die Reise.' }); a.value = t;
    this.blattAuf('Weitergeben', m('p', { text: 'Dieser Text ist die ganze Höhle. Kopieren und verschicken.' }), a, info, this.fussreihe(this.knopf('Kopieren', async () => { let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch { a.focus(); a.select(); try { ok = document.execCommand('copy'); } catch { /* dann von Hand */ } } info.textContent = ok ? 'Kopiert.' : 'Bitte den markierten Text von Hand kopieren.'; }, 'los'), this.knopf('Als Datei', () => { const u = URL.createObjectURL(new Blob([t + '\n'], { type: 'text/plain' })), l = m('a', { href: u, download: entwurf.name.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.maulheld.txt' }); l.click(); setTimeout(() => URL.revokeObjectURL(u), 2000); info.textContent = 'Die Datei liegt bei deinen Downloads.'; })));
  },
  blattLesen() {
    const m = this.mach, a = m('textarea', { rows: 6, spellcheck: 'false', placeholder: 'Höhlentext hier einfügen', 'aria-label': 'Höhlentext' }), info = m('p', { class: 'klein', text: 'Der Text wird erst geprüft und dann geöffnet.' }), datei = m('input', { type: 'file', accept: '.txt,text/plain', 'aria-label': 'Datei wählen', onchange: async () => { const f = datei.files[0]; if (!f) return; if (f.size > GRENZE.text * 2) { info.textContent = 'Die Datei ist viel zu groß.'; info.className = 'klein rot'; return; } a.value = await f.text(); } });
    this.blattAuf('Einlesen', a, datei, info, this.fussreihe(this.knopf('Prüfen und öffnen', () => { const r = ausText(a.value); if (r.fehler) { info.textContent = r.fehler; info.className = 'klein rot'; Ton.fxAb('zu'); return; } this.laden(r.hoehle); Ton.fxAb('offen'); this.blattZu(); this.melde(r.hoehle.loesung ? `„${r.hoehle.name}“ ist da. Die Lösung wurde nachgespielt: lösbar.` : `„${r.hoehle.name}“ ist da. Ob sie lösbar ist, weiß noch keiner.`); }, 'los')));
  },
};
function groesse(q, b, h) { const alt = q.karte, B = q.b, H1_ = q.h, neu = [...leereKarte(b, h)].map((c) => (c === '@' || c === 'X' ? '.' : c)); for (let y = 1; y < Math.min(h, H1_) - 1; y++) for (let x = 1; x < Math.min(b, B) - 1; x++) neu[y * b + x] = alt[y * B + x]; if (!neu.includes('@')) neu[b + 1] = '@'; if (!neu.includes('X')) neu[(h - 1) * b - 2] = 'X'; q.b = b; q.h = h; q.karte = neu.join(''); }
const bodoKachel = () => kachel('bodo', () => bodo(0, 0, { art: 'steht' }), K + 4, 2);
function aufCanvas(cv, c, g) { const x = cv.getContext('2d'), d = x.createImageData(K, K), u = new Uint32Array(d.data.buffer); for (let j = 0; j < K; j++) for (let i = 0; i < K; i++) { const f = c.d[(j + c.rand) * c.n + i + c.rand]; u[j * K + i] = LUT[f === NIX ? FARBEN[g].gang[1] : f]; } x.putImageData(d, 0, 0); }
