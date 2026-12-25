// ─── Spielkern ───────────────────────────────────────────────────────────────
// Ein zellulärer Automat ohne Zufall, ohne Uhr und ohne Bild. Eine Welt ist ein Satz kleiner Felder,
// schritt(w, eingabe) rechnet genau einen Takt weiter. Gleiche Eingaben ergeben immer dieselbe Welt.
// Reihenfolge je Takt: A Bodo · B lose Dinge (unten nach oben, links nach rechts) · C Tiere (oben nach unten,
// links nach rechts) · D Balken, Pilze, Wasser, Luft, Lampe. Die Regeln stehen ausführlich in docs/TECHNIK.md.
const LEER = 0, ERDE = 1, FELS = 2, STEIN = 3, KRISTALL = 4, AUSGANG = 5, BALKEN = 6, FASS = 7, PUMPE = 8, PILZ = 9,
  ASSEL = 10, SCHNECKE = 11, FLEDER = 12, OLM = 13, KUGEL = 14, BODO = 15;
// Zeichen in Karten und Höhlentexten. Tiere mit Laufrichtung haben mehrere Zeichen.
const ZEICHEN = { ' ': [LEER], '.': [ERDE], '#': [FELS], 'O': [STEIN], '*': [KRISTALL], 'X': [AUSGANG], 'H': [BALKEN], 'U': [FASS], 'P': [PUMPE], 'T': [PILZ],
  '<': [ASSEL, 1], '>': [ASSEL, 2], '^': [ASSEL, 3], 'v': [ASSEL, 4], '(': [SCHNECKE, 1], ')': [SCHNECKE, 2], 'W': [FLEDER], 'S': [OLM], '@': [BODO] };
const RUHT = 0, WACKELT = 1, FAELLT = 2, STEIGT = 3;                 // Zustand loser Dinge
const LOSE = new Uint8Array(16), RUND = new Uint8Array(16), TIER = new Uint8Array(16);
for (const t of [STEIN, KRISTALL, FASS, KUGEL]) LOSE[t] = RUND[t] = 1;
for (const t of [ASSEL, SCHNECKE, FLEDER, OLM]) TIER[t] = 1;
const REGEL = { balken: 14, pilz: 8, luft: 14, kugel: 30, tier: 2, schnecke: 4 };   // alles in Takten
const PUNKTE = { kristall: 40, extra: 90, pilz: 5, assel: 60, fleder: 120, olm: 150 };

// Eingabe je Takt: 0 warten, 1–4 gehen (links rechts hoch runter), 5–8 nur graben, 9–12 gehen und einen Balken zurücklassen
const TASTEN = '.lrudLRUDabce';

function neueWelt(h, opt = {}) {
  const b = h.b, H = h.h, n = b * H, w = {
    b, h: H, n, typ: new Uint8Array(n), z: new Uint8Array(n), u: new Uint8Array(n), m: new Uint8Array(n),
    t: 0, p: 0, blick: 2, stemm: 0, ziel: h.ziel, zeit: opt.ohneUhr ? 0 : Math.round(h.zeit * (opt.zeitfaktor || 1)), balken: h.balken || 0,
    pegel: h.wasser ? h.wasser[0] : H, pegel0: h.wasser ? h.wasser[0] : H, stand: h.wasser ? h.wasser[2] : H, anstieg: h.wasser ? h.wasser[1] : 0, flut: 0,
    luft: REGEL.luft, laut: -1, kristalle: 0, punkte: 0, status: 'spiel', grund: '', pilze: false,
    zahl: { schub: 0, gesetzt: 0, pilz: 0, tauch: 0, tier: 0, erde: 0, graben: 0, pumpe: 0, laerm: 0 }, ev: [],
  };
  for (let i = 0; i < n; i++) { const [t, z = 0] = ZEICHEN[h.karte[i]]; w.typ[i] = t; w.z[i] = z; if (t === BODO) w.p = i; if (t === PILZ) w.pilze = true; }
  return w;
}
const kopie = (w) => ({ ...w, typ: w.typ.slice(), z: w.z.slice(), u: w.u.slice(), m: w.m.slice(), zahl: { ...w.zahl }, ev: [] });
const nass = (w, i) => i >= w.pegel * w.b;                            // liegt dieses Feld unter dem Wasserspiegel?
const wohin = (w, d) => (d === 1 ? -1 : d === 2 ? 1 : d === 3 ? -w.b : d === 4 ? w.b : 0);
const GEGEN = [0, 2, 1, 4, 3];

