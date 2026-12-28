let worker, n = 0; const waiting = new Map();
function start() {
  worker = new Worker(new URL('./detect.worker.js', import.meta.url), { type: 'module' });
  worker.onmessage = ({ data }) => { const w = waiting.get(data.id); waiting.delete(data.id); data.error ? w?.no(new Error(data.error)) : w?.ok(data.out); };
  worker.onerror = () => { for (const w of waiting.values()) w.no(new Error('O detetor não arrancou')); waiting.clear(); worker = null; };
}
const ask = (bmp, ms) => new Promise((ok, no) => {
  if (!worker) start();
  const id = ++n, t = setTimeout(() => { waiting.delete(id); no(new Error('O detetor demorou demasiado')); }, ms);
  waiting.set(id, { ok: (v) => { clearTimeout(t); ok(v); }, no: (e) => { clearTimeout(t); no(e); } });
  worker.postMessage({ id, bmp }, bmp ? [bmp] : []);
});
export const warmUp = () => ask(null, 300000);
export const findFaces = async (canvas) => ask(await createImageBitmap(canvas), 60000);

// Reduz a zona a poucos blocos de cor: ao contrário de um desfoque leve, não dá para reverter.
export function hide(ctx, box) {
  const W = ctx.canvas.width, H = ctx.canvas.height, x = Math.max(0, Math.floor(box.x)), y = Math.max(0, Math.floor(box.y));
  const w = Math.min(W - x, Math.ceil(box.w)), h = Math.min(H - y, Math.ceil(box.h));
  if (w < 2 || h < 2) return;
  const c = new OffscreenCanvas(4, 4), g = c.getContext('2d'), mid = new OffscreenCanvas(16, 16), mg = mid.getContext('2d');
  g.imageSmoothingQuality = mg.imageSmoothingQuality = 'high';
  mg.drawImage(ctx.canvas, x, y, w, h, 0, 0, 16, 16); g.drawImage(mid, 0, 0, 4, 4);
  ctx.save(); ctx.beginPath(); ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, 7); ctx.clip();
  ctx.drawImage(c, 0, 0, 4, 4, x, y, w, h); ctx.restore();
}
