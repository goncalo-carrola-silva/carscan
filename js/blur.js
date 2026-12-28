// Vários detetores em paralelo, conforme os núcleos do telemóvel
// No iPhone usa no máximo dois, porque uma página tem menos memória
const SIZE = Math.min(/iPhone|iPad|iPod/.test(navigator.userAgent) ? 2 : 3, Math.max(1, (navigator.hardwareConcurrency || 4) - 2));
const pool = []; let n = 0;
function spawn() {
  const w = { worker: new Worker(new URL('./detect.worker.js', import.meta.url), { type: 'module' }), jobs: new Map() };
  w.worker.onmessage = ({ data }) => { const j = w.jobs.get(data.id); w.jobs.delete(data.id); data.error ? j?.no(new Error(data.error)) : j?.ok(data.out); };
  w.worker.onerror = () => { for (const j of w.jobs.values()) j.no(new Error('The detector didn’t start')); w.jobs.clear(); const i = pool.indexOf(w); if (i >= 0) pool.splice(i, 1); };
  pool.push(w); return w;
}
const post = (w, bmp, ms) => new Promise((ok, no) => {
  const id = ++n, t = setTimeout(() => { w.jobs.delete(id); no(new Error('The detector took too long')); }, ms);
  w.jobs.set(id, { ok: (v) => { clearTimeout(t); ok(v); }, no: (e) => { clearTimeout(t); no(e); } });
  w.worker.postMessage({ id, bmp }, bmp ? [bmp] : []);
});
let warm;
export const warmUp = () => warm ||= (async () => { while (pool.length < SIZE) spawn(); await Promise.all(pool.map((w) => post(w, null, 300000))); })().catch((e) => { warm = null; throw e; });

export async function findFaces(canvas) {
  await warmUp();
  while (pool.length < SIZE) spawn();
  const W = canvas.width, H = canvas.height, s = Math.round(Math.max(W, H) * 0.55), at = (L) => (L <= s ? [0] : [0, L - s]);
  const tiles = [[0, 0, W, H], ...at(H).flatMap((y) => at(W).map((x) => [x, y, Math.min(s, W), Math.min(s, H)]))], out = [];
  await Promise.all(tiles.map(async ([x, y, w, h], i) => {
    const k = 640 / Math.max(w, h), tile = Object.assign(document.createElement('canvas'), { width: Math.round(w * k), height: Math.round(h * k) }), tg = tile.getContext('2d');
    // Reduz num canvas: há versões do Safari que ignoram as opções de tamanho do createImageBitmap
    tg.imageSmoothingQuality = 'medium'; tg.drawImage(canvas, x, y, w, h, 0, 0, tile.width, tile.height);
    const bmp = await createImageBitmap(tile);
    for (const [a, b, c, d] of await post(pool[i % pool.length], bmp, 60000)) out.push({ x: a / k + x, y: b / k + y, w: c / k, h: d / k });
  }));
  // Junta caixas sobrepostas e dá-lhes uma margem
  const res = [];
  for (const a of out) {
    const same = res.find((b) => Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 0.4 * Math.min(a.w, b.w) && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 0.4 * Math.min(a.h, b.h));
    if (same) { const r = Math.max(a.x + a.w, same.x + same.w), d = Math.max(a.y + a.h, same.y + same.h); same.x = Math.min(a.x, same.x); same.y = Math.min(a.y, same.y); same.w = r - same.x; same.h = d - same.y; } else res.push(a);
  }
  return res.map((b) => ({ x: b.x - b.w * 0.25, y: b.y - b.h * 0.25, w: b.w * 1.5, h: b.h * 1.5 }));
}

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
