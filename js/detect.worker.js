// Procura caras no próprio telemóvel, para as tapar. Nenhuma imagem sai daqui.
import * as ort from '../vendor/ort/ort.wasm.min.mjs';
ort.env.wasm.wasmPaths = new URL('../vendor/ort/', import.meta.url).href;
ort.env.wasm.numThreads = 1;
let ready;
const load = () => ready ||= ort.InferenceSession.create(new URL('../models/faces.onnx', import.meta.url).href)
  .catch((e) => { ready = null; throw e; });

function input(bmp, [x, y, w, h], size) {
  const c = new OffscreenCanvas(size, size), g = c.getContext('2d', { willReadFrequently: true });
  g.fillStyle = 'rgb(114,114,114)'; g.fillRect(0, 0, size, size);
  const r = size / Math.max(w, h), dx = Math.floor((size - w * r) / 2), dy = Math.floor((size - h * r) / 2);
  g.imageSmoothingQuality = 'high'; g.drawImage(bmp, x, y, w, h, dx, dy, w * r, h * r);
  const p = g.getImageData(0, 0, size, size).data, n = size * size, t = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) t[k * n + i] = p[i * 4 + 2 - k];
  return { t: new ort.Tensor('float32', t, [1, 3, size, size]), back: (a, b) => [(a - dx) / r + x, (b - dy) / r + y] };
}
function tiles(W, H, part) {
  const s = Math.round(Math.max(W, H) * part), at = (L) => (L <= s ? [0] : L <= 1.6 * s ? [0, L - s] : [0, (L - s) / 2, L - s]);
  return [[0, 0, W, H], ...at(H).flatMap((y) => at(W).map((x) => [x, y, Math.min(s, W), Math.min(s, H)]))];
}
async function detect(bmp) {
  const faces = await load(), W = bmp.width, H = bmp.height, out = [];
  for (const t of tiles(W, H, 0.55)) {
    const f = input(bmp, t, 640), o = await faces.run({ input: f.t });
    for (const s of [8, 16, 32]) {
      const c = o['cls_' + s].data, q = o['obj_' + s].data, b = o['bbox_' + s].data, n = 640 / s;
      for (let i = 0; i < c.length; i++) if (Math.sqrt(Math.max(0, c[i] * q[i])) > 0.5) {
        const cx = (i % n + b[i * 4]) * s, cy = (Math.floor(i / n) + b[i * 4 + 1]) * s, w = Math.exp(b[i * 4 + 2]) * s, h = Math.exp(b[i * 4 + 3]) * s;
        const [x1, y1] = f.back(cx - w / 2, cy - h / 2), [x2, y2] = f.back(cx + w / 2, cy + h / 2);
        out.push({ x: x1, y: y1, w: x2 - x1, h: y2 - y1 });
      }
    }
  }
  // Junta caixas sobrepostas e dá-lhes uma margem
  const res = [];
  for (const a of out) {
    const same = res.find((b) => Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 0.4 * Math.min(a.w, b.w) && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 0.4 * Math.min(a.h, b.h));
    if (same) { const r = Math.max(a.x + a.w, same.x + same.w), d = Math.max(a.y + a.h, same.y + same.h); same.x = Math.min(a.x, same.x); same.y = Math.min(a.y, same.y); same.w = r - same.x; same.h = d - same.y; } else res.push({ ...a });
  }
  return res.map((b) => ({ x: b.x - b.w * 0.25, y: b.y - b.h * 0.25, w: b.w * 1.5, h: b.h * 1.5 }));
}
onmessage = async ({ data: { id, bmp } }) => {
  try { postMessage({ id, out: bmp ? await detect(bmp) : !!(await load()) }); } catch (e) { postMessage({ id, error: String(e?.message || e) }); }
  bmp?.close();
};
