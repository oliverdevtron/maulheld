// ─── Szenen: Vorspann, Titel, Menüs ──────────────────────────────────────────
// Eine Szene hat start(), schritt() (50-mal pro Sekunde) und male().
let szene = null, T = 0;
const Szenen = {};
function los(name, arg) { if (szene && szene.weg) szene.weg(); szene = Szenen[name]; T = 0; E.neu = {}; E.tipp.length = 0; E.zeiger = null; if (szene.start) szene.start(arg); }
const blink = (n = 5) => (T >> n) & 1;
const TOUCH = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
const leer = (c = SCHWARZ) => { gerahmt = false; bildVoll(); cls(c); };
const mittig = (s, y, c, sc = 1) => { s = gross(s); schatten(s, Math.round((W - s.length * 8 * sc) / 2), y, c, sc); };
const drin = (r, z) => z && z.x >= r[0] && z.x < r[0] + r[2] && z.y >= r[1] && z.y < r[1] + r[3];
function tonTasten() {   // 7 Ton, 8 leise, 9 Bildzeilen, 0 Vollbild: überall gleich
  let s = null; for (const k of E.tipp) { if (k === '7') { Ton.schalte('an'); s = Ton.an ? 'TON AN' : 'TON AUS'; } if (k === '8') { Ton.schalte('psst'); s = Ton.psst ? 'LEISER MODUS' : 'VOLLE LAUTSTÄRKE'; } if (k === '9') { S.crt = !S.crt; merkEinstellung(); s = S.crt ? 'BILDZEILEN AN' : 'BILDZEILEN AUS'; } if (k === '0') vollbild(); }
  return s;
}
// Holztafel für Texte
function tafel(x, y, w, h) { rect(x - 1, y - 1, w + 2, h + 3, SCHWARZ); rect(x, y, w, h, H1); for (let j = 0; j < h; j += 13) { rect(x, y + j, w, 1, H0); rect(x, y + j + 1, w, 1, H2); for (let i = 0; i < w; i += 1) if (hasch(i >> 3, j, 77) > 0.8) px(x + i, y + j + 5 + ((i >> 3) & 3), H0); } rect(x + 3, y + 3, w - 6, h - 6, G0); box(x + 3, y + 3, w - 6, h - 6, H0); for (const [a, b] of [[x + 1, y + 1], [x + w - 3, y + 1], [x + 1, y + h - 3], [x + w - 3, y + h - 3]]) rect(a, b, 2, 2, H4); }
// Menü: Liste aus [Text, Aktion]. Tasten, Gamepad und Antippen wählen gleich aus.
function menueSchritt(m, L, x, y, w, z) {
  if (E.n('d')) { m.w = (m.w + 1) % L.length; Ton.fxAb('zahl'); } if (E.n('u')) { m.w = (m.w + L.length - 1) % L.length; Ton.fxAb('zahl'); }
  m.w = Math.min(m.w, L.length - 1); let tun = T > 8 && (E.n('start') || E.n('F'));
  if (E.zeiger) L.forEach((_, i) => { if (drin([x, y + i * z - (z - 8) / 2, w, z], E.zeiger)) { m.w = i; tun = true; } });
  if (tun) { Ton.fxAb('wahl'); L[m.w][1](); return true; }
  const s = E.n('l') ? -1 : E.n('r') ? 1 : 0; if (s && L[m.w][2]) { Ton.fxAb('zahl'); L[m.w][2](s); }
  return false;
}
function menueMalen(m, L, x, y, z, c = G5) { L.forEach((q, i) => { schatten(q[0], x, y + i * z, i === m.w ? Y2 : c); if (i === m.w) { const a = x - 13 + (blink(3) ? 1 : 0); stempelKlein(a, y + i * z - 1); } }); }
const stempelKlein = (x, y) => { poly([[x + 4, y], [x + 8, y + 4], [x + 6, y + 9], [x + 2, y + 9], [x, y + 4]], SCHWARZ); poly([[x + 4, y + 1], [x + 7, y + 4], [x + 5, y + 8], [x + 3, y + 8], [x + 1, y + 4]], Y2); px(x + 3, y + 3, Y3); px(x + 3, y + 4, Y3); };

// ── 0. Browser geben Ton erst nach einem Tastendruck frei ──
Szenen.auf = {
  start() { Ton.stille(); },
  schritt() { if (T > 5 && (E.weiter() || E.n('esc') || E.tipp.length)) { Ton.init(); Ton.fxAb('klick'); los('logo'); } },
  male() {   // nur eine Helmlampe im Dunkeln
    leer(); const x = 240, y = 132, r = 34 + Math.sin(T * 0.07) * 3; for (let j = -46; j <= 46; j++) for (let i = -46; i <= 46; i++) { const d = Math.sqrt(i * i + j * j) + BAYER[((j & 3) << 2) + (i & 3)] * 0.9; if (d < r * 0.42) px(x + i, y + j, H1); else if (d < r) px(x + i, y + j, H0); }
    disc(x, y, 7, G2); disc(x, y, 5.4, Y3); disc(x - 1, y - 1, 2.4, WEISS); mittig(TOUCH ? 'ANTIPPEN' : 'TASTE DRÜCKEN', 198, blink(5) ? WEISS : G4);
  },
};

