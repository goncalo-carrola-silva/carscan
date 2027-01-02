// Tudo fica no telemóvel: IndexedDB para scans e fotos, localStorage para definições.
let opening;
const open = () => opening ||= new Promise((ok, no) => {
  const r = indexedDB.open('carscan', 1);
  r.onupgradeneeded = () => { r.result.createObjectStore('finds', { keyPath: 'id' }); r.result.createObjectStore('pending', { keyPath: 'id' }); };
  r.onsuccess = () => ok(r.result); r.onerror = () => { opening = null; no(r.error); };
});
const tx = async (store, mode, fn) => {
  const db = await open();
  return new Promise((ok, no) => {
    const t = db.transaction(store, mode), r = fn(t.objectStore(store));
    t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => no(t.error || new Error('Couldn’t save'));
  });
};
// O Safari às vezes recusa guardar Blobs: nesse caso guarda os bytes e volta a montá-los ao ler
let bytes = false;
const IMGS = ['photo', 'thumb'];
const revive = (v) => { for (const k of IMGS) if (v[k]?.buf) v[k] = new Blob([v[k].buf], { type: v[k].type }); return v; };
const pack = async (v) => { const o = { ...v }; for (const k of IMGS) if (o[k] instanceof Blob) o[k] = { type: o[k].type, buf: await o[k].arrayBuffer() }; return o; };
export const all = async (s) => (await tx(s, 'readonly', (o) => o.getAll())).map(revive);
export const put = async (s, v) => {
  if (!bytes) try { return await tx(s, 'readwrite', (o) => o.put(v)); } catch (e) { if (e?.name === 'QuotaExceededError') throw e; }
  const r = await pack(v).then((x) => tx(s, 'readwrite', (o) => o.put(x))); bytes = true; return r;
};
export const del = (s, id) => tx(s, 'readwrite', (o) => o.delete(id));
export const wipe = async () => { await tx('finds', 'readwrite', (o) => o.clear()); await tx('pending', 'readwrite', (o) => o.clear()); };

const P = 'carscan:';
export const conf = {
  get: (k) => { try { return localStorage.getItem(P + k) || ''; } catch { return ''; } },
  set: (k, v) => { try { v ? localStorage.setItem(P + k, v) : localStorage.removeItem(P + k); } catch { /* sem armazenamento */ } },
};

// --- Cópia de segurança: uma linha por scan, para não encher a memória ---
const toData = (b) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(r.error); r.readAsDataURL(b); });
function toBlob(d) {
  const m = /^data:(image\/(?:jpeg|png|webp));base64,(.+)$/.exec(d || '');
  if (!m) return null;
  const s = atob(m[2]), a = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i);
  return new Blob([a], { type: m[1] });
}
export async function exportAll(progress, profile) {
  const parts = [JSON.stringify({ app: 'carscan', v: 1, at: Date.now(), profile: profile || undefined }) + '\n'];
  for (const store of ['finds', 'pending']) {
    const rows = await all(store);
    for (const [i, row] of rows.entries()) {
      parts.push(new Blob([JSON.stringify({ store, ...row, photo: row.photo ? await toData(row.photo) : undefined, result: undefined, thumb: undefined }) + '\n']));
      progress?.(i + 1, rows.length);
    }
  }
  return new Blob(parts, { type: 'application/json' });
}
const text = (v, n = 80) => (typeof v === 'string' ? v.slice(0, n) : '');
const num = (v) => (Number.isFinite(v) && v >= 0 ? v : 0);
export async function importAll(file) {
  const reader = file.stream().pipeThrough(new TextDecoderStream()).getReader();
  let buf = '', head = false, profile = null, n = 0, bad = 0;
  const line = async (l) => {
    if (!l.trim()) return;
    let x; try { x = JSON.parse(l); } catch { if (!head) throw new Error('This file isn’t a Sunset Garage backup.'); bad++; return; }
    if (!head) { if (x?.app !== 'carscan') throw new Error('This file isn’t a Sunset Garage backup.'); head = true; profile = x.profile || null; return; }
    const photo = toBlob(x.photo);
    // Um scan antigo pode não ter foto: só se guarda a mais recente de cada modelo
    if (!text(x.id) || (!photo && (x.photo || x.store === 'pending'))) { bad++; return; }
    if (x.store === 'pending') { await put('pending', { id: text(x.id), at: num(x.at), photo }); return; }
    if (!text(x.key) || !text(x.make) || !text(x.model)) { bad++; return; }
    const f = { id: text(x.id), at: num(x.at), ...(photo && { photo }) };
    for (const k of ['key', 'make', 'model', 'generation', 'version', 'color', 'fuel', 'body', 'lang']) f[k] = text(x[k], 160);
    f.engines = text(x.engines, 400);
    for (const k of ['yearFrom', 'yearTo', 'powerMin', 'powerMax', 'priceMin', 'priceMax', 'priceAt', 'aiRarity', 'confidence']) f[k] = num(x[k]);
    f.doubt = text(x.doubt, 200); f.needs = !!x.needs;
    await put('finds', f); n++;
  };
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += value;
    let i; while ((i = buf.indexOf('\n')) >= 0) { const l = buf.slice(0, i); buf = buf.slice(i + 1); await line(l); }
  }
  await line(buf);
  if (!head) throw new Error('The file is empty.');
  return { n, bad, profile };
}
