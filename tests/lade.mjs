// Lädt das Spiel ohne Browser: DOM, Ton und Speicher sind Attrappen, die Spiellogik ist echt.
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { baue } from '../tools/build.mjs';
export function lade({ hash = '', datum = null } = {}) {
  const speicher = new Map(), t = {};
  const Datum = datum ? class extends Date { constructor(...a) { super(...(a.length ? a : [datum])); } } : Date;
  const ctx = { console, Math, Date: Datum, performance, URLSearchParams, __MAUL_TEST: t, navigator: {}, location: { hash }, setTimeout, addEventListener() {},
    localStorage: { getItem: (k) => speicher.get(k) ?? null, setItem: (k, v) => speicher.set(k, v), removeItem: (k) => speicher.delete(k) }, matchMedia: () => ({ matches: false }), document: { addEventListener() {}, getElementById: () => null, body: { style: {}, classList: { toggle() {}, add() {}, remove() {} } } } };
  ctx.window = ctx; ctx.globalThis = ctx; vm.createContext(ctx); vm.runInContext(baue().js, ctx, { filename: 'maulheld.js' });
  t.speicher = speicher; return t;
}
// Nur Spielkern, Format und Höhlen, ohne Bild und Ton: für den Bot
export function ladeKern() {
  const js = ['50-welt', '52-format', '54-hoehlen'].map((f) => readFileSync(new URL(`../src/${f}.js`, import.meta.url), 'utf8')).join('\n');
  return new Function(js + `\nreturn { LEER, ERDE, FELS, STEIN, KRISTALL, AUSGANG, BALKEN, FASS, PUMPE, PILZ, ASSEL, SCHNECKE, FLEDER, OLM, KUGEL, BODO, ZEICHEN, LOSE, RUND, TIER, REGEL, PUNKTE, TASTEN,
    neueWelt, kopie, schritt, wohin, nass, packen, auspacken, abspielen, alsText, ausText, pruefe, loest, pruefsumme, HOEHLEN, GEGENDEN, KUNST, kunstOk };`)();
}