// ── 1. Das Zeichen von Wissmann Soft: ein W, um dessen mittlere Spitze sich ein S windet ──
// Von Oliver abgenommen. Form und Bewegung bitte so lassen, ein Test vergleicht sie mit der Vorlage.
// wsLogo(t) liefert für das Bild t (50 pro Sekunde) 25 Zeilen zu 40 Feldern: [Zeichen, Farbe] oder null.
const WS_FARBEN = { w: WSW, s: WSS, s2: WSHELL, t: WSHELL, d: WSGRAU };
function wsLogo(t){
  const B=40,H=25,g=Array.from({length:H},()=>Array(B).fill(null));
  const setz=(x,y,z,f)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&x<B&&y>=0&&y<H)g[y][x]=z===' '?null:[z,f];};
  // W: vier Balken, baut sich von oben auf
  const P=[[3,2],[11,18],[19.5,5],[28,18],[36,1]], bisY=1+t/4;
  for(let i=0;i<4;i++){const[a,b]=P[i],[c,d]=P[i+1];
    for(let y=Math.min(b,d);y<=Math.max(b,d);y++){ if(y>bisY)continue;
      const x=a+(c-a)*(y-b)/(d-b); for(let k=-1;k<=1;k++)setz(x+k,y,'W',WS_FARBEN.w);}}
  // S: zwei Bögen, schlängelt sich von unten nach oben, mal vor, mal hinter dem W
  const N=400, s=[];
  for(let i=0;i<=N;i++){const u=i/N; let a,cy;
    if(u<.5){a=(-155+u*2*245)*Math.PI/180;cy=11.5;}else{a=(270-(u-.5)*2*245)*Math.PI/180;cy=5;}
    s.push([19.5+5.5*Math.cos(a),cy-3.25*Math.sin(a),u]);}
  const kopf=(t-70)/110, vorn=u=>Math.floor(u*4+.5)%2===0, W=g.map(r=>r.slice());
  const licht=((t-200)%150)/60;
  for(const[x,y,u]of s){ if(u>kopf||!vorn(u))continue; for(let k=-2;k<=3;k++)setz(x+k,y,' '); }
  for(const[x,y,u]of s){ if(u>kopf)continue;
    for(let k=0;k<=1;k++){const X=Math.round(x+k),Y=Math.round(y);
      if(!vorn(u)&&W[Y]&&W[Y][X])continue;
      setz(X,Y,'S',t>200&&Math.abs(u-licht)<.05?WS_FARBEN.s2:WS_FARBEN.s);}}
  // Schrift, Zeichen für Zeichen. Der C64 hatte ab Werk kein ß.
  const zeile=(txt,y,ab,f)=>{const n=Math.floor((t-ab)/3);[...txt].forEach((z,i)=>{if(i<n)setz(Math.floor((B-txt.length)/2)+i,y,z,f);});
    if(n>=0&&n<=txt.length)setz(Math.floor((B-txt.length)/2)+n,y,'█',f);};
  zeile('W I S S M A N N   S O F T',21,190,WS_FARBEN.t);
  zeile('PRÄSENTIERT',23,275,WS_FARBEN.d);
  return g;
}
Szenen.logo = {
  DAUER: 350,
  start(danach) { this.danach = danach || 'crack'; Ton.stille(); },
  schritt() {
    if (T > 10 && (Object.keys(E.neu).length || E.tipp.length)) { Ton.fxAb('wahl'); return los(this.danach); }
    if (T === 180) Ton.fxAb('stern'); if ((T > 190 && T < 265 || T > 275 && T < 309) && T % 6 === 0) Ton.fxAb('zahl');
    if (T >= this.DAUER) los(this.danach);
  },
  male() { gerahmt = true; rahmen = WSRAHMEN; bildInnen(); rect(0, 0, IW, IH, WSBLAU); wsLogo(T).forEach((r, y) => r.forEach((z, x) => { if (z) text(z[0], x * 8, y * 8, z[1]); })); rahmenMalen(); bildVoll(); },
};

