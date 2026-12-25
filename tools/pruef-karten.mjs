// Schnelle Formprüfung aller Karten: Breiten, Rand, Zählungen
import { ladeKern } from '../tests/lade.mjs';
const g = ladeKern(); for (const h of g.HOEHLEN) { const p = g.pruefe(h); console.log(h.nr + 1, h.name, h.b + 'x' + h.h, h.karte.length === h.b * h.h ? '' : 'LÄNGE ' + h.karte.length, 'Kristalle', h.karte.split('*').length - 1, 'Ziel', h.ziel, ...p.fehler, ...p.hinweise); }