function schritt(w, e) {
  if (w.status !== 'spiel') return w;
  w.ev.length = 0; w.m.fill(0); w.t++;
  bodoZieht(w, e);
  if (w.status === 'spiel') { loses(w); if (w.status === 'spiel') tiere(w); if (w.status === 'spiel') uhren(w); }
  return w;
}
const melde = (w, was, i, x) => w.ev.push([was, i, x]);
function setz(w, i, t, z = 0, u = 0) { w.typ[i] = t; w.z[i] = z; w.u[i] = u; }
function ruecke(w, i, j, z, d) { w.typ[j] = w.typ[i]; w.z[j] = z; w.u[j] = w.u[i]; w.m[j] = d; setz(w, i, LEER); }
function ende(w, grund) { w.status = 'tot'; w.grund = grund; melde(w, 'tot', w.p, grund); }
function nimm(w, i) { w.kristalle++; const extra = w.kristalle > w.ziel; w.punkte += extra ? PUNKTE.extra : PUNKTE.kristall; melde(w, 'kristall', i, extra); if (w.kristalle === w.ziel) melde(w, 'offen', i); }
function laerm(w, i) { w.laut = i; w.zahl.laerm++; }

// ── A. Bodo ──
function bodoZieht(w, e) {
  const d = e ? ((e - 1) & 3) + 1 : 0, art = e ? (e - 1) >> 2 : 0, i = w.p, alt = w.stemm; w.stemm = 0;
  if (!d) return;
  if (d < 3) w.blick = d;
  const j = i + wohin(w, d), t = w.typ[j];
  if (art === 1) {                                                     // nur graben, stehen bleiben
    if (t === ERDE) { setz(w, j, LEER); w.zahl.graben++; w.zahl.erde++; melde(w, 'grab', j); }
    else if (t === PILZ) { setz(w, j, LEER); w.zahl.pilz++; w.punkte += PUNKTE.pilz; melde(w, 'pilz', j); }
    else if (t === KRISTALL) { setz(w, j, LEER); nimm(w, j); }
    else if (t === BALKEN) { if (!w.u[j]) w.balken++; setz(w, j, LEER); melde(w, 'balkenauf', j); }
    return;
  }
  if (t === ERDE) { w.zahl.erde++; melde(w, 'grab', j); }
  else if (t === LEER) melde(w, 'lauf', j);
  else if (t === KRISTALL) nimm(w, j);
  else if (t === PILZ) { w.zahl.pilz++; w.punkte += PUNKTE.pilz; melde(w, 'pilz', j); }
  else if (t === BALKEN) { if (!w.u[j]) w.balken++; melde(w, 'balkenauf', j); }
  else if (t === AUSGANG) { if (w.kristalle < w.ziel) { melde(w, 'zu', j); return; } setz(w, i, LEER); w.p = j; w.m[j] = d; w.status = 'gewonnen'; melde(w, 'raus', j); return; }
  else if (t === PUMPE) { if (w.pegel < w.h) { w.pegel++; w.flut = 0; w.zahl.pumpe++; melde(w, 'pumpe', j); } return; }
  else if (LOSE[t]) {                                                  // schieben: ein Takt stemmen, ein Takt rücken
    const k = j + wohin(w, d); if (d > 2 || w.z[j] >= FAELLT || w.typ[k] !== LEER) return;
    if (alt !== d) { w.stemm = d; melde(w, 'stemmt', j); return; }
    ruecke(w, j, k, RUHT, d); w.zahl.schub++; laerm(w, k); melde(w, 'schub', k);
  }
  else if (TIER[t] && t !== SCHNECKE) return ende(w, NAME_TIER[t]);
  else return;
  setz(w, j, BODO); w.m[j] = d; w.p = j; setz(w, i, LEER);
  if (art === 2 && w.balken > 0) { setz(w, i, BALKEN); w.balken--; w.zahl.gesetzt++; melde(w, 'balken', i); }
}
const NAME_TIER = { [ASSEL]: 'assel', [FLEDER]: 'fleder', [OLM]: 'olm' };

