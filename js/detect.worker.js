// Procura matrículas e caras, e recorta o carro, no próprio telemóvel. Nenhuma imagem sai daqui.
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
  // Uma "matrícula" enorme é um engano do detetor: taparia o carro
  const real = out.filter((b) => b.type !== 'plate' || (b.w < W * 0.34 && b.h < H * 0.17));
  // Junta caixas sobrepostas do mesmo tipo e dá-lhes uma margem
  const res = [];
  for (const a of real) {
    const same = res.find((b) => b.type === a.type && Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 0.4 * Math.min(a.w, b.w) && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 0.4 * Math.min(a.h, b.h));
    if (same) { const r = Math.max(a.x + a.w, same.x + same.w), d = Math.max(a.y + a.h, same.y + same.h); same.x = Math.min(a.x, same.x); same.y = Math.min(a.y, same.y); same.w = r - same.x; same.h = d - same.y; } else res.push({ ...a });
  }
  return res.map((b) => { const m = b.type === 'face' ? 0.25 : 0.08; return { type: b.type, x: b.x - b.w * m, y: b.y - b.h * m, w: b.w * (1 + 2 * m), h: b.h * (1 + 2 * m) }; });
}
const N = 320; let cutter;
const loadCut = () => cutter ||= (async () => {
  const r = await fetch(new URL('../models/cutout.onnx.gz', import.meta.url));
  if (!r.ok) throw new Error('Modelo de recorte em falta');
  // Alguns servidores já entregam o ficheiro descomprimido
  let buf = new Uint8Array(await r.arrayBuffer());
  if (buf[0] === 0x1f && buf[1] === 0x8b) buf = new Uint8Array(await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  return ort.InferenceSession.create(buf);
})().catch((e) => { cutter = null; throw e; });

async function cut(bmp) {
  const s = await loadCut(), c = new OffscreenCanvas(N, N), g = c.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingQuality = 'high'; g.drawImage(bmp, 0, 0, N, N);
  const p = g.getImageData(0, 0, N, N).data, t = new Float32Array(N * N * 3), mean = [0.485, 0.456, 0.406], std = [0.229, 0.224, 0.225];
  let max = 1; for (let i = 0; i < p.length; i++) if (i % 4 < 3 && p[i] > max) max = p[i];
  for (let i = 0; i < N * N; i++) for (let k = 0; k < 3; k++) t[k * N * N + i] = (p[i * 4 + k] / max - mean[k]) / std[k];
  const a = (await s.run({ [s.inputNames[0]]: new ort.Tensor('float32', t, [1, 3, N, N]) }))[s.outputNames[0]].data;
  let lo = 1, hi = 0; for (let i = 0; i < N * N; i++) { lo = Math.min(lo, a[i]); hi = Math.max(hi, a[i]); }
  if (hi < 0.5) return null;
  const v = new Float32Array(N * N); for (let i = 0; i < N * N; i++) v[i] = Math.min(1, Math.max(0, ((a[i] - lo) / (hi - lo) - 0.35) / 0.4));
  // Fica só a maior mancha: o carro principal
  const id = new Int32Array(N * N), stack = []; let n = 0, best = 0, size = 0;
  for (let i = 0; i < N * N; i++) if (v[i] > 0.5 && !id[i]) {
    let area = 0; id[i] = ++n; stack.push(i);
    while (stack.length) { const q = stack.pop(), x = q % N; area++; for (const [r, ok] of [[q - 1, x > 0], [q + 1, x < N - 1], [q - N, q >= N], [q + N, q < N * N - N]]) if (ok && v[r] > 0.5 && !id[r]) { id[r] = n; stack.push(r); } }
    if (area > size) { size = area; best = n; }
  }
  if (size < N * N * 0.05 || size > N * N * 0.94) return null;
  const mask = new Uint8Array(N * N); let x0 = N, y0 = N, x1 = 0, y1 = 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let near = false;
    for (let dy = -2; dy <= 2 && !near; dy++) for (let dx = -2; dx <= 2; dx++) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < N && Y < N && id[Y * N + X] === best) { near = true; break; } }
    if (!near) continue;
    mask[y * N + x] = v[y * N + x] * 255;
    if (mask[y * N + x] > 40) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + 1); y1 = Math.max(y1, y + 1); }
  }
  return { mask, box: [x0 / N, y0 / N, (x1 - x0) / N, (y1 - y0) / N] };
}

// Um pedido de cada vez, para não encher a memória do telemóvel
let line = Promise.resolve();
onmessage = ({ data: { id, kind, bmp } }) => { line = line.then(async () => {
  try {
    const out = kind === 'find' ? await detect(bmp) : kind === 'cut' ? await cut(bmp) : kind === 'warm-cut' ? !!(await loadCut()) : !!(await load());
    postMessage({ id, out });
  } catch (e) { postMessage({ id, error: String(e?.message || e) }); }
  bmp?.close();
}); };
