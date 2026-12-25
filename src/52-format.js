// ─── Höhlen als Text ─────────────────────────────────────────────────────────
// Eine Höhle ist { name, gegend, b, h, karte, ziel, zeit, balken, wasser, loesung }.
// Als Text passt sie in eine Nachricht: MAULHELD1;Name;Gegend;24x15;Ziel;Zeit;Balken;Wasser;Karte;Lösung;Prüfsumme
// Nur Buchstaben und Ziffern, damit kein Mailprogramm etwas daran „verschönert“.
const CODE = { ' ': 'l', '.': 'e', '#': 'f', 'O': 's', '*': 'k', 'X': 'x', 'H': 'h', 'U': 'u', 'P': 'p', 'T': 't', '<': 'a', '>': 'b', '^': 'c', 'v': 'd', '(': 'm', ')': 'n', 'W': 'w', 'S': 'o', '@': 'y' };
const EDOC = Object.fromEntries(Object.entries(CODE).map(([a, b]) => [b, a]));
const GRENZE = { bMin: 10, bMax: 40, hMin: 8, hMax: 24, name: 22, text: 16000, schritte: 9999, zeitMin: 40, zeitMax: 4000, balken: 9, takt: 99 };
const NAME_OK = /^[A-Za-zÄÖÜäöüß0-9 !?.,'\-]{1,22}$/;
const pruefsumme = (s) => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36).padStart(7, '0'); };
const zaehle = (karte, z) => { let n = 0; for (const c of karte) if (c === z) n++; return n; };

function alsText(h) {
  let k = ''; for (let i = 0; i < h.karte.length;) { let j = i; while (j < h.karte.length && h.karte[j] === h.karte[i]) j++; k += (j - i > 1 ? j - i : '') + CODE[h.karte[i]]; i = j; }
  const s = ['MAULHELD1', h.name, h.gegend, h.b + 'x' + h.h, h.ziel, h.zeit, h.balken || 0, h.wasser ? h.wasser.join('-') : 0, k, (h.loesung || '').replace(/\./g, 'w') || 0].join(';');
  return s + ';' + pruefsumme(s);
}
// Liest fremden Text. Nichts davon wird geglaubt: Es kommt entweder eine gültige Höhle zurück oder ein Satz, was nicht stimmt.
function ausText(roh) {
  const nein = (fehler) => ({ fehler });
  if (typeof roh !== 'string') return nein('Das ist kein Text.');
  if (roh.length > GRENZE.text) return nein('Der Text ist viel zu lang.');
  const s = roh.replace(/[\r\n\t]+/g, '').trim(), a = s.indexOf('MAULHELD1;');
  if (a < 0) return nein('Der Anfang fehlt. Ein Höhlentext beginnt mit MAULHELD1.');
  const q = s.slice(a).split(';'); if (q.length < 11) return nein('Der Text ist unvollständig. Bitte ganz kopieren.');
  const [, name, gegend, masse, ziel, zeit, balken, wasser, karte, loesung] = q, summe = q[10].slice(0, 7);
  if (!/^[0-9a-z]{7}$/.test(summe) || pruefsumme(q.slice(0, 10).join(';')) !== summe) return nein('Der Text ist beschädigt. Bitte noch einmal kopieren.');
  if (!NAME_OK.test(name) || !name.trim()) return nein('Der Name enthält Zeichen, die nicht gehen.');
  const zahl = (t, min, max) => (/^\d{1,4}$/.test(t) && +t >= min && +t <= max ? +t : null);
  const m = /^(\d{1,2})x(\d{1,2})$/.exec(masse), b = m && zahl(m[1], GRENZE.bMin, GRENZE.bMax), h = m && zahl(m[2], GRENZE.hMin, GRENZE.hMax);
  if (!b || !h) return nein('Die Größe stimmt nicht.');
  const H = { name: name.trim(), gegend: zahl(gegend, 0, 3), b, h, ziel: zahl(ziel, 1, 999), zeit: zahl(zeit, GRENZE.zeitMin, GRENZE.zeitMax), balken: zahl(balken, 0, GRENZE.balken), wasser: null, karte: '', loesung: '' };
  if (H.gegend === null || H.ziel === null || H.zeit === null || H.balken === null) return nein('Eine der Zahlen stimmt nicht.');
  if (wasser !== '0') { const v = /^(\d{1,2})-(\d{1,2})-(\d{1,2})$/.exec(wasser); if (!v) return nein('Das Grundwasser stimmt nicht.'); H.wasser = [+v[1], +v[2], +v[3]]; }
  if (!/^(\d{0,3}[a-z])+$/.test(karte)) return nein('Die Karte enthält unbekannte Zeichen.');
  let k = ''; for (const [, n, z] of karte.matchAll(/(\d*)([a-z])/g)) { const c = EDOC[z], mal = n === '' ? 1 : +n; if (!c || !mal || k.length + mal > b * h) return nein('Die Karte passt nicht zur Größe.'); k += c.repeat(mal); }
  if (k.length !== b * h) return nein('Die Karte passt nicht zur Größe.'); H.karte = k;
  if (loesung !== '0') { if (!/^(\d{0,4}[wlrudLRUDabce])+$/.test(loesung)) return nein('Die mitgeschickte Lösung ist beschädigt.'); let n = 0; for (const [, z] of loesung.matchAll(/(\d*)[A-Za-z]/g)) n += z === '' ? 1 : +z; if (n > GRENZE.schritte) return nein('Die mitgeschickte Lösung ist zu lang.'); H.loesung = loesung.replace(/w/g, '.'); }
  const p = pruefe(H); if (p.fehler.length) return nein(p.fehler[0]);
  if (H.loesung && !loest(H, H.loesung)) H.loesung = '';                // Behauptungen zählen nicht, nur Nachspielen
  return { hoehle: H, hinweise: p.hinweise };
}
const loest = (h, l) => !!l && abspielen(h, l, { zeitfaktor: 2 }).status === 'gewonnen';