// ── B. Lose Dinge: Steine, Kristalle, Fässer, eingerollte Asseln ──
function loses(w) {
  const { b, typ, z, m } = w;
  for (let y = w.h - 2; y > 0; y--) for (let i = y * b, bis = i + b; i < bis; i++) {
    const t = typ[i]; if (!LOSE[t] || m[i]) continue;
    const s = z[i], unter = i + b, tu = typ[unter];
    if (t === KUGEL) { if (w.u[i] & 63) w.u[i]--; if (!(w.u[i] & 63) && s === RUHT) { setz(w, i, ASSEL, w.u[i] >> 6 ? 2 : 1); melde(w, 'entrollt', i); continue; } }
    if (t === FASS && nass(w, i)) {                                    // Leichtes steigt, bis es oben schwimmt
      const o = i - b, oo = o - b;
      if (nass(w, o) && typ[o] === LEER) ruecke(w, i, o, STEIGT, 3);
      else if (nass(w, o) && LOSE[typ[o]] && typ[o] !== FASS && z[o] < FAELLT && oo > 0 && typ[oo] === LEER) { ruecke(w, o, oo, RUHT, 3); ruecke(w, i, o, STEIGT, 3); }   // samt dem einen Ding, das darauf liegt
      else z[i] = RUHT;
      continue;
    }
    if (tu === LEER) { if (s === RUHT) { z[i] = WACKELT; melde(w, 'wackelt', i); } else ruecke(w, i, unter, FAELLT, 4); continue; }
    if (s === FAELLT) {                                                // Aufprall
      if (tu === BODO) { if (t !== KRISTALL) return ende(w, 'stein'); setz(w, i, LEER); nimm(w, i); continue; }
      if (TIER[tu]) getroffen(w, unter, tu);
      laerm(w, i); melde(w, 'plumps', i, t);
    }
    if (RUND[tu] && z[unter] < FAELLT) {                               // auf Rundem rollt es weg, links vor rechts
      const d = typ[i - 1] === LEER && typ[unter - 1] === LEER ? 1 : typ[i + 1] === LEER && typ[unter + 1] === LEER ? 2 : 0;
      if (d) { if (s === RUHT) { z[i] = WACKELT; melde(w, 'wackelt', i); } else ruecke(w, i, i + wohin(w, d), FAELLT, d); continue; }
    }
    z[i] = RUHT;
  }
}
function getroffen(w, i, t) {
  if (t === ASSEL) { setz(w, i, KUGEL, RUHT, REGEL.kugel | (w.z[i] === 2 || w.z[i] === 4 ? 64 : 0)); w.punkte += PUNKTE.assel; }
  else if (t === FLEDER) { setz(w, i, LEER); w.punkte += PUNKTE.fleder; }
  else if (t === OLM) { setz(w, i, KRISTALL); w.punkte += PUNKTE.olm; }
  else return;                                                         // das Schneckenhaus hält alles aus
  w.zahl.tier++; melde(w, 'getroffen', i, t);
}

// ── C. Höhlentiere ──
function tiere(w) {
  const { typ, z, m } = w, geht = w.t % REGEL.tier === 0, kriecht = w.t % REGEL.schnecke === 0;
  for (let i = w.b; i < w.n - w.b; i++) {
    const t = typ[i]; if (!TIER[t] || m[i]) continue;
    if (t === ASSEL) {                                                 // geradeaus, am Hindernis kehrt
      if (!geht) continue; const d = z[i], j = i + wohin(w, d);
      if (typ[j] === BODO) return ende(w, 'assel'); if (typ[j] === LEER) ruecke(w, i, j, d, d); else z[i] = GEGEN[d];
    } else if (t === SCHNECKE) {                                       // wie die Assel, nur langsam, harmlos und mit Appetit auf Pilze
      if (!kriecht) continue; const d = z[i], j = i + wohin(w, d);
      if (typ[j] === LEER || typ[j] === PILZ) { if (typ[j] === PILZ) melde(w, 'mampf', j); ruecke(w, i, j, d, d); } else z[i] = GEGEN[d];
    } else if (t === FLEDER) {                                         // hängt, bis jemand genau darunter steht
      const u = i + w.b;
      if (z[i] === 0) { let k = u; while (typ[k] === LEER && !nass(w, k)) k += w.b; if (typ[k] === BODO) { z[i] = 1; melde(w, 'fiept', i); } }
      else if (z[i] === 1) { if (typ[u] === BODO) return ende(w, 'fleder'); if (typ[u] === LEER && !nass(w, u)) ruecke(w, i, u, 1, 4); else z[i] = 2; }
      else if (geht) { if (typ[i - w.b] === LEER) ruecke(w, i, i - w.b, 2, 3); else if (typ[i - w.b] === BODO) return ende(w, 'fleder'); else z[i] = 0; }
    } else if (geht && w.laut >= 0) {                                  // blind, aber mit gutem Gehör: kriecht zum letzten Geräusch
      const d = olmWeg(w, i); if (!d) continue; const j = i + wohin(w, d);
      if (typ[j] === BODO) return ende(w, 'olm'); ruecke(w, i, j, 0, d);
    }
  }
}
// Kürzester Weg zu dem erreichbaren Feld, das dem Geräusch am nächsten liegt. Bei Gleichstand: links, rechts, hoch, runter.
let OLM_VON = new Int16Array(0), OLM_Q = new Int16Array(0);
function olmWeg(w, start) {
  if (OLM_VON.length < w.n) { OLM_VON = new Int16Array(w.n); OLM_Q = new Int16Array(w.n); }
  const b = w.b, lx = w.laut % b, ly = (w.laut / b) | 0, weit = (i) => Math.abs((i % b) - lx) + Math.abs(((i / b) | 0) - ly);
  OLM_VON.fill(-1, 0, w.n); OLM_VON[start] = start; OLM_Q[0] = start; let best = start, bw = weit(start);
  for (let a = 0, e = 1; a < e && bw; a++) { const i = OLM_Q[a]; for (let d = 1; d < 5; d++) { const j = i + wohin(w, d); if (OLM_VON[j] >= 0 || (w.typ[j] !== LEER && w.typ[j] !== BODO)) continue; OLM_VON[j] = i; OLM_Q[e++] = j; const q = weit(j); if (q < bw) { bw = q; best = j; } } }
  if (best === start) return 0; while (OLM_VON[best] !== start) best = OLM_VON[best];
  const q = best - start; return q === -1 ? 1 : q === 1 ? 2 : q < 0 ? 3 : 4;
}