// ── 2. Cracktro: ein Kristall dreht sich, darunter läuft die Schrift ──
const LAUFTEXT = '                    ASTRA UND OLIVER PRÄSENTIEREN:   M A U L H E L D   ...   EIN GRAB- UND DENKSPIEL MIT 24 HÖHLEN, SECHZEHN SORTEN FELDERN UND EINEM MAULWURF, DEM SCHON AUF EINEM MAULWURFSHÜGEL SCHWINDLIG WIRD   ...   KEIN STEIN FÄLLT HIER ZUFÄLLIG. JEDER WACKELT ERST, DAS GEHÖRT SICH SO   ...   JEDE HÖHLE HAT MINDESTENS ZWEI LÖSUNGEN. FINDEST DU EINE DRITTE, BEHALT SIE FÜR DICH ODER BAU IN DER WERKSTATT EINE HÖHLE DRUMHERUM   ...   GRÜSSE GEHEN AN: ALLE, DIE IHRE LEVEL FRÜHER AUF KARIERTES PAPIER GEZEICHNET HABEN   ...   DIE ELSTER IM KRAN   ...   DEN AFFEN IM QUELLTEXT   ...   DIE ELF MEISTER   ...   JOHN CONWAY, DER GEZEIGT HAT, DASS DREI NACHBARN REICHEN   ...   UND AN DEN OLM. LEISE, ER HÖRT MIT   ...   UND JETZT: HELM AUF, LICHT AN, AUGEN ZU   ...   ';
Szenen.crack = {
  start() { Ton.musik('crack'); this.st = Array.from({ length: 90 }, (_, i) => [fest(i) * W, fest(i + 100) * 210, 0.3 + (i % 4) * 0.5, i % 4]); },
  schritt() { if (T > 10 && (E.weiter() || E.n('esc') || E.tipp.some((k) => k.length > 1))) { Ton.fxAb('wahl'); los('titel'); } },
  male() {
    leer(); for (const [x, y, v, f] of this.st) px((x + T * v) % W, y, [G2, G3, G4, WEISS][f]);
    const B = [[R0, R1, R2, Y3, R2, R1, R0], [W0, W1, W2, W4, W2, W1, W0], [GR0, GR1, GR2, GR3, GR2, GR1, GR0], [Y0, Y1, Y2, WEISS, Y2, Y1, Y0]];
    const balken = B.map((F, b) => [Math.sin(T * 0.026 + b * 0.8), F]); const zeige = (v) => { for (const [q, F] of balken) if ((Math.cos(T * 0.026 + B.indexOf(F) * 0.8) > 0) === v) F.forEach((c, i) => rect(0, 118 + q * 68 + i * 2, W, 2, c)); };
    zeige(false); this.kristall(240, 122, 62); zeige(true);
    ox = oy = 0; logo('MAULHELD', 106, 12, (j) => [Y3, Y3, Y2, Y2, Y1, Y1, Y0, Y0][clamp(j >> 2, 0, 7)], { schraeg: 0, tiefFarbe: R0 }); mittig('ASTRA & OLIVER · 2026', 54, G5); if (blink()) mittig(TOUCH ? 'ANTIPPEN = WEITER' : 'LEERTASTE = WEITER', 222, GR3);
    const p = T * 2; for (let i = 0; i < 32; i++) { const k = (p / 16 + i) | 0, x = i * 16 - (p % 16), z = LAUFTEXT[k % LAUFTEXT.length], y = 262 + Math.sin(T * 0.06 + i * 0.32) * 11; text(z, x + 2, y + 2, H0, 2); text(z, x, y, [Y2, Y1, R2, Y1][(k >> 2) & 3], 2); }
    rect(0, 246, W, 1, G2); rect(0, 296, W, 1, G2);
  },
  kristall(cx, cy, r) {   // sechsseitiger Doppelkegel, Flächen nach Tiefe sortiert
    const a = T * 0.035, n = Math.sin(T * 0.019) * 0.5, P = [], proj = (x, y, z) => { const Y = y * Math.cos(n) - z * Math.sin(n), Z = y * Math.sin(n) + z * Math.cos(n), k = 1 / (1 + Z * 0.16); return [cx + x * r * k, cy + Y * r * k, Z]; };
    const ring = (h, q) => Array.from({ length: 6 }, (_, i) => [Math.cos(a + i * Math.PI / 3) * q, h, Math.sin(a + i * Math.PI / 3) * q]), o = ring(-0.62, 0.52), m = ring(-0.16, 0.86), u = [0, 1.12, 0], C = FARBEN[(T >> 8) & 3].kristall;
    for (let i = 0; i < 6; i++) { const j = (i + 1) % 6; P.push([o[i], o[j], m[j], m[i]], [m[i], m[j], u]); } P.push(o);
    for (const f of P.map((p) => ({ p: p.map((q) => proj(...q)), z: p.reduce((s, q) => s + proj(...q)[2], 0) / p.length, l: p.reduce((s, q) => s - q[0] * 0.7 - q[1] * 0.9 - q[2] * 0.5, 0) / p.length })).sort((x, y) => y.z - x.z)) { poly(f.p, C[clamp(Math.floor(1.7 + f.l * 1.7), 0, 3)]); for (let i = 0; i < f.p.length; i++) line(...f.p[i].slice(0, 2), ...f.p[(i + 1) % f.p.length].slice(0, 2), f.z < 0 ? C[3] : C[1]); }
  },
};