// Offensichtliche Baufehler. fehler: So kann man sie nicht spielen. hinweise: Das ist vielleicht Absicht.
function pruefe(h) {
  const fehler = [], hinweise = [], { b, karte } = h, H = h.h;
  if (karte.length !== b * H) return { fehler: ['Die Karte passt nicht zur Größe.'], hinweise };
  for (const c of karte) if (!ZEICHEN[c]) return { fehler: ['Die Karte enthält unbekannte Zeichen.'], hinweise };
  if (!NAME_OK.test(h.name || '')) fehler.push('Die Höhle braucht einen Namen.');
  const bodos = zaehle(karte, '@'), aus = zaehle(karte, 'X'), kr = zaehle(karte, '*'), olme = zaehle(karte, 'S');
  if (!bodos) fehler.push('Bodo fehlt. Setz ihn irgendwo hin.'); if (bodos > 1) fehler.push('Bodo gibt es nur einmal.');
  if (!aus) fehler.push('Es gibt keinen Ausgang.');
  if (!(kr + olme)) fehler.push('Es gibt keinen einzigen Kristall.'); else if (h.ziel > kr + olme) fehler.push(`Zu wenige Kristalle: ${h.ziel} verlangt, ${kr + olme} da.`); else if (h.ziel > kr) hinweise.push('Das Ziel geht nur auf, wenn ein Olm seinen Kristall hergibt.');
  for (let i = 0; i < karte.length; i++) { const x = i % b, y = (i / b) | 0; if ((!x || !y || x === b - 1 || y === H - 1) && karte[i] !== '#' && karte[i] !== 'X') { fehler.push('Der Rand muss aus Fels sein.'); break; } }
  if (h.wasser) { const [s, t, m] = h.wasser; if (!(s >= 2 && s <= H && m >= 2 && m <= s && t >= 0 && t <= GRENZE.takt)) fehler.push('Das Grundwasser stimmt nicht.'); }
  if (fehler.length) return { fehler, hinweise };
  const start = karte.indexOf('@'), da = new Uint8Array(karte.length), Q = [start]; da[start] = 1;
  while (Q.length) { const i = Q.pop(); for (const d of [-1, 1, -b, b]) { const j = i + d; if (j < 0 || j >= karte.length || da[j] || karte[j] === '#' || karte[j] === 'P') continue; da[j] = 1; if (karte[j] !== 'X') Q.push(j); } }
  let nah = 0, tuer = false; for (let i = 0; i < karte.length; i++) if (da[i]) { if (karte[i] === '*' || karte[i] === 'S') nah++; if (karte[i] === 'X') tuer = true; }
  if (!tuer) fehler.push('Der Ausgang ist eingemauert.'); if (nah < h.ziel) fehler.push(`Nur ${nah} Kristalle sind erreichbar, ${h.ziel} werden verlangt.`);
  if (karte[start - b] === 'O') hinweise.push('Bodo beginnt mit einem Stein auf dem Helm.');
  if (h.wasser && start >= h.wasser[0] * b) hinweise.push('Bodo beginnt unter Wasser.');
  return { fehler, hinweise };
}
