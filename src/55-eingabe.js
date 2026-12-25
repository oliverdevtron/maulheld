// ─── Eingabe ─────────────────────────────────────────────────────────────────
// Tastatur, Gamepad und Touch landen in denselben Namen:
// l r u d, F (graben), z (Balken), zurueck, neu, start, esc, pause.
const E = {
  halten: {}, neu: {}, touch: {}, pad: {}, tipp: [], folge: [], zeiger: null, mobil: false,
  BELEGUNG: { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', Space: 'F', KeyE: 'z', KeyB: 'z', Backspace: 'zurueck', KeyU: 'zurueck', KeyR: 'neu', Enter: 'start', NumpadEnter: 'start', Escape: 'esc', KeyP: 'pause' },
  init() {
    addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName || '')) return;
      const a = this.BELEGUNG[e.code];
      if (a || e.key === "'" || e.key === '/') e.preventDefault();
      if (!e.repeat && a) this.druck(a);
      if (!e.repeat && (e.key.length === 1 || e.key === 'Enter' || e.key === 'Backspace')) this.tipp.push(e.key);
      Ton.init();
    });
    addEventListener('keyup', (e) => { const a = this.BELEGUNG[e.code]; if (a) this.halten[a] = 0; });
    const weg = () => { this.halten = {}; this.touch = {}; if (szene && szene.fokusWeg) szene.fokusWeg(); };
    addEventListener('blur', weg);
    document.addEventListener('visibilitychange', () => { if (document.hidden) weg(); });
  },
  druck(a) { this.halten[a] = 1; this.neu[a] = 1; this.merke(a); },
  merke(a) { if ('lrud'.includes(a)) { this.folge = this.folge.filter((k) => k !== a); this.folge.push(a); } },
  lies() {   // einmal pro 1/50 s
    const gp = navigator.getGamepads ? [...navigator.getGamepads()].find(Boolean) : null;
    if (!gp) { this.pad = {}; return; }
    const b = (i) => !!(gp.buttons[i] && gp.buttons[i].pressed), [x = 0, y = 0] = gp.axes, ax = Math.abs(x), ay = Math.abs(y);
    const n = { l: (x < -0.45 && ax >= ay) || b(14), r: (x > 0.45 && ax >= ay) || b(15), u: (y < -0.45 && ay > ax) || b(12), d: (y > 0.45 && ay > ax) || b(13), F: b(0), z: b(2) || b(3), zurueck: b(1), start: b(9), pause: b(9), esc: b(8), neu: b(4), wz: b(5) };
    for (const k in n) if (n[k] && !this.pad[k]) { this.neu[k] = 1; this.merke(k); }
    this.pad = n;
  },
  h(k) { return !!(this.halten[k] || this.touch[k] || this.pad[k]); },   // gehalten
  n(k) { return !!this.neu[k]; },                                         // gerade gedrückt
  weiter() { return this.n('start') || this.n('F') || this.n('klick'); },
  // Richtung für den nächsten Takt: die zuletzt gedrückte Taste gewinnt. 0 nichts, 1–4 wie im Spielkern
  richtung() { for (let i = this.folge.length - 1; i >= 0; i--) if (this.h(this.folge[i])) return 'lrud'.indexOf(this.folge[i]) + 1; return 0; },
  ende() { this.neu = {}; this.tipp.length = 0; this.zeiger = null; },
};
