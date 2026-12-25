// ─── Grafik ──────────────────────────────────────────────────────────────────
// Ein Byte pro Pixel, Inhalt: Farbnummer aus PAL. Gezeichnet wird ausschließlich hier hinein.
const fb = new Uint8Array(W * H);
let ox = 0, oy = 0;                          // Ursprung (für Rahmen und Wackeln)
let cx0 = 0, cy0 = 0, cx1 = W, cy1 = H;      // Clipping
let rahmen = SCHWARZ;                        // Rahmenfarbe
let gerahmt = false;                         // Bild mit farbigem Rahmen (nur das Logo)
let zwang = -1;                              // >= 0: alles in dieser Farbe malen (für Konturen)

// (Rahmenmaße kommen aus 00-config.js)
function bildInnen(sx = 0, sy = 0) { ox = BX + sx; oy = BY + sy; cx0 = BX; cy0 = BY; cx1 = BX + IW; cy1 = BY + IH; }
function bildVoll() { ox = 0; oy = 0; cx0 = 0; cy0 = 0; cx1 = W; cy1 = H; }
function cls(c) { fb.fill(c); }

function px(x, y, c) {
  if (zwang >= 0) c = zwang;
  x = (x + ox) | 0; y = (y + oy) | 0;
  if (x >= cx0 && x < cx1 && y >= cy0 && y < cy1) fb[y * W + x] = c;
}
function rect(x, y, w, h, c) {
  if (zwang >= 0) c = zwang;
  const x0 = Math.max(cx0, Math.round(x + ox)), y0 = Math.max(cy0, Math.round(y + oy));
  const x1 = Math.min(cx1, Math.round(x + ox + w)), y1 = Math.min(cy1, Math.round(y + oy + h));
  for (let j = y0; j < y1; j++) if (x1 > x0) fb.fill(c, j * W + x0, j * W + x1);
}
function box(x, y, w, h, c) { rect(x, y, w, 1, c); rect(x, y + h - 1, w, 1, c); rect(x, y, 1, h, c); rect(x + w - 1, y, 1, h, c); }
function line(x0, y0, x1, y1, c) {
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let e = dx + dy;
  for (let n = 0; n < 2000; n++) {
    px(x0, y0, c);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * e;
    if (e2 >= dy) { e += dy; x0 += sx; }
    if (e2 <= dx) { e += dx; y0 += sy; }
  }
}
// Konische Kapsel: der Baustein für alles Runde
function limb(x0, y0, x1, y1, r0, r1, c) {
  const rm = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1e-6;
  for (let y = Math.floor(Math.min(y0, y1) - rm); y <= Math.max(y0, y1) + rm; y++) {
    for (let x = Math.floor(Math.min(x0, x1) - rm); x <= Math.max(x0, x1) + rm; x++) {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1), r = r0 + (r1 - r0) * t;
      const ex = x - x0 - dx * t, ey = y - y0 - dy * t;
      if (ex * ex + ey * ey <= r * r) px(x, y, c);
    }
  }
}
const disc = (x, y, r, c) => limb(x, y, x, y, r, r, c);
function ellipse(x, y, rx, ry, c) {
  for (let j = -Math.ceil(ry); j <= ry; j++) for (let i = -Math.ceil(rx); i <= rx; i++)
    if ((i * i) / (rx * rx) + (j * j) / (ry * ry) <= 1) px(x + i, y + j, c);
}
function poly(p, c) {
  let a = 1e9, b = -1e9;
  for (const q of p) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); }
  for (let y = Math.ceil(a); y <= b; y++) {
    const xs = [];
    for (let i = 0; i < p.length; i++) {
      const [x0, y0] = p[i], [x1, y1] = p[(i + 1) % p.length];
      if ((y0 <= y && y1 > y) || (y1 <= y && y0 > y)) xs.push(x0 + ((y - y0) / (y1 - y0)) * (x1 - x0));
    }
    xs.sort((m, n) => m - n);
    for (let i = 0; i + 1 < xs.length; i += 2) rect(Math.round(xs[i]), y, Math.max(1, Math.round(xs[i + 1]) - Math.round(xs[i])), 1, c);
  }
}
// Geordnetes Dithering (Bayer 4×4): so bekommt man weiche Verläufe aus wenigen Farben
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function verlauf(x, y, w, h, farben) {
  const n = farben.length - 1;
  for (let j = 0; j < h; j++) {
    const f = (j / h) * n, k = Math.min(n - 1, f | 0), t = (f - k) * 16;
    for (let i = 0; i < w; i++) px(x + i, y + j, BAYER[((y + j) & 3) * 4 + ((x + i) & 3)] < t ? farben[k + 1] : farben[k]);
  }
}

