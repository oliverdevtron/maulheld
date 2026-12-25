// Verteilt Aufträge auf mehrere Threads: jeder lädt das Spiel selbst, Reihenfolge bleibt erhalten.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
if (!isMainThread && workerData?.modul) {
  const modul = import(workerData.modul);   // bewusst ohne await: das Modul importiert uns zurück
  parentPort.on('message', async ({ i, a }) => parentPort.postMessage({ i, r: (await modul).arbeite(a) }));
}
export function verteile(modul, auftraege, fertig = () => {}) {
  return new Promise((ok, fehler) => {
    const n = Math.min(auftraege.length, Math.max(1, Math.min(12, availableParallelism() >> 1))), out = []; let i = 0, da = 0;
    for (let k = 0; k < n; k++) {
      const w = new Worker(fileURLToPath(import.meta.url), { workerData: { modul: modul } });
      const nimm = () => { if (i < auftraege.length) w.postMessage({ i, a: auftraege[i++] }); else w.terminate(); };
      w.on('message', ({ i: j, r }) => { out[j] = r; fertig(r); if (++da === auftraege.length) ok(out); nimm(); }); w.on('error', fehler); nimm();
    }
  });
}
export const istHaupt = (url) => isMainThread && process.argv[1] === fileURLToPath(url);
