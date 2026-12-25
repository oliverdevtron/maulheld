// ─── Klang ───────────────────────────────────────────────────────────────────
// Alles entsteht live per Web Audio, ohne eine einzige Tondatei. Kleiner Klangchip:
// Pulswelle mit wandernder Breite, Dreieck, Sägezahn, Rauschen, Filter und Arpeggios im 50-Hz-Takt.
const NOTEN = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
function hz(n) {   // 'A4', 'D#5', 'Bb3'
  let i = 1, s = NOTEN[n[0]];
  if (n[i] === '#') { s++; i++; } else if (n[i] === 'b') { s--; i++; }
  return 440 * 2 ** ((s + 12 * (parseInt(n.slice(i), 10) + 1) - 69) / 12);
}

const Ton = {
  ctx: null, an: Speicher.lies('ton', true), psst: Speicher.lies('psst', false), song: null, waves: {},
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const c = (this.ctx = new AC());
    this.master = c.createGain(); this.pegel();
    const komp = c.createDynamicsCompressor(); komp.threshold.value = -14; komp.ratio.value = 5;
    this.master.connect(komp); komp.connect(c.destination);
    this.fx = c.createGain(); this.fx.gain.value = 0.55; this.fx.connect(this.master);
    const n = c.createBuffer(1, c.sampleRate, c.sampleRate), d = n.getChannelData(0);
    let v = 0; for (let i = 0; i < d.length; i++) { if (i % 3 === 0) v = Math.random() * 2 - 1; d[i] = v; }   // gehaltene Zufallswerte rauschen körniger
    this.rausch = n;
    // Echo: jede Gegend hallt anders (Feld echo im Stück)
    const e = c.createDelay(1), r = c.createGain(), f = c.createBiquadFilter(); e.delayTime.value = 0.33; r.gain.value = 0.42; f.type = 'highpass'; f.frequency.value = 500;
    this.hall = c.createGain(); this.hall.connect(e); e.connect(f); f.connect(r); r.connect(e); f.connect(this.master);
    if (this.wunsch) { const w = this.wunsch; this.wunsch = null; this.musik(w); }
  },
  pegel() { if (this.master) this.master.gain.value = !this.an ? 0 : this.psst ? 0.12 : 0.6; },
  schalte(was) { this[was] = !this[was]; Speicher.schreib(was === 'an' ? 'ton' : was, this[was]); this.pegel(); },
  puls(d) {
    if (!this.waves[d]) {
      const N = 40, re = new Float32Array(N), im = new Float32Array(N);
      for (let n = 1; n < N; n++) { re[n] = (2 / (n * Math.PI)) * Math.sin(2 * Math.PI * n * d); im[n] = (2 / (n * Math.PI)) * (1 - Math.cos(2 * Math.PI * n * d)); }
      this.waves[d] = this.ctx.createPeriodicWave(re, im);
    }
    return this.waves[d];
  },
  // Ein Ton. f2: Zielfrequenz, w: 'p' (Puls, Breite d), 'sawtooth', 'triangle', 'square'
  t({ f, f2, w = 'p', d = 0.5, at = 0, dur = 0.1, v = 0.3, a = 0.003, aus = this.fx, arp, vib, cut }) {
    if (!this.ctx) return;
    const c = this.ctx, t0 = Math.max(c.currentTime, at || c.currentTime), o = c.createOscillator(), g = c.createGain();
    if (w === 'p') o.setPeriodicWave(this.puls(d)); else o.type = w;
    o.frequency.setValueAtTime(f, t0);
    if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t0 + dur);
    if (arp) for (let i = 0, t = t0; t < t0 + dur; i++, t += 0.02) o.frequency.setValueAtTime(f * 2 ** (arp[i % arp.length] / 12), t);
    if (vib && dur > 0.22) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 6; lg.gain.setValueAtTime(0, t0 + 0.15); lg.gain.linearRampToValueAtTime(f * vib, t0 + 0.35); l.connect(lg); lg.connect(o.frequency); l.start(t0); l.stop(t0 + dur + 0.05); }
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t0 + a); g.gain.setValueAtTime(v, t0 + Math.max(a, dur * 0.55)); g.gain.linearRampToValueAtTime(0, t0 + dur);
    if (cut) { const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.Q.value = 7; fl.frequency.setValueAtTime(cut[0], t0); fl.frequency.exponentialRampToValueAtTime(cut[1], t0 + dur); o.connect(fl); fl.connect(g); } else o.connect(g);
    g.connect(aus); o.start(t0); o.stop(t0 + dur + 0.03);
  },
  // Pulsweitenmodulation: Sägezahn minus verzögerter Sägezahn, die Verzögerung wandert
  pwm(f, at, dur, v, aus) {
    const c = this.ctx, o = c.createOscillator(), dl = c.createDelay(0.05), inv = c.createGain(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain(), vb = c.createOscillator(), vg = c.createGain();
    o.type = 'sawtooth'; o.frequency.value = f; dl.delayTime.value = 0.38 / f; l.frequency.value = 0.9; lg.gain.value = 0.22 / f; inv.gain.value = -1;
    vb.frequency.value = 5.6; vg.gain.setValueAtTime(0, at + 0.18); vg.gain.linearRampToValueAtTime(f * 0.009, at + 0.4); vb.connect(vg); vg.connect(o.frequency);
    l.connect(lg); lg.connect(dl.delayTime); o.connect(g); o.connect(dl); dl.connect(inv); inv.connect(g);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + 0.008); g.gain.linearRampToValueAtTime(v * 0.6, at + dur * 0.7); g.gain.linearRampToValueAtTime(0, at + dur);
    g.connect(aus); for (const q of [o, l, vb]) { q.start(at); q.stop(at + dur + 0.05); }
  },
  r({ f = 2000, f2, q = 1, typ = 'bandpass', at = 0, dur = 0.1, v = 0.3, aus = this.fx }) {
    if (!this.ctx) return;
    const c = this.ctx, t0 = Math.max(c.currentTime, at || c.currentTime), s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.rausch; s.loop = true; fl.type = typ; fl.Q.value = q; fl.frequency.setValueAtTime(f, t0); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(v, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    s.connect(fl); fl.connect(g); g.connect(aus); s.start(t0, rnd(0.9)); s.stop(t0 + dur + 0.02);
  },
  fxAb(n, x) { const f = FX[n]; if (f && this.ctx) f(this, this.ctx.currentTime, x); },

  // ── Musik ──
  musik(name) {
    if (!this.ctx) { this.wunsch = name; return; }
    if (this.song && this.song.name === name) return;
    this.stille();
    const q = MUSIK[name]; if (!q) return;
    const g = this.ctx.createGain(); g.gain.value = q.v || 0.5; g.connect(this.master);
    const st = {}, echo = this.ctx.createGain(); echo.gain.value = q.echo || 0; echo.connect(this.hall); for (const n of ['lead', 'zwei', 'arp', 'bass', 'drum']) { st[n] = this.ctx.createGain(); st[n].connect(g); if (n === 'lead' || n === 'zwei' || n === 'arp') st[n].connect(echo); }
    const s = { name, g, q, st, echo, plan: new Map(), len: 0, i: 0, next: this.ctx.currentTime + 0.06, dt: 60 / q.bpm / 4 };
    const add = (i, e) => { if (!s.plan.has(i)) s.plan.set(i, []); s.plan.get(i).push(e); };
    for (const sp of ['lead', 'zwei', 'arp', 'bass']) if (q[sp]) {
      let i = 0;
      for (const tok of q[sp].split(/[\s|]+/).filter(Boolean)) { const [n, l] = tok.split(':'); const L = +l || 1; if (n !== '-') add(i, { sp, n, l: L }); i += L; }
      s.len = Math.max(s.len, i);
    }
    if (q.wurzel) q.wurzel.split(' ').forEach((w, takt) => { (q.figur || [0, null, 7, null, 12, null, 7, null]).forEach((o, k) => o !== null && add(takt * 16 + k * 2, { sp: 'bass', n: w, o, l: 2 })); });
    if (q.drum) for (let i = 0; i < s.len; i++) { const z = q.drum[i % q.drum.length]; if (z !== '-') add(i, { sp: 'drum', n: z, l: 1 }); }
    this.song = s;
  },
  stille() {
    if (!this.song) return; const { g, echo } = this.song, t = this.ctx.currentTime; this.song = null; this.wunsch = null;
    g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + 0.06); echo.gain.cancelScheduledValues(t); echo.gain.setTargetAtTime(0, t, 0.05); setTimeout(() => { g.disconnect(); echo.disconnect(); }, 500);
  },
  takt() {   // wird jedes Bild aufgerufen und plant ein kleines Stück voraus
    const s = this.song; if (!s || !this.ctx || this.ctx.state !== 'running') return;
    const jetzt = this.ctx.currentTime; if (s.next < jetzt - 0.3) s.next = jetzt + 0.03;
    while (s.next < jetzt + 0.18) {
      if (s.i >= s.len) { if (s.q.einmal) { this.song = null; return; } s.i = 0; }
      for (const e of s.plan.get(s.i) || []) this.note(e, s, s.next, e.l * s.dt);
      s.i++; s.next += s.dt;
    }
  },
  note(e, s, at, dur) {
    const aus = s.st[e.sp];
    if (e.sp === 'lead') {
      if (s.q.lead2 === 'glas') { this.t({ f: hz(e.n), w: 'sine', at, dur: dur * 1.4, v: 0.26, a: 0.01, aus, vib: 0.004 }); this.t({ f: hz(e.n) * 3, w: 'sine', at, dur: dur * 0.5, v: 0.05, aus }); }
      else if (s.q.lead2 === 'holz') { this.t({ f: hz(e.n), w: 'triangle', at, dur: Math.min(dur, 0.3), v: 0.4, aus }); this.t({ f: hz(e.n) * 4, w: 'sine', at, dur: 0.05, v: 0.1, aus }); this.t({ f: hz(e.n), d: 0.25, at, dur: dur * 0.9, v: 0.07, aus, vib: 0.006 }); }
      else this.pwm(hz(e.n), at, dur * 0.96, 0.2, aus);
    }
    else if (e.sp === 'zwei') this.t({ f: hz(e.n), d: 0.25, at, dur: dur * 0.9, v: 0.13, aus, vib: 0.008 });
    else if (e.sp === 'bass') this.t({ f: hz(e.n) * 2 ** ((e.o || 0) / 12), w: 'sawtooth', at, dur: dur * 0.92, v: 0.34, aus, cut: [900, 220] });
    else if (e.sp === 'arp') { const m = e.n.slice(-1); this.t({ f: hz(e.n.slice(0, -1)), d: 0.125, at, dur: dur * 0.97, v: 0.1, aus, arp: m === 'm' ? [0, 3, 7, 12] : m === 'o' ? [0, 3, 6, 9] : [0, 4, 7, 12] }); }
    else if (e.n === 'k') { this.t({ f: 160, f2: 38, w: 'triangle', at, dur: 0.13, v: 0.7, aus }); this.r({ f: 900, at, dur: 0.02, v: 0.25, aus }); }
    else if (e.n === 's') { this.r({ f: 1900, q: 0.6, at, dur: 0.12, v: 0.42, aus }); this.t({ f: 220, f2: 110, w: 'triangle', at, dur: 0.07, v: 0.4, aus }); }
    else if (e.n === 'a') { this.t({ f: 1864, f2: 1840, w: 'square', at, dur: 0.05, v: 0.05, aus }); this.t({ f: 2793, w: 'sine', at, dur: 0.24, v: 0.12, aus }); this.r({ f: 5200, q: 3, at, dur: 0.02, v: 0.3, aus }); }   // Hammer auf Stahl
    else if (e.n === 'h') this.r({ f: 7000, typ: 'highpass', at, dur: 0.035, v: 0.13, aus });
  },
};