function text(s, x, y, c, sc = 1, hg = -1) {
  s = gross(s);
  for (let k = 0; k < s.length; k++) {
    const g = FONT[s[k]];
    if (hg >= 0) rect(x + k * 8 * sc, y, 8 * sc, 8 * sc, hg);
    if (!g) continue;
    const gx = x + k * 8 * sc;
    if (gx + ox > cx1 || gx + ox + 8 * sc < cx0) continue;
    for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++)
      if (g[j] & (128 >> i)) { if (sc === 1) px(gx + i, y + j, c); else rect(gx + i * sc, y + j * sc, sc, sc, c); }
    if (s[k] === 'Ä' || s[k] === 'Ö' || s[k] === 'Ü') { rect(gx + sc, y - 2 * sc, 2 * sc, sc, c); rect(gx + 5 * sc, y - 2 * sc, 2 * sc, sc, c); }   // Punkte über der Zeile, sonst sähen sie klein aus
  }
}
const mitte = (s, y, c, sc = 1, hg = -1) => text(s, Math.round((IW - gross(s).length * 8 * sc) / 2), y, c, sc, hg);
function schatten(s, x, y, c, sc = 1) { text(s, x + 1, y + 1, SCHWARZ, sc); text(s, x, y, c, sc); }
function mitteS(s, y, c, sc = 1) { mitte(s, y + 1, SCHWARZ, sc); mitte(s, y, c, sc); }
// Umbruch auf n Zeichen
function umbruch(s, n) {
  const out = []; let z = '';
  for (const w of s.split(' ')) { if ((z + ' ' + w).trim().length > n) { out.push(z); z = w; } else z = (z + ' ' + w).trim(); }
  if (z) out.push(z);
  return out;
}

// Logo-Schrift: 8×8-Glyphe, zweimal mit Scale2x geglättet, dazu Verlauf, Kontur und Schatten
const logoCache = {};
function glyph4(ch) {
  if (logoCache[ch]) return logoCache[ch];
  let n = 10, b = new Uint8Array(100);
  const g = FONT[ch] || FONT[' '] || new Uint8Array(8);
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) if (g[j] & (128 >> i)) b[(j + 1) * n + i + 1] = 1;
  for (let r = 0; r < 2; r++) {
    const m = n * 2, o = new Uint8Array(m * m), at = (x, y) => (x < 0 || y < 0 || x >= n || y >= n ? 0 : b[y * n + x]);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const p = at(x, y), A = at(x, y - 1), B = at(x + 1, y), C = at(x - 1, y), D = at(x, y + 1);
      o[2 * y * m + 2 * x] = C === A && C !== D && A !== B ? A : p;
      o[2 * y * m + 2 * x + 1] = A === B && A !== C && B !== D ? B : p;
      o[(2 * y + 1) * m + 2 * x] = D === C && D !== B && C !== A ? C : p;
      o[(2 * y + 1) * m + 2 * x + 1] = B === D && B !== A && D !== C ? D : p;
    }
    b = o; n = m;
  }
  return (logoCache[ch] = { b, n });
}
function logo(s, x, y, farbe, opt = {}) {
  const { schraeg = 0.2, abstand = 33, kontur = SCHWARZ, tief = 3, tiefFarbe = R0 } = opt;
  s = gross(s);
  const lauf = (dx, dy, f) => {
    for (let k = 0; k < s.length; k++) {
      const { b, n } = glyph4(s[k]);
      for (let j = 0; j < n; j++) { const sh = Math.round((n - j) * schraeg);
        for (let i = 0; i < n; i++) if (b[j * n + i]) px(x + k * abstand + i + sh + dx - 4, y + j + dy - 4, typeof f === 'function' ? f(j - 4, k) : f); }
    }
  };
  for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [tief + 1, tief], [tief, tief + 1], [tief - 1, tief]]) lauf(a, b, kontur);
  for (let t = tief; t > 0; t--) lauf(t, t, tiefFarbe);
  lauf(0, 0, farbe);
}

