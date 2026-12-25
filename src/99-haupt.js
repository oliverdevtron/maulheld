// ─── Hauptprogramm ───────────────────────────────────────────────────────────
function vollbild() { try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); } catch { /* dann eben nicht */ } }

function touchEinrichten() {
  const pad = document.getElementById('pad'); if (!pad) return; const an = () => { if (!document.body.classList.contains('touch')) { document.body.classList.add('touch'); } }; if (TOUCH) an();
  addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') an(); }, { passive: true });
  const kreuz = document.getElementById('kreuz'), setz = (k, da) => { if (da && !E.touch[k]) { E.neu[k] = 1; E.merke(k); } E.touch[k] = da; };
  // Vier Richtungen nach Fingerposition; schräg gibt es im Raster nicht, die größere Auslenkung gewinnt
  const richte = (e) => { const r = kreuz.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * 2 - 1, y = ((e.clientY - r.top) / r.height) * 2 - 1, ax = Math.abs(x), ay = Math.abs(y), k = Math.max(ax, ay) < 0.2 ? '' : ax > ay ? (x < 0 ? 'l' : 'r') : y < 0 ? 'u' : 'd'; for (const q of 'lrud') setz(q, q === k); };
  const frei = () => { for (const q of 'lrud') setz(q, false); };
  kreuz.addEventListener('pointerdown', (e) => { e.preventDefault(); Ton.init(); kreuz.setPointerCapture(e.pointerId); richte(e); });
  kreuz.addEventListener('pointermove', (e) => { if (kreuz.hasPointerCapture(e.pointerId)) richte(e); });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) kreuz.addEventListener(t, frei);
  for (const b of pad.querySelectorAll('button')) {
    const k = b.dataset.k; b.addEventListener('pointerdown', (e) => { e.preventDefault(); Ton.init(); if (b.dataset.t) E.tipp.push(b.dataset.t); else setz(k, true); });
    if (k) for (const t of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(t, () => setz(k, false));
  }
  pad.addEventListener('contextmenu', (e) => e.preventDefault());
}

function tick() { E.lies(); T++; szene.schritt(); E.ende(); }

function start() {
  const cv = document.getElementById('schirm'), platz = document.getElementById('platz');
  Schirm.init(cv); E.init(); touchEinrichten();
  const ort = (e) => { const r = cv.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H]; };
  cv.addEventListener('pointerdown', (e) => { window.focus(); Ton.init(); const [x, y] = ort(e); if (szene.zeig) { e.preventDefault(); cv.setPointerCapture(e.pointerId); szene.zeig('an', x, y, e); return; } E.zeiger = { x, y }; E.neu.klick = 1; });
  cv.addEventListener('pointermove', (e) => { if (szene.zeig && e.buttons) szene.zeig('zieh', ...ort(e), e); });
  for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, (e) => { if (szene.zeig) szene.zeig('ab', ...ort(e), e); });
  cv.addEventListener('contextmenu', (e) => e.preventDefault());
  const passen = () => Schirm.passen(platz.clientWidth, platz.clientHeight);
  addEventListener('resize', passen); document.addEventListener('fullscreenchange', passen); if (window.ResizeObserver) new ResizeObserver(passen).observe(platz); passen();
  los('auf');
  // Entwickler-Hintertür: index.html#hoehle=7 öffnet Höhle 7, #szene=ende zeigt eine Szene
  const h = new URLSearchParams(location.hash.slice(1));
  if (h.has('hoehle')) los('spiel', { nr: clamp((+h.get('hoehle') || 1) - 1, 0, HOEHLEN.length - 1), art: 'einzel' }); else if (h.has('szene') && Szenen[h.get('szene')]) los(h.get('szene'));
  let letzte = performance.now(), rest = 0;
  const bild1 = (jetzt) => {
    rest += Math.min(200, Math.max(0, jetzt - letzte)); letzte = jetzt; const dt = 1000 / HZ; let neu = false;
    while (rest >= dt) { tick(); rest -= dt; neu = true; }
    if (neu) { szene.male(); Schirm.zeigen(); }
    Ton.takt(); requestAnimationFrame(bild1);
  };
  requestAnimationFrame(bild1);
}
// Für die Tests in Node: alles herausreichen statt starten
if (globalThis.__MAUL_TEST) Object.defineProperties(globalThis.__MAUL_TEST, Object.getOwnPropertyDescriptors({ S, E, Ton, W, H, K, PAL, FONT, FARBEN, GRADE, MUSIK, FX, TOD, Szenen, LAUFTEXT, ENDTEXT, ABSPANN, HOEHLEN, GEGENDEN, KUNST, DEMO, WERKZEUG, CODE, GRENZE, GROESSEN, wsLogo, los, tick, gross, hz, kunstOk, abzeichenFuer, punkteFuer, alleKristalle, alsText, ausText, pruefe, pruefsumme, loest, saeubern, neuerEntwurf, wuerfelHoehle, groesse, neueWelt, kopie, schritt, packen, auspacken, abspielen, zaehle,
  LEER, ERDE, FELS, STEIN, KRISTALL, AUSGANG, BALKEN, FASS, PUMPE, PILZ, ASSEL, SCHNECKE, FLEDER, OLM, KUGEL, BODO, REGEL, ZEICHEN, fb, szene: () => szene, T: () => T, get reise() { return reise; }, set reise(r) { reise = r; }, get fortschritt() { return fortschritt; }, set fortschritt(f) { fortschritt = f; }, get entwurf() { return entwurf; }, set entwurf(e) { entwurf = e; }, get regal() { return regal; }, get bestenliste() { return bestenliste; }, geloest, offenBis }));
else start();
