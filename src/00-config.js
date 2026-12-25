// ─── MAULHELD · Grundwerte ───────────────────────────────────────────────────
// Alle Dateien in src/ werden von tools/build.mjs in EINE Funktion gepackt und teilen sich einen Namensraum.
const VERSION = '1.0';
const W = 480, H = 320;            // Bildspeicher
const K = 20;                      // Kantenlänge eines Feldes
const KOPF = 20;                   // Höhe der Anzeigeleiste
const IW = 320, IH = 200;          // Innenbild für das Logo, 40 × 25 Zeichen
const BX = (W - IW) / 2, BY = (H - IH) / 2;
const HZ = 50;                     // Bildtakt. Ein Spieltakt dauert je nach Tempo 6 bis 10 Bildtakte.

// Farben. Vorn die allgemeinen, dann vier Reihen je Gegend, am Ende die sechs Originalfarben des WS-Logos.
const PAL = ['#000000', '#fff8e8', '#17131c', '#2b2430', '#494150', '#6f6673', '#9a919a', '#c9c1c1',   // 0 Schwarz, 1 Weiß, 2–7 Grau
  '#2a1a1c', '#4a2f2c', '#6e4a3e', '#936953', '#b88e6c',                                  // 8–12 Fell
  '#b5566a', '#e58a8f', '#ffc2b8',                                                                     // 13–15 Pfoten, Nase
  '#a35a14', '#e39a1c', '#ffd23e', '#fff2a0',                                                          // 16–19 Helm, Lampe
  '#8c2434', '#d0433f', '#ff7d5a',                                                                     // 20–22 Rot
  '#1d4a35', '#33804a', '#6cb952', '#b8e070',                                                          // 23–26 Grün
  '#0e2b45', '#17507a', '#2b86b0', '#6cc7dc', '#c6f1f2',                                               // 27–31 Wasser
  '#2a4f5c', '#3f9c95', '#83e0b8', '#dcffd8',                                                          // 32–35 Pilze
  '#3c2a1e', '#6a4627', '#96683a', '#c3935a', '#e2bd85'];                                              // 36–40 Holz
const SCHWARZ = 0, WEISS = 1, G0 = 2, G1 = 3, G2 = 4, G3 = 5, G4 = 6, G5 = 7, F0 = 8, F1 = 9, F2 = 10, F3 = 11, F4 = 12, P0 = 13, P1 = 14, P2 = 15,
  Y0 = 16, Y1 = 17, Y2 = 18, Y3 = 19, R0 = 20, R1 = 21, R2 = 22, GR0 = 23, GR1 = 24, GR2 = 25, GR3 = 26, W0 = 27, W1 = 28, W2 = 29, W3 = 30, W4 = 31,
  T0 = 32, T1 = 33, T2 = 34, T3 = 35, H0 = 36, H1 = 37, H2 = 38, H3 = 39, H4 = 40;
const ROT = R1, NACHT = G0;
const reihe = (...f) => f.map((c) => PAL.push(c) - 1);
// Je Gegend: Erde (dunkel nach hell), Fels, Hintergrund der Gänge, Kristall
const FARBEN = [
  { erde: reihe('#4a2c1e', '#6b4128', '#875634', '#a56f43', '#c79460'), fels: reihe('#2f3a34', '#4b5b4b', '#6d8064', '#9bad84'), gang: reihe('#1a1216', '#231820', '#2e2027'), kristall: reihe('#1c4d8a', '#3a86d8', '#7cc4ff', '#dff4ff') },
  { erde: reihe('#3f3226', '#5b4a35', '#776346', '#947d58', '#b8a075'), fels: reihe('#33343f', '#50525f', '#747683', '#a2a3a9'), gang: reihe('#14141b', '#1c1c26', '#262733'), kristall: reihe('#8a3a12', '#dd6f1c', '#ffb340', '#fff0b8') },
  { erde: reihe('#3a2440', '#543457', '#6f486c', '#8d6184', '#b185a0'), fels: reihe('#24374a', '#37536a', '#54778a', '#83a6ad'), gang: reihe('#120f1f', '#1a162b', '#241f39'), kristall: reihe('#7c1f62', '#cc3f94', '#ff8cc6', '#ffe2f2') },
  { erde: reihe('#1f3440', '#2e4a55', '#43636a', '#5f8083', '#88a6a0'), fels: reihe('#2b2742', '#433d61', '#635b84', '#9088ab'), gang: reihe('#0b1220', '#101a2c', '#18263b'), kristall: reihe('#1c6a3c', '#37b45c', '#8df07e', '#efffd0') },
];
const [WSBLAU, WSRAHMEN, WSW, WSS, WSHELL, WSGRAU] = reihe('#352879', '#6c5eb5', '#70a4b2', '#b8c76f', '#ffffff', '#959595');
const HIMMEL = reihe('#3b2a5c', '#6b3f78', '#b05a7c', '#e88a6c', '#ffc27a', '#ffe9b0');

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const rnd = (n = 1) => Math.random() * n;            // nur für Schmuck, nie für die Spiellogik
const fest = (i) => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };   // immer derselbe „Zufall“, nur für Bilder

// Drei Grade. Die Regeln und die Höhlen sind überall gleich, darum gilt jede bewiesene Lösung für alle.
const GRADE = [
  { name: 'Gemütlich', takt: 10, zeit: 1.7, helme: 5, mal: 1, text: 'Langsam, viel Lampenöl, fünf Helme' },
  { name: 'Normal', takt: 8, zeit: 1.25, helme: 4, mal: 2, text: 'Zügig, genug Lampenöl, vier Helme' },
  { name: 'Flink', takt: 6, zeit: 1, helme: 3, mal: 3, text: 'Schnell, knappes Lampenöl, drei Helme' },
];
const S = { grad: 1, ruhig: false, crt: true };        // Einstellungen, gelten überall

// localStorage darf fehlen (Privatmodus, file://), das Spiel läuft trotzdem
const Speicher = {
  lies(k, d) { try { const v = localStorage.getItem('maulheld.' + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  schreib(k, v) { try { localStorage.setItem('maulheld.' + k, JSON.stringify(v)); return true; } catch { return false; } },
};
{ const e = Speicher.lies('einstellung', {}); if (e && typeof e === 'object') { S.grad = clamp(e.grad | 0, 0, 2); if (!('grad' in e)) S.grad = 1; S.ruhig = !!e.ruhig; S.crt = e.crt !== false; } }
const merkEinstellung = () => Speicher.schreib('einstellung', { grad: S.grad, ruhig: S.ruhig, crt: S.crt });
