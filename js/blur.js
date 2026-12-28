let worker, n = 0; const waiting = new Map();
function start() {
  worker = new Worker(new URL('./detect.worker.js', import.meta.url), { type: 'module' });
  worker.onmessage = ({ data }) => { const w = waiting.get(data.id); waiting.delete(data.id); data.error ? w?.no(new Error(data.error)) : w?.ok(data.out); };
  worker.onerror = () => { for (const w of waiting.values()) w.no(new Error('O detetor não arrancou')); waiting.clear(); worker = null; };
}
const ask = (kind, bmp, ms) => new Promise((ok, no) => {
  if (!worker) start();
  const id = ++n, t = setTimeout(() => { waiting.delete(id); no(new Error('O detetor demorou demasiado')); }, ms);
  waiting.set(id, { ok: (v) => { clearTimeout(t); ok(v); }, no: (e) => { clearTimeout(t); no(e); } });
  worker.postMessage({ id, kind, bmp }, bmp ? [bmp] : []);
});
export const warmUp = () => ask('warm', null, 300000);
export const warmCut = () => ask('warm-cut', null, 600000);
export const findPrivate = async (canvas) => ask('find', await createImageBitmap(canvas), 90000);

// Reduz a zona a poucos blocos de cor: ao contrário de um desfoque leve, não dá para reverter.
export function hide(ctx, box) {
  const W = ctx.canvas.width, H = ctx.canvas.height, x = Math.max(0, Math.floor(box.x)), y = Math.max(0, Math.floor(box.y));
  const w = Math.min(W - x, Math.ceil(box.w)), h = Math.min(H - y, Math.ceil(box.h));
  if (w < 2 || h < 2) return;
  const c = new OffscreenCanvas(box.type === 'plate' ? 5 : 4, box.type === 'plate' ? 2 : 4), g = c.getContext('2d');
  g.imageSmoothingQuality = 'high';
  const mid = new OffscreenCanvas(c.width * 4, c.height * 4), mg = mid.getContext('2d'); mg.imageSmoothingQuality = 'high';
  mg.drawImage(ctx.canvas, x, y, w, h, 0, 0, mid.width, mid.height); g.drawImage(mid, 0, 0, c.width, c.height);
  ctx.save(); ctx.beginPath(); box.type === 'plate' ? ctx.rect(x, y, w, h) : ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, 7); ctx.clip();
  ctx.drawImage(c, 0, 0, c.width, c.height, x, y, w, h); ctx.restore();
}

/* ---------- Recorte do carro ---------- */
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) });
export const toBlob = (c) => new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('Falha na imagem'))), 'image/webp', 0.88));

// Devolve { cut, tint } ou null quando não há um recorte aproveitável
export async function cutOut(photo) {
  const r = await ask('cut', await createImageBitmap(photo), 600000);
  if (!r) return null;
  const b = await createImageBitmap(photo), [x, y, w, h] = r.box, W = b.width * w, H = b.height * h, k = Math.min(1, 1000 / W);
  const c = canvas(W * k, H * k), g = c.getContext('2d', { willReadFrequently: true });
  const m = canvas(320, 320), mg = m.getContext('2d'), d = mg.createImageData(320, 320);
  for (let i = 0; i < r.mask.length; i++) d.data[i * 4 + 3] = r.mask[i];
  mg.putImageData(d, 0, 0);
  g.imageSmoothingQuality = 'high';
  g.drawImage(b, b.width * x, b.height * y, W, H, 0, 0, c.width, c.height);
  g.globalCompositeOperation = 'destination-in';
  g.drawImage(m, 320 * x, 320 * y, 320 * w, 320 * h, 0, 0, c.width, c.height);
  b.close();
  return { cut: await toBlob(c), tint: tintOf(c) };
}

// Cor da pintura em OKLCH: [croma, matiz]. Croma 0 = branco, preto ou cinzento.
export function tintOf(c) {
  const s = canvas(64, Math.max(8, 64 * c.height / c.width)), g = s.getContext('2d'); g.drawImage(c, 0, 0, s.width, s.height);
  const p = g.getImageData(0, 0, s.width, s.height).data, bins = Array.from({ length: 24 }, () => [0, 0, 0]); let all = 0;
  const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  for (let i = 0; i < p.length; i += 4) {
    if (p[i + 3] < 200) continue;
    // O capô e o tejadilho refletem o céu: a pintura vê-se melhor nos lados
    const low = Math.floor(i / 4 / s.width) > s.height * 0.42 ? 1 : 0.3;
    const R = lin(p[i]), G = lin(p[i + 1]), B = lin(p[i + 2]);
    const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B), m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B), q = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
    const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * q, b = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * q, ch = Math.hypot(a, b);
    all += low;
    if (ch < 0.045) continue;
    const n = bins[Math.floor((Math.atan2(b, a) / Math.PI + 1) * 12) % 24]; n[0] += ch * low; n[1] += a * low; n[2] += b * low;
  }
  let best = 0, score = -1;
  for (let i = 0; i < 24; i++) { const v = bins[i][0] + bins[(i + 1) % 24][0]; if (v > score) { score = v; best = i; } }
  const a = bins[best][1] + bins[(best + 1) % 24][1], b = bins[best][2] + bins[(best + 1) % 24][2];
  return score / Math.max(1, all) < 0.018 ? [0, 0] : [Math.min(0.16, Math.max(0.07, score / all * 2.2)), Math.round((Math.atan2(b, a) * 180 / Math.PI + 360) % 360)];
}
