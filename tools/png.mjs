// Kleiner PNG-Schreiber mit Farbpalette und Kontaktbögen. Keine Abhängigkeiten.
import { deflateSync } from 'node:zlib';
export const W = 384, H = 272;
export function png(w, h, idx, pal) {
  const crcT = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  const crc = (b) => { let c = ~0; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; };
  const st = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), l = Buffer.alloc(4), c = Buffer.alloc(4); l.writeUInt32BE(d.length); c.writeUInt32BE(crc(b)); return Buffer.concat([l, b, c]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 3;
  const roh = Buffer.alloc((w + 1) * h); for (let y = 0; y < h; y++) roh.set(idx.subarray(y * w, y * w + w), y * (w + 1) + 1);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), st('IHDR', ih), st('PLTE', Buffer.from(pal.flatMap((c) => [1, 3, 5].map((i) => parseInt(c.substr(i, 2), 16))))), st('IDAT', deflateSync(roh, { level: 9 })), st('IEND', Buffer.alloc(0))]);
}
export const gross = (a, w, h, k) => { const o = new Uint8Array(w * h * k * k); for (let y = 0; y < h * k; y++) for (let x = 0; x < w * k; x++) o[y * w * k + x] = a[((y / k) | 0) * w + ((x / k) | 0)]; return o; };
export const bogen = (bilder, sp) => { const z = Math.ceil(bilder.length / sp), o = new Uint8Array(W * sp * H * z); bilder.forEach((b, i) => { const X = (i % sp) * W, Y = ((i / sp) | 0) * H; for (let y = 0; y < H; y++) o.set(b.subarray(y * W, y * W + W), (Y + y) * W * sp + X); }); return [o, W * sp, H * z]; };
