let worker, n = 0; const waiting = new Map();
function start() {
  worker = new Worker(new URL('./detect.worker.js', import.meta.url), { type: 'module' });
  worker.onmessage = ({ data }) => { const w = waiting.get(data.id); waiting.delete(data.id); data.error ? w?.no(new Error(data.error)) : w?.ok(data.boxes); };
  worker.onerror = () => { for (const w of waiting.values()) w.no(new Error('O detetor não arrancou')); waiting.clear(); worker = null; };
}
const ask = (bmp, ms) => new Promise((ok, no) => {
  if (!worker) start();
  const id = ++n, t = setTimeout(() => { waiting.delete(id); no(new Error('O detetor demorou demasiado')); }, ms);
  waiting.set(id, { ok: (v) => { clearTimeout(t); ok(v); }, no: (e) => { clearTimeout(t); no(e); } });
  worker.postMessage({ id, bmp }, bmp ? [bmp] : []);
});
export const warmUp = () => ask(null, 300000);
export const findPrivate = async (canvas) => ask(await createImageBitmap(canvas), 60000);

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