// ── D. Balken, Pilze, Wasser, Luft, Lampe ──
function uhren(w) {
  const { typ, u, b } = w;
  for (let i = b; i < w.n - b; i++) if (typ[i] === BALKEN) {
    if (u[i]) { if (--u[i] === 0) { setz(w, i, LEER); melde(w, 'bricht', i); } else if (u[i] === 5) melde(w, 'knarrt', i); }
    else if (LOSE[typ[i - b]] && w.z[i - b] === RUHT) { u[i] = REGEL.balken; melde(w, 'knarrt', i); }
  }
  if (w.pilze && w.t % REGEL.pilz === 0) pilzRunde(w);
  if (w.anstieg && w.pegel > w.stand && ++w.flut >= w.anstieg) { w.flut = 0; w.pegel--; melde(w, 'flut', w.pegel * b); }
  if (nass(w, w.p)) { w.zahl.tauch++; if (--w.luft < 0) return ende(w, 'luft'); if (w.luft < 5) melde(w, 'blubb', w.p); } else w.luft = REGEL.luft;
  if (w.zeit && w.t >= w.zeit) ende(w, 'lampe');
}
// Drei Nachbarn: ein neuer Pilz. Zwei oder drei: er bleibt. Sonst vergeht er. (John Conway, 1970)
function pilzRunde(w) {
  const { typ, b } = w, neu = [], weg = [];
  for (let i = b + 1; i < w.n - b - 1; i++) {
    const t = typ[i]; if (t !== PILZ && t !== LEER) continue;
    let k = 0; for (const o of [-b - 1, -b, -b + 1, -1, 1, b - 1, b, b + 1]) if (typ[i + o] === PILZ) k++;
    if (t === PILZ ? k < 2 || k > 3 || nass(w, i) : k === 3 && !nass(w, i)) (t === PILZ ? weg : neu).push(i);
  }
  for (const i of weg) setz(w, i, LEER); for (const i of neu) setz(w, i, PILZ);
  if (weg.length + neu.length) { melde(w, 'pilzrunde', neu[0] ?? weg[0]); } w.pilzneu = neu; w.pilzweg = weg;
}

// Eingabefolgen als Text: Zahl vor Zeichen heißt „so oft“. '3l2.R' = lll..R
const packen = (a) => { let s = ''; for (let i = 0; i < a.length;) { let k = i; while (k < a.length && a[k] === a[i]) k++; s += (k - i > 1 ? k - i : '') + TASTEN[a[i]]; i = k; } return s; };
const auspacken = (s) => { const a = []; for (const q of s.matchAll(/(\d*)([.lrudLRUDabce])/g)) for (let k = q[1] ? +q[1] : 1; k > 0; k--) a.push(TASTEN.indexOf(q[2])); return a; };
// Spielt eine Eingabefolge ab und liefert die Welt am Ende
function abspielen(h, folge, opt) { const w = neueWelt(h, opt); for (const e of typeof folge === 'string' ? auspacken(folge) : folge) { if (w.status !== 'spiel') break; schritt(w, e); } return w; }