// ── Klänge ──
// Erkennungszeichen ist Bodos Dreiklang: drei Töne aufwärts, der letzte etwas zu mutig (F A C, dann D).
const MUT = ['F5', 'A5', 'C6', 'D6'];
const FX = {
  lauf: (s) => s.r({ f: 500 + rnd(200), q: 1.4, dur: 0.03, v: 0.1 }),
  grab: (s, t) => { s.r({ f: 900 + rnd(300), f2: 400, q: 0.9, dur: 0.07, v: 0.26 }); s.r({ f: 2100, q: 2, at: t + 0.04, dur: 0.03, v: 0.1 }); },
  kristall: (s, t, n = 0) => { const f = hz('F5') * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16][n % 8] / 12); s.t({ f, w: 'triangle', dur: 0.09, v: 0.24 }); s.t({ f: f * 1.5, w: 'sine', at: t + 0.05, dur: 0.3, v: 0.2 }); s.t({ f: f * 4, w: 'sine', at: t + 0.05, dur: 0.14, v: 0.05 }); },
  stemmt: (s) => s.t({ f: 118, f2: 142, w: 'sawtooth', dur: 0.09, v: 0.13, cut: [500, 700] }),
  schub: (s) => { s.r({ f: 260, f2: 160, q: 1.2, dur: 0.16, v: 0.5 }); s.r({ f: 1300, q: 3, dur: 0.05, v: 0.12 }); },
  wackelt: (s, t) => { for (const i of [0, 1, 2]) s.r({ f: 620 + i * 90, q: 5, at: t + i * 0.035, dur: 0.02, v: 0.3 }); },
  plumps: (s, t, a) => { if (a === KRISTALL) { for (const i of [0, 1]) s.t({ f: 2100 - i * 420, w: 'sine', at: t + i * 0.04, dur: 0.12, v: 0.12 }); return; } s.t({ f: a === FASS ? 170 : 105, f2: a === FASS ? 90 : 42, w: 'triangle', dur: 0.16, v: 0.62 }); s.r({ f: 380, f2: 140, q: 0.7, dur: 0.12, v: 0.42 }); if (a === FASS) s.t({ f: 340, f2: 300, w: 'square', dur: 0.04, v: 0.06 }); },
  balken: (s, t) => { s.t({ f: 330, f2: 260, w: 'triangle', dur: 0.05, v: 0.35 }); s.t({ f: 430, f2: 380, w: 'triangle', at: t + 0.07, dur: 0.06, v: 0.35 }); },
  balkenauf: (s, t) => { s.t({ f: 380, f2: 520, w: 'triangle', dur: 0.07, v: 0.3 }); s.r({ f: 1500, q: 4, at: t + 0.05, dur: 0.02, v: 0.2 }); },
  knarrt: (s, t) => { for (let i = 0; i < 6; i++) s.t({ f: 170 + i * 11, w: 'sawtooth', at: t + i * 0.04, dur: 0.028, v: 0.11, cut: [1000, 500] }); },
  bricht: (s, t) => { s.r({ f: 1500, f2: 300, q: 0.9, dur: 0.14, v: 0.5 }); for (const i of [0, 1, 2]) s.t({ f: 420 - i * 90, w: 'triangle', at: t + i * 0.03, dur: 0.04, v: 0.26 }); },
  pilz: (s, t) => { s.t({ f: 300, f2: 620, w: 'sine', dur: 0.06, v: 0.3 }); s.r({ f: 1200, q: 1, at: t + 0.06, dur: 0.04, v: 0.14 }); },
  pilzrunde: (s, t) => { s.t({ f: hz('A5'), w: 'sine', dur: 0.12, v: 0.035 }); s.t({ f: hz('E6'), w: 'sine', at: t + 0.06, dur: 0.16, v: 0.03 }); },
  mampf: (s, t) => { for (const i of [0, 1]) s.r({ f: 700, q: 1.2, at: t + i * 0.09, dur: 0.05, v: 0.16 }); },
  pumpe: (s, t) => { s.t({ f: 240, f2: 130, w: 'square', dur: 0.09, v: 0.1 }); s.r({ f: 500, f2: 1600, q: 1.4, at: t + 0.08, dur: 0.2, v: 0.34 }); },
  flut: (s, t) => { for (const i of [0, 1, 2]) s.t({ f: 500 + i * 160, f2: 900 + i * 200, w: 'sine', at: t + i * 0.11, dur: 0.07, v: 0.09 }); },
  blubb: (s, t) => { for (const i of [0, 1]) s.t({ f: 260 + i * 90, f2: 620 + i * 90, w: 'sine', at: t + i * 0.06, dur: 0.05, v: 0.22 }); },
  fiept: (s, t) => { for (const i of [0, 1, 2]) s.t({ f: 3300 + (i & 1) * 700, f2: 3900, w: 'sine', at: t + i * 0.045, dur: 0.035, v: 0.12 }); },
  getroffen: (s, t, a) => { if (a === ASSEL) { s.t({ f: 520, f2: 180, w: 'square', dur: 0.12, v: 0.12 }); s.r({ f: 1600, q: 4, at: t + 0.1, dur: 0.04, v: 0.25 }); } else if (a === FLEDER) for (const i of [0, 1, 2, 3]) s.r({ f: 1200 + i * 300, q: 2, at: t + i * 0.05, dur: 0.03, v: 0.2 }); else { s.t({ f: 700, f2: 210, w: 'sine', dur: 0.3, v: 0.26 }); s.t({ f: hz('C6'), w: 'sine', at: t + 0.3, dur: 0.3, v: 0.14 }); } },
  entrollt: (s, t) => { for (let i = 0; i < 5; i++) s.t({ f: 300 + i * 70, w: 'triangle', at: t + i * 0.025, dur: 0.02, v: 0.14 }); },
  zu: (s) => { s.t({ f: 150, w: 'square', dur: 0.05, v: 0.1 }); s.r({ f: 400, q: 2, dur: 0.05, v: 0.3 }); },
  offen: (s, t) => { s.r({ f: 300, f2: 900, q: 2, dur: 0.25, v: 0.25 }); MUT.slice(0, 3).forEach((n, i) => s.t({ f: hz(n), d: 0.25, at: t + 0.1 + i * 0.09, dur: 0.16, v: 0.17 })); },
  raus: (s, t) => [...MUT, 'C6', 'F6'].forEach((n, i) => { s.t({ f: hz(n), d: 0.25, at: t + [0, 0.1, 0.2, 0.32, 0.46, 0.56][i], dur: i === 5 ? 0.5 : 0.1, v: 0.18, vib: 0.008 }); s.t({ f: hz(n) / 2, w: 'triangle', at: t + [0, 0.1, 0.2, 0.32, 0.46, 0.56][i], dur: i === 5 ? 0.5 : 0.1, v: 0.18 }); }),
  tot: (s, t, a) => { if (a === 'stein') { s.t({ f: 90, f2: 36, w: 'triangle', dur: 0.25, v: 0.7 }); s.r({ f: 500, f2: 120, q: 0.6, dur: 0.2, v: 0.45 }); } if (a === 'luft') FX.blubb(s, t); ['D5', 'C#5', 'C5', 'A4'].forEach((n, i) => s.t({ f: hz(n), d: 0.5, at: t + 0.18 + i * 0.14, dur: i === 3 ? 0.5 : 0.12, v: 0.15, vib: 0.02 })); },
  zurueck: (s, t) => { s.t({ f: 500, f2: 900, w: 'triangle', dur: 0.06, v: 0.16 }); s.r({ f: 2500, f2: 5000, q: 2, dur: 0.05, v: 0.08 }); },
  lampe: (s) => s.t({ f: 880, w: 'sine', dur: 0.05, v: 0.12 }), klick: (s) => s.r({ f: 2600, q: 3, dur: 0.016, v: 0.35 }),
  wahl: (s, t) => { s.t({ f: hz('F5'), d: 0.25, dur: 0.05, v: 0.15 }); s.t({ f: hz('C6'), d: 0.25, at: t + 0.05, dur: 0.09, v: 0.15 }); }, zahl: (s) => s.t({ f: hz('A5'), d: 0.125, dur: 0.025, v: 0.12 }),
  stern: (s, t) => MUT.forEach((n, i) => s.t({ f: hz(n) * 2, w: 'triangle', at: t + i * 0.09, dur: 0.35, v: 0.14 })),
  mal: (s, t, a) => { s.r({ f: a === '#' || a === 'O' ? 500 : 1100, q: 1.5, dur: 0.035, v: 0.2 }); },
};
