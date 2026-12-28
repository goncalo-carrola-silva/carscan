// Procura matrículas e caras no próprio telemóvel. Nenhuma imagem sai daqui.
import * as ort from '../vendor/ort/ort.wasm.min.mjs';
ort.env.wasm.wasmPaths = new URL('../vendor/ort/', import.meta.url).href;
ort.env.wasm.numThreads = 1;
let ready;
const load = () => ready ||= Promise.all(['plates', 'faces'].map((n) => ort.InferenceSession.create(new URL(`../models/${n}.onnx`, import.meta.url).href)))
  .catch((e) => { ready = null; throw e; });

function input(bmp, [x, y, w, h], size, plate) {
  const c = new OffscreenCanvas(size, size), g = c.getContext('2d', { willReadFrequently: true });
  g.fillStyle = 'rgb(114,114,114)'; g.fillRect(0, 0, size, size);
  const r = size / Math.max(w, h), dx = Math.floor((size - w * r) / 2), dy = Math.floor((size - h * r) / 2);
  g.imageSmoothingQuality = 'high'; g.drawImage(bmp, x, y, w, h, dx, dy, w * r, h * r);
  const p = g.getImageData(0, 0, size, size).data, n = size * size, t = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) t[k * n + i] = plate ? p[i * 4 + k] / 255 : p[i * 4 + 2 - k];
  return { t: new ort.Tensor('float32', t, [1, 3, size, size]), back: (a, b) => [(a - dx) / r + x, (b - dy) / r + y] };
}
function tiles(W, H, part) {
  const s = Math.round(Math.max(W, H) * part), at = (L) => (L <= s ? [0] : L <= 1.6 * s ? [0, L - s] : [0, (L - s) / 2, L - s]);
  return [[0, 0, W, H], ...at(H).flatMap((y) => at(W).map((x) => [x, y, Math.min(s, W), Math.min(s, H)]))];
}
async function detect(bmp) {
  const [plates, faces] = await load(), W = bmp.width, H = bmp.height, out = [];
  for (const [i, t] of tiles(W, H, 0.5).entries()) {
    const f = input(bmp, t, 384, true), o = (await plates.run({ [plates.inputNames[0]]: f.t }))[plates.outputNames[0]].data;
    for (let k = 0; k + 6 < o.length; k += 7) if (o[k + 6] > (i ? 0.45 : 0.35)) {
      const [x1, y1] = f.back(o[k + 1], o[k + 2]), [x2, y2] = f.back(o[k + 3], o[k + 4]);
      out.push({ type: 'plate', x: x1, y: y1, w: x2 - x1, h: y2 - y1 });
    }
  }
  for (const t of tiles(W, H, 0.55)) {
    const f = input(bmp, t, 640, false), o = await faces.run({ input: f.t });
    for (const s of [8, 16, 32]) {
      const c = o['cls_' + s].data, q = o['obj_' + s].data, b = o['bbox_' + s].data, n = 640 / s;
      for (let i = 0; i < c.length; i++) if (Math.sqrt(Math.max(0, c[i] * q[i])) > 0.5) {
        const cx = (i % n + b[i * 4]) * s, cy = (Math.floor(i / n) + b[i * 4 + 1]) * s, w = Math.exp(b[i * 4 + 2]) * s, h = Math.exp(b[i * 4 + 3]) * s;
        const [x1, y1] = f.back(cx - w / 2, cy - h / 2), [x2, y2] = f.back(cx + w / 2, cy + h / 2);
        out.push({ type: 'face', x: x1, y: y1, w: x2 - x1, h: y2 - y1 });
      }
    }
  }
  // Junta caixas sobrepostas do mesmo tipo e dá-lhes uma margem
  const res = [];
  for (const a of out) {
    const same = res.find((b) => b.type === a.type && Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 0.4 * Math.min(a.w, b.w) && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 0.4 * Math.min(a.h, b.h));
    if (same) { const r = Math.max(a.x + a.w, same.x + same.w), d = Math.max(a.y + a.h, same.y + same.h); same.x = Math.min(a.x, same.x); same.y = Math.min(a.y, same.y); same.w = r - same.x; same.h = d - same.y; } else res.push({ ...a });
  }
  return res.map((b) => { const m = b.type === 'face' ? 0.25 : 0.08; return { type: b.type, x: b.x - b.w * m, y: b.y - b.h * m, w: b.w * (1 + 2 * m), h: b.h * (1 + 2 * m) }; });
}
onmessage = async ({ data }) => {
  try {
    if (!data.bmp) { await load(); postMessage({ id: data.id, boxes: [] }); return; }
    const boxes = await detect(data.bmp); data.bmp.close(); postMessage({ id: data.id, boxes });
  } catch (e) { postMessage({ id: data.id, error: String(e?.message || e) }); }
};