// Bildchen aus Zeichenketten: '.' ist durchsichtig, sonst ein Zeichen aus dem Farbschlüssel
function bild(z, x, y, spiegeln = false, sc = 1) {
  for (let j = 0; j < z.length; j++) for (let i = 0; i < z[j].length; i++) {
    const c = z[j][spiegeln ? z[j].length - 1 - i : i];
    if (c !== '.') { const f = parseInt(c, 36); if (sc === 1) px(x + i, y + j, f); else rect(x + i * sc, y + j * sc, sc, sc, f); }
  }
}
// Alles, was f malt, bekommt eine schwarze Kontur: erst viermal versetzt in Schwarz, dann richtig
function umriss(f, c = SCHWARZ) {
  const a = ox, b = oy; zwang = c;
  for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { ox = a + i; oy = b + j; f(); }
  zwang = -1; ox = a; oy = b; f();
}

// ── Ausgabe auf die Leinwand ─────────────────────────────────────────────────
const LUT = Uint32Array.from(PAL, (h) => (255 << 24) | (parseInt(h.slice(5, 7), 16) << 16) | (parseInt(h.slice(3, 5), 16) << 8) | parseInt(h.slice(1, 3), 16));
const Schirm = {
  init(canvas) {
    this.cv = canvas; this.ctx = canvas.getContext('2d');
    this.klein = document.createElement('canvas'); this.klein.width = W; this.klein.height = H;
    this.kctx = this.klein.getContext('2d'); this.img = this.kctx.createImageData(W, H);
    this.buf = new Uint32Array(this.img.data.buffer); this.k = 0; this.bg = -1;
  },
  passen(bw, bh) {   // intern ganzzahlig vergrößert, damit jedes Pixel gleich groß ist; der Browser passt den Rest weich ein
    const dpr = window.devicePixelRatio || 1;
    const f = Math.max(0.2, Math.min((bw * dpr) / W, (bh * dpr) / H)), k = clamp(Math.ceil(f - 0.02), 1, 8);
    if (k !== this.k) {
      this.k = k; this.cv.width = W * k; this.cv.height = H * k; this.zeilen = null;
      if (k >= 2) {
        const z = document.createElement('canvas'); z.width = 1; z.height = H * k; const c = z.getContext('2d');
        c.fillStyle = 'rgba(0,0,0,.16)'; for (let y = 0; y < H; y++) c.fillRect(0, y * k + k - Math.max(1, Math.round(k / 4)), 1, Math.max(1, Math.round(k / 4)));
        this.zeilen = z;
      }
    }
    const cw = (W * f) / dpr;
    this.cv.style.width = cw + 'px'; this.cv.style.height = (cw * H) / W + 'px';
  },
  zeigen() {
    for (let i = 0; i < fb.length; i++) this.buf[i] = LUT[fb[i]];
    this.kctx.putImageData(this.img, 0, 0);
    const c = this.ctx, w = this.cv.width, h = this.cv.height;
    c.imageSmoothingEnabled = false; c.drawImage(this.klein, 0, 0, w, h);
    // Bei farbigem Rahmen liegen die Zeilen nur über dem Innenbild, sonst sähe man am Fensterrand eine Naht
    if (S.crt && this.zeilen) { const k = this.k; if (gerahmt) c.drawImage(this.zeilen, 0, BY * k, 1, IH * k, BX * k, BY * k, IW * k, IH * k); else c.drawImage(this.zeilen, 0, 0, w, h); }
    const bg = gerahmt ? fb[0] : 0; if (bg !== this.bg) { this.bg = bg; document.body.style.backgroundColor = PAL[this.bg]; }   // der Rahmen reicht bis zum Fensterrand
  },
};
// Rahmen um das Innenbild malen; muster(y) liefert auf Wunsch eine Farbe pro Zeile
function rahmenMalen(muster) {
  for (let y = 0; y < H; y++) {
    const c = muster ? muster(y) : rahmen;
    if (y < BY || y >= BY + IH) fb.fill(c, y * W, y * W + W);
    else { fb.fill(c, y * W, y * W + BX); fb.fill(c, y * W + BX + IW, y * W + W); }
  }
}
