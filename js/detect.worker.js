// Procura caras no próprio telemóvel, para as tapar. Nenhuma imagem sai daqui.
import * as ort from '../vendor/ort/ort.wasm.min.mjs';
ort.env.wasm.wasmPaths = new URL('../vendor/ort/', import.meta.url).href;
ort.env.wasm.numThreads = 1;
let ready;
const load = () => ready ||= ort.InferenceSession.create(new URL('../models/faces.onnx', import.meta.url).href)
  .catch((e) => { ready = null; throw e; });

const N = 640;
// Recebe um pedaço da foto já reduzido a 640 e devolve as caras em coordenadas de 0 a 640
async function detect(bmp) {
  const faces = await load(), c = new OffscreenCanvas(N, N), g = c.getContext('2d', { willReadFrequently: true });
  g.fillStyle = '#727272'; g.fillRect(0, 0, N, N); g.drawImage(bmp, 0, 0);
  const p = g.getImageData(0, 0, N, N).data, n = N * N, t = new Float32Array(n * 3);
  for (let i = 0, j = 0; i < n; i++, j += 4) { t[i] = p[j + 2]; t[n + i] = p[j + 1]; t[2 * n + i] = p[j]; }
  const o = await faces.run({ input: new ort.Tensor('float32', t, [1, 3, N, N]) }), out = [];
  for (const s of [8, 16, 32]) {
    const a = o['cls_' + s].data, q = o['obj_' + s].data, b = o['bbox_' + s].data, m = N / s;
    for (let i = 0; i < a.length; i++) if (a[i] * q[i] > 0.25) {
      const w = Math.exp(b[i * 4 + 2]) * s, h = Math.exp(b[i * 4 + 3]) * s;
      out.push([(i % m + b[i * 4]) * s - w / 2, (Math.floor(i / m) + b[i * 4 + 1]) * s - h / 2, w, h]);
    }
  }
  return out;
}
onmessage = async ({ data: { id, bmp } }) => {
  try {
    // Sem foto: aquece o detetor com uma imagem vazia, para o primeiro scan já ser rápido
    const out = await detect(bmp || new OffscreenCanvas(8, 8));
    postMessage({ id, out: bmp ? out : [] });
  } catch (e) { postMessage({ id, error: String(e?.message || e) }); }
  bmp?.close();
};