// ── 3. Titelbild ──
const HI0 = [['Edda', 24000], ['Olm', 18000], ['Kuno', 13000], ['Assel', 9000], ['Rosa', 6000], ['Bodo', 40]].map(([n, p]) => ({ n, p, h: 0, g: 1 }));
let bestenliste = (() => { const l = Speicher.lies('best', null); return Array.isArray(l) && l.length && l.every((e) => e && typeof e.n === 'string' && Number.isFinite(e.p)) ? l.slice(0, 10) : HI0; })();
// Fortschritt je Höhle: m = Abzeichen (1 geschafft, 2 alle Kristalle, 4 flink, 8 Kunststück), p = beste Punkte
let fortschritt = (() => { const l = Speicher.lies('hoehlen', []); return Array.from({ length: HOEHLEN.length }, (_, i) => { const e = Array.isArray(l) && l[i]; return { m: e ? e.m & 15 : 0, p: e && Number.isFinite(e.p) ? e.p : 0 }; }); })();
const geloest = () => fortschritt.filter((e) => e.m & 1).length, abzeichen = () => fortschritt.reduce((s, e) => s + (e.m >> 1 & 1) + (e.m >> 2 & 1) + (e.m >> 3 & 1), 0);
const offenBis = () => Math.min(HOEHLEN.length - 1, geloest() + 2);   // immer drei Höhlen zur Wahl: Wer festhängt, geht einfach weiter
let reise = (() => { const r = Speicher.lies('reise', null); return r && Number.isInteger(r.nr) && r.nr > 0 && r.nr < HOEHLEN.length && r.helme > 0 && Number.isFinite(r.punkte) ? { nr: r.nr, helme: clamp(r.helme | 0, 1, 9), punkte: r.punkte, grad: clamp(r.grad | 0, 0, 2) } : null; })();
const merkReise = () => Speicher.schreib('reise', reise);
const meld = (s, t = 200) => { Szenen.titel.msg = [s, t]; };
Szenen.titel = {
  start() { this.w ??= 0; this.w = 0; this.buch = ''; this.msg = null; Ton.musik('titel'); this.wiese = null; },
  menue() {
    const L = []; if (reise) L.push([`WEITER BEI HÖHLE ${reise.nr + 1}`, () => { S.grad = reise.grad; S.ruhig = false; los('spiel', { nr: reise.nr, art: 'reise' }); }]);
    L.push(['NEUE REISE', () => los('grad')], ['HÖHLE WÄHLEN', () => los('auswahl')], ['WERKSTATT', () => los('werkstatt')], ['ANLEITUNG', () => los('hilfe')], ['BESTENLISTE', () => los('best')], ['EINSTELLUNGEN', () => los('einst')], ['VORSPANN', () => los('logo')]); return L;
  },
  schritt() {
    if (this.msg && --this.msg[1] <= 0) this.msg = null; const m = tonTasten(); if (m) meld(m, 90);
    for (const k of E.tipp) if (k.length === 1 && k !== ' ') { this.buch = (this.buch + k.toUpperCase()).slice(-8); if (this.buch.endsWith('WS') && !this.buch.endsWith('SWS')) return los('logo'); if (this.buch.endsWith('CONWAY')) { this.saeen(); Ton.fxAb('stern'); } }
    if (this.wiese && T % 10 === 0) this.leben(); if (T > 1600 && !this.msg) return los('demo');
    if (menueSchritt(this, this.menue(), 40, 176, 200, 16)) T = Math.min(T, 1);
  },
  // Kleines Geheimnis: Wer CONWAY tippt, sät Pilze in den Himmel. Sie halten sich an seine Regeln.
  saeen() { this.wiese = new Uint8Array(48 * 16); for (const [x, y] of [[4, 6], [5, 6], [4, 7], [5, 7], [14, 6], [14, 7], [14, 8], [15, 5], [15, 9], [16, 4], [16, 10], [17, 4], [17, 10], [18, 7], [19, 5], [19, 9], [20, 6], [20, 7], [20, 8], [21, 7], [24, 4], [24, 5], [24, 6], [25, 4], [25, 5], [25, 6], [26, 3], [26, 7], [28, 2], [28, 3], [28, 7], [28, 8], [38, 4], [38, 5], [39, 4], [39, 5]]) this.wiese[y * 48 + x] = 1; },
  leben() { const a = this.wiese, b = new Uint8Array(a.length); for (let y = 0; y < 16; y++) for (let x = 0; x < 48; x++) { let n = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if ((i || j) && x + i >= 0 && x + i < 48 && y + j >= 0 && y + j < 16) n += a[(y + j) * 48 + x + i]; b[y * 48 + x] = n === 3 || (n === 2 && a[y * 48 + x]) ? 1 : 0; } this.wiese = b; },
  male() {
    leer(); this.kulisse(); if (this.wiese) for (let i = 0; i < this.wiese.length; i++) if (this.wiese[i]) { disc((i % 48) * 10 + 5, ((i / 48) | 0) * 9 + 6, 3.6, T1); disc((i % 48) * 10 + 4, ((i / 48) | 0) * 9 + 5, 1.6, T3); }
    logo('MAULHELD', 24, 16, (j) => [Y3, Y3, Y2, Y2, Y1, Y1, Y0, Y0][clamp(j >> 2, 0, 7)], { schraeg: 0, tiefFarbe: R0, abstand: 34 }); schatten('GROSSE KLAPPE, WEICHE KNIE.', 40, 58, WEISS);
    menueMalen(this, this.menue(), 40, 176, 16, H4);
    const n = geloest(); if (n) schatten(`${n} VON 24 HÖHLEN · ${abzeichen()} VON 72 ABZEICHEN`, 8, H - 10, H4); if (this.msg) { const s = this.msg[0]; rect(0, 150, W, 14, SCHWARZ); mittig(s, 153, Y2); } text('V' + VERSION, W - 36, H - 10, FARBEN[0].erde[0]);
  },
  kulisse() {
    verlauf(0, 0, W, 150, HIMMEL); for (let i = 0; i < 40; i++) { const x = fest(i) * W, y = fest(i + 50) * 60; if ((T + i * 17) % 130 > 8) px(x, y, i % 3 ? HIMMEL[4] : WEISS); } disc(400, 40, 15, HIMMEL[5]); disc(400, 40, 13, WEISS);
    poly([[0, 150], [0, 120], [60, 104], [130, 122], [210, 98], [300, 124], [380, 102], [W, 126], [W, 150]], HIMMEL[1]); poly([[0, 150], [0, 134], [90, 124], [190, 138], [290, 126], [400, 140], [W, 130], [W, 150]], HIMMEL[0]);
    const F = FARBEN[0]; for (let y = 0; y < 9; y++) for (let x = 0; x < 24; x++) { const h = hasch(x, y, 21); stempel(erdKachel(0, h < 0.6 ? 0 : h < 0.8 ? 1 : h < 0.93 ? 2 : 3, 0), x * K, 150 + y * K); }
    for (let x = 0; x < W; x++) { const h = 3 + hasch(x >> 1, 0, 8) * 4; rect(x, 150 - h * 0.4, 1, h + 2, GR1); px(x, 150 - h * 0.4, GR3); if (hasch(x, 1, 8) > 0.85) rect(x, 143, 1, 7, GR2); }
    // Gänge und ein paar Schätze im Boden
    limb(330, 176, 330, 236, 15, 15, F.gang[1]); limb(330, 236, 440, 252, 15, 13, F.gang[1]); limb(300, 290, 440, 252, 11, 13, F.gang[1]); stempel(kristallKachel(0, (T % 150) < 12 ? 1 + ((T % 150) >> 2) : 0), 412, 242); stempel(kristallKachel(0, ((T + 70) % 150) < 12 ? 2 : 0), 300, 280); stempel(steinKachel(3), 428, 206); stempel(steinKachel(7), 262, 220); stempel(kristallKachel(0), 446, 292);
    if (!((T >> 7) & 1)) stempel(asselKachel(2, T >> 2), 318 + (T % 128) * 0.7, 230 + (T % 128) * 0.1);
    // Der Held auf dem Gipfel: ein Maulwurfshügel, einen halben Meter hoch
    poly([[262, 152], [282, 134], [306, 124], [330, 118], [356, 124], [380, 136], [398, 152]], F.erde[0]); poly([[266, 152], [286, 136], [308, 126], [330, 120], [354, 126], [376, 138], [392, 152]], F.erde[2]); for (let i = 0; i < 60; i++) { const a = fest(i) * 100 - 50, y = 150 - fest(i + 9) * (28 - Math.abs(a) * 0.5); rect(330 + a, y, 3, 2, F.erde[i & 1 ? 3 : 1]); }
    const p = T % 420; bodo(292, 44, { s: 4, art: p < 260 ? 'knie' : p < 330 ? 'zu' : 'steht', t: T * 0.28, blinzel: T % 90 < 5, schau: 0 });
  },
};

// ── Vor der Reise: Tempo wählen ──
Szenen.grad = {
  start() { this.w = S.grad; },
  schritt() { if (E.n('esc')) return los('titel'); menueSchritt(this, GRADE.map((q, i) => [q.name, () => { S.grad = i; S.ruhig = false; merkEinstellung(); reise = { nr: 0, helme: q.helme, punkte: 0, grad: i }; los('vorgeschichte'); }]), 60, 120, 360, 40); },
  male() { grund(0); mittig('WIE MUTIG BIST DU HEUTE?', 40, Y2, 2); mittig('DIE HÖHLEN SIND IMMER DIESELBEN, NUR DAS TEMPO ÄNDERT SICH.', 72, G5); GRADE.forEach((q, i) => { const y = 120 + i * 40, a = i === this.w; if (a) { rect(52, y - 9, 376, 32, G1); box(52, y - 9, 376, 32, Y1); } schatten(q.name, 100, y - 2, a ? Y2 : G5); text(q.text, 100, y + 10, a ? WEISS : G4); bodo(64, y - 4, { art: ['sitzt', 'steht', 'jubel'][i], t: a ? T * 0.2 : 0 }); }); fuss('ZURÜCK'); },
};
const grund = (g) => { leer(); for (let y = 0; y < 16; y++) for (let x = 0; x < 24; x++) stempel(gangKachel(g, hasch(x, y, 5) < 0.2 ? 1 : 0), x * K, y * K); for (let x = 0; x < 24; x++) { stempel(felsKachel(g, x & 3, 8), x * K, -8); stempel(felsKachel(g, (x + 1) & 3, 4), x * K, H - 8); } };
const fuss = (s) => { schatten(TOUCH ? 'ZURÜCK' : 'ESC = ' + s, 8, H - 20, G5); };
const zurueckGetippt = () => E.n('esc') || drin([0, H - 28, 110, 28], E.zeiger);

// ── Warum er überhaupt losmuss ──
Szenen.vorgeschichte = {
  TEXT: ['GESTERN ABEND, IM WURZELKELLER, HAT BODO ERZÄHLT:', '24 HÖHLEN, ALLE BEZWUNGEN. GANZ ALLEIN. OHNE LAMPE.', 'ALLE HABEN GESTAUNT.', '', 'HEUTE FRÜH STAND EDDA VOR DER TÜR UND SAGTE:', '"SCHÖN. DANN BRING UNS DOCH EIN PAAR KRISTALLE MIT."'],
  start() { Ton.musik('abspann'); }, schritt() { if (T > 12 && (E.weiter() || E.n('esc')) || T > 1100) { Ton.fxAb('wahl'); los('spiel', { nr: 0, art: 'reise' }); } },
  male() { grund(0); const n = T * 0.55; let k = 0; this.TEXT.forEach((z, i) => { text(z.slice(0, Math.max(0, n - k)), 40, 46 + i * 15, i > 3 ? Y3 : WEISS); k += z.length + 14; }); const fertig = n > k; rect(0, 268, W, 4, FARBEN[0].erde[4]); for (let x = 0; x < 24; x++) { stempel(erdKachel(0, x & 1, 4), x * K, 268); stempel(erdKachel(0, 0, 0), x * K, 288); stempel(erdKachel(0, 0, 0), x * K, 308); } bodo(120, 190, { s: 4, art: n > 260 ? 'knie' : n > 180 ? 'steht' : 'jubel', t: T * 0.2, blinzel: T % 80 < 5 }); edda(290, 190, n > 180); if (fertig && blink()) schatten(TOUCH ? 'ANTIPPEN' : 'LEERTASTE', 392, 250, Y2); },
};
// Edda: dieselbe Familie, Kopftuch statt Helm, weiß Bescheid
function edda(x, y, da) { if (!da) return; const s = 4, D = (u, v, a, b, c) => ellipse(x + u * s, y + v * s, a * s, b * s, c), f = () => { D(7, 18.6, 2.2, 1.2, P0); D(13, 18.6, 2.2, 1.2, P0); D(10, 13.4, 6, 5.6, F1); D(10, 9, 5.8, 5.4, F1); D(10, 15, 3.8, 3.4, F3); D(10, 6.4, 6.4, 4.6, GR1); D(10, 9.6, 4.8, 3.4, F1); poly([[x + 13 * s, y + 12 * s], [x + 18 * s, y + 13 * s], [x + 14 * s, y + 15 * s]], GR1); for (const u of [7.6, 12.4]) { D(u, 8.8, 1.5, 1.5, WEISS); D(u - 0.6, 8.9, 0.8, 0.8, SCHWARZ); D(u, 7.6, 1.8, 0.6, F1); } D(10, 11, 2.1, 1.9, P1); D(9.5, 10.4, 0.8, 0.7, P2); D(4.4, 14, 2.3, 2.3, P1); D(15.6, 14, 2.3, 2.3, P1); D(10, 13.4, 1.5, 0.35, F0); }; umriss(f); for (const [i, j] of [[6, 5], [10, 3.6], [14, 5.4], [8, 4], [12.4, 4]]) D(i, j, 0.5, 0.5, GR3); }

// ── Höhle wählen ──
Szenen.auswahl = {
  start(n) { this.n = n ?? Math.min(offenBis(), fortschritt.findIndex((e) => !(e.m & 1)) < 0 ? 0 : fortschritt.findIndex((e) => !(e.m & 1))); Ton.musik('titel'); },
  ort: (i) => [12 + (i % 6) * 76, 30 + ((i / 6) | 0) * 59],
  schritt() {
    if (zurueckGetippt()) return los('titel'); const m = tonTasten(); if (m) this.msg = m;
    const v = this.n; if (E.n('l')) this.n = (v + 23) % 24; if (E.n('r')) this.n = (v + 1) % 24; if (E.n('u')) this.n = (v + 18) % 24; if (E.n('d')) this.n = (v + 6) % 24; if (this.n !== v) Ton.fxAb('zahl');
    let tun = T > 8 && (E.n('F') || E.n('start')); if (E.zeiger) for (let i = 0; i < 24; i++) { const [x, y] = this.ort(i); if (drin([x - 2, y - 2, 76, 58], E.zeiger)) { if (this.n === i) tun = true; this.n = i; Ton.fxAb('zahl'); } } if (E.zeiger && drin([360, 280, 120, 40], E.zeiger)) tun = true;
    if (tun) { if (this.n > offenBis()) Ton.fxAb('zu'); else { Ton.fxAb('wahl'); los('spiel', { nr: this.n, art: 'einzel' }); } }
  },
  male() {
    grund((this.n / 6) | 0); mittig('HÖHLE WÄHLEN', 14, Y2); const zu = offenBis();
    for (let i = 0; i < 24; i++) { const h = HOEHLEN[i], [x, y] = this.ort(i), n = h.b > 24 ? 2 : 3, a = i === this.n, w = h.b * n, hh = h.h * n; rect(x - 1, y - 1, 74, 47, a ? (blink(3) ? Y3 : Y1) : SCHWARZ); if (a) rect(x - 2, y - 2, 76, 49, blink(3) ? Y3 : Y1); rect(x, y, 72, 45, SCHWARZ); miniKarte(h, x + ((72 - w) >> 1), y + ((45 - hh) >> 1), n, i > zu); if (i > zu) { rect(x + 31, y + 18, 10, 9, Y0); box(x + 33, y + 12, 6, 8, Y0); } else for (let k = 0; k < 4; k++) { const e = fortschritt[i].m >> k & 1; if (e || k) this.zeichen(x + 40 + k * 8, y + 38, k, e); } }
    const h = HOEHLEN[this.n], e = fortschritt[this.n]; tafel(8, 266, 464, 48); text(`${this.n + 1}. ${h.name}`, 18, 274, WEISS); text(this.n > zu ? 'Noch verschlossen. Schaff erst eine andere.' : GEGENDEN[h.gegend].text, 18, 286, G5); if (this.n <= zu) text(`Kunststück: ${KUNST[h.kunst.was](h.kunst)}`, 18, 298, e.m & 8 ? Y2 : G4); if (e.p) text(String(e.p), 460 - String(e.p).length * 8, 274, Y2);
  },
  zeichen(x, y, k, an) { const c = an ? [GR2, FARBEN[0].kristall[2], Y2, R2][k] : G2; rect(x - 1, y - 1, 7, 7, SCHWARZ); if (k === 0) { px(x, y + 2, c); px(x + 1, y + 3, c); px(x + 2, y + 4, c); px(x + 3, y + 3, c); px(x + 4, y + 2, c); px(x + 5, y + 1, c); } else if (k === 1) { rect(x + 1, y, 3, 5, c); rect(x, y + 1, 5, 3, c); } else if (k === 2) { line(x + 3, y, x + 1, y + 2, c); line(x + 1, y + 2, x + 3, y + 2, c); line(x + 3, y + 2, x + 1, y + 4, c); } else { rect(x + 2, y, 1, 5, c); rect(x, y + 2, 5, 1, c); px(x + 1, y + 1, c); px(x + 3, y + 1, c); px(x + 1, y + 3, c); px(x + 3, y + 3, c); } },
};

// ── Einstellungen ──
Szenen.einst = {
  start(zurueck = 'titel') { this.w = 0; this.z = zurueck; },
  liste() { const j = (b) => (b ? 'AN' : 'AUS'), ein = (f) => { f(); merkEinstellung(); }, L = [
    ['TEMPO: ' + GRADE[S.grad].name, (s = 1) => ein(() => { S.grad = (S.grad + 3 + (s || 1)) % 3; })], ['RUHIGER MODUS: ' + j(S.ruhig), () => ein(() => { S.ruhig = !S.ruhig; })],
    ['TON: ' + j(Ton.an), () => Ton.schalte('an')], ['LEISER MODUS: ' + j(Ton.psst), () => Ton.schalte('psst')], ['BILDZEILEN: ' + j(S.crt), () => ein(() => { S.crt = !S.crt; })], ['VOLLBILD', () => vollbild()]]; return L.map(([a, f]) => [a, () => f(1), f]); },
  schritt() { if (zurueckGetippt()) return los(this.z); menueSchritt(this, this.liste(), 100, 80, 300, 22); },
  male() { grund(1); mittig('EINSTELLUNGEN', 36, Y2, 2); menueMalen(this, this.liste(), 100, 80, 22); const t = [GRADE[S.grad].text + '.', 'Ohne Lampenuhr, mit Rückgängig. Gilt für Höhle wählen und Werkstatt.', '', 'Für alle, bei denen nebenan jemand schläft.', 'Feine dunkle Linien wie bei einem alten Bildschirm.', ''][this.w]; umbruch(t, 52).forEach((z, i) => mittig(z, 228 + i * 12, G5)); fuss('ZURÜCK'); },
};

// ── Anleitung: vier Seiten mit den echten Kacheln ──
Szenen.hilfe = {
  start() { this.s = 0; }, SEITEN: 4,
  schritt() { if (zurueckGetippt()) return los('titel'); if (E.n('r') || E.n('d') || (T > 8 && E.weiter())) { Ton.fxAb('zahl'); if (++this.s >= this.SEITEN) { if (E.n('r') || E.n('d')) this.s = 0; else return los('titel'); } } if (E.n('l') || E.n('u')) { this.s = (this.s + 3) % 4; Ton.fxAb('zahl'); } },
  male() {
    const g = this.s; grund(g); const zeile = (y, k, t, c = WEISS) => { if (typeof k === 'function') k(30, y); else if (k) stempel(k, 30, y); umbruch(t, 49).forEach((z, i) => text(z, 62, y + 2 + i * 10, i ? G5 : c)); }; mittig(['GRABEN UND SAMMELN', 'HOLZ, WASSER, PILZE', 'WER HIER SONST NOCH WOHNT', 'TASTEN'][g], 18, Y2, 2); const t = T >> 2;
    if (g === 0) {
      zeile(46, (x, y) => bodo(x, y, { art: 'grab', t: T * 0.15 }), 'Bodo gräbt sich durch Erde. Fallen kann er nicht, nur Angst davor haben.'); zeile(76, kristallKachel(0, T % 90 < 12 ? 1 : 0), 'Sammle genug Kristalle, dann öffnet sich der Ausgang. Fallende fängt Bodo auf.'); zeile(106, (x, y) => stempel(steinKachel(3), x + (blink(4) ? Math.round(Math.sin(T * 1.6)) : 0), y), 'Verliert ein Stein seinen Halt, wackelt er einen Takt. Dann fällt er. Auf Rundem rollt er weg, links vor rechts.'); zeile(146, (x, y) => { bodo(x, y, { art: 'traegt' }); }, 'Ein ruhender Stein über Bodo liegt auf dem Helm. Erst wenn Bodo weggeht, kommt er ins Wackeln.'); zeile(186, (x, y) => bodo(x, y, { art: 'schieb', t: T * 0.1 }), 'Zur Seite schieben: erst stemmen, dann rückt der Stein. Ein Stein, zwei Takte.'); zeile(216, ausgangKachel(0, 1, blink(3)), 'Drei Abzeichen je Höhle: alle Kristalle, flink sein, Kunststück.'); zeile(246, (x, y) => bodo(x, y, { art: 'zu', t: T * 0.2 }), 'Und wenn oben etwas wackelt: Augen zu. Hilft nicht, beruhigt aber.');
    } else if (g === 1) {
      zeile(48, balkenKachel(0), 'Stützbalken aufheben: einfach hingehen. Setzen: Balkentaste, dann weitergehen. Er bleibt, wo Bodo stand.'); zeile(88, balkenKachel(7), 'Ohne Last hält er ewig. Mit Last vierzehn Takte, dann bricht er. Ein geknackter Balken ist nichts mehr wert.'); zeile(128, fassKachel(2), 'Fässer fallen und rollen wie Steine. Im Wasser steigen sie auf und nehmen mit, was auf ihnen liegt.'); zeile(168, pumpeKachel((T >> 4) & 1), 'Grundwasser steigt Zeile um Zeile. Gegen die Pumpe laufen senkt es um eine. Unter Wasser reicht die Luft für vierzehn Takte.'); zeile(218, pilzKachel(1, 3), 'Pilze: Drei Nachbarn um ein freies Feld, dort wächst einer. Zwei oder drei Nachbarn, er bleibt. Sonst vergeht er. Bodo kann sie essen.');
    } else if (g === 2) {
      zeile(52, asselKachel(2, t), 'Assel: läuft geradeaus, kehrt am Hindernis um. Trifft sie ein Stein, rollt sie sich dreißig Takte lang ein und ist selbst einer.'); zeile(100, schneckeKachel(2, T >> 4), 'Schnecke: tut nichts, frisst aber Pilze weg. Auf ihrem Haus hält jeder Stein.'); zeile(136, flederKachel(blink(6) ? 1 : 0, t), 'Fledermaus: hängt und schläft, bis jemand genau unter ihr steht. Dann stürzt sie herab und fliegt langsam zurück.'); zeile(184, olmKachel(2, T >> 3, 1), 'Olm: blind, hört alles. Er kriecht zum letzten Geräusch, also dorthin, wo zuletzt ein Stein aufschlug oder geschoben wurde.'); zeile(232, kristallKachel(3), 'Fällt ein Stein auf den Olm, lässt er einen Kristall zurück. Außer der Schnecke soll Bodo niemanden berühren.');
    } else {
      const Z = [['LAUFEN, GRABEN', 'PFEILE / WASD', 'STICK, STEUERKREUZ'], ['NUR GRABEN, STEHEN BLEIBEN', 'LEERTASTE + RICHTUNG', 'A + RICHTUNG'], ['BALKEN STEHEN LASSEN', 'E, DANN RICHTUNG', 'X, DANN RICHTUNG'], ['NEU ANFANGEN', 'R', 'LB'], ['ZURÜCKNEHMEN (RUHIG)', 'RÜCKTASTE ODER U', 'B'], ['PAUSE / AUFHÖREN', 'P / ESC', 'START / SELECT'], ['TON / LEISE', '7 / 8', ''], ['BILDZEILEN / VOLLBILD', '9 / 0', '']];
      text('TASTATUR', 236, 46, Y2); text('GAMEPAD', 236, 55, G4); Z.forEach(([a, b, c], i) => { const y = 68 + i * 22; text(a, 16, y, WEISS); text(b, 236, y, Y2); text(c, 236, y + 9, G4); }); text('Am Handy: Steuerkreuz links, Knöpfe rechts.', 16, 252, G5); text('Im ruhigen Modus gibt es keine Uhr, dafür Rückgängig.', 16, 264, G5);
    }
    fuss('ZURÜCK'); schatten(`${g + 1}/4  WEITER →`, W - 120, H - 20, G5);
  },
};

// ── Bestenliste ──
Szenen.best = {
  start(neu = -1) { this.neu = neu; }, schritt() { if (T > 8 && (E.weiter() || E.n('esc'))) los('titel'); },
  male() { grund(3); mittig('WER AM MEISTEN GEFUNDEN HAT', 30, Y2, 2); bestenliste.forEach((e, i) => { const y = 72 + i * 20, c = i === this.neu ? (blink(3) ? WEISS : Y2) : i < 3 ? Y3 : G5; text(`${String(i + 1).padStart(2)}.`, 90, y, c); text(e.n, 126, y, c); text(String(e.p).padStart(7, ' '), 250, y, c); text(e.h ? `HÖHLE ${e.h}` : '', 324, y, G4); text(e.h ? GRADE[e.g]?.name || '' : '', 396, y, G4); }); fuss('ZURÜCK'); },
};
