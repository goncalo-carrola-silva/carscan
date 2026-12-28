import { BRANDS, MODELS, BY_KEY, RARITY, norm } from './catalog.js';
import { findModel, guesses, doubt, rarityOf, toCards, keyOf } from './match.js';
import { all, put, del, wipe, conf, exportAll, importAll } from './db.js';
import { identify, details, listModels, DEFAULT_MODEL } from './ai.js';
import { warmUp, warmCut, findPrivate, hide, cutOut, toBlob, tintOf } from './blur.js';

const $ = (s, r = document) => r.querySelector(s), view = $('#view');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const eur = (n) => n.toLocaleString('pt-PT', { useGrouping: 'always' });
const date = (t) => new Date(t).toLocaleDateString('pt-PT', { day: 'numeric', month: 'short', year: 'numeric' });
const many = (n, one, more) => `${n} ${n === 1 ? one : more}`;
const link = (c) => '#carro/' + encodeURIComponent(c.key);
const full = (make, model) => (norm(model).startsWith(norm(make) + ' ') ? model : `${make} ${model}`);
const nameOf = (c) => c.cat?.name || c.model, makeOf = (c) => c.cat?.make || c.make;
let finds = [], pending = [], cards = [];
const refresh = async () => { [finds, pending] = await Promise.all([all('finds'), all('pending')]); finds.sort((a, b) => b.at - a.at); pending.sort((a, b) => b.at - a.at); cards = toCards(finds); };
let tt; const toast = (t) => { const e = $('#toast'); e.textContent = t; e.className = 'on'; clearTimeout(tt); tt = setTimeout(() => e.className = '', 4500); };
const go = (h) => { if (location.hash === '#' + h) route(); else location.hash = h; };

// Endereços das imagens, reaproveitados entre ecrãs
const urls = new Map();
const urlOf = (k, blob) => { const u = urls.get(k); if (u?.blob === blob) return u.url; if (u) URL.revokeObjectURL(u.url); const url = URL.createObjectURL(blob); urls.set(k, { blob, url }); return url; };
const src = (f) => urlOf(f.id, f.photo), hasCut = (f) => f.cut && !f.usePhoto, pic = (f) => (hasCut(f) ? urlOf(f.id + ':cut', f.cut) : src(f));
const forget = (i) => { for (const k of [i, i + ':cut']) if (urls.has(k)) { URL.revokeObjectURL(urls.get(k).url); urls.delete(k); } };
const forgetAll = () => { urls.forEach((u) => URL.revokeObjectURL(u.url)); urls.clear(); };
// O scan que representa a carta: o mais recente entre os mais raros, de preferência com recorte
const face = (c) => { const best = c.finds.filter((f) => rarityOf(f) === c.rarity); return best.findLast(hasCut) || best.at(-1) || c.finds.at(-1); };

const SHAPES = {
  h: 'M6 38c0-9 5-12 16-14L38 11c3-2 6-3 11-3h29c6 0 9 2 12 7l6 11c4 2 5 5 5 12z',
  s: 'M4 39c0-8 4-11 18-13l17-11c4-3 8-4 14-4h14c7 0 11 2 16 6l11 9c12 1 15 4 15 10v3z',
  u: 'M6 38V29c0-4 4-6 16-8L36 8c2-2 5-3 9-3h42c5 0 8 2 10 6l5 11c2 3 2 6 2 11v5z',
  c: 'M2 39c0-7 6-10 24-13l18-9c5-3 9-4 14-4 11 0 19 4 28 11 14 1 20 4 20 11v4z',
  v: 'M5 38V27l12-7L31 6c2-2 5-3 9-3h58c5 0 7 3 7 7v28z' };
const shape = (s, cls = '') => `<svg class="${cls}" viewBox="0 0 110 50" aria-hidden="true"><path d="${SHAPES[s] || SHAPES.s}"/><circle cx="26" cy="39" r="8"/><circle cx="84" cy="39" r="8"/></svg>`;
const ic = (d) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const BACK = ic('<path d="M15 5l-7 7 7 7"/>'), CAM = ic('<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.4"/>'), GRID = ic('<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>'), GEAR = ic('<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/>');
const back = (h) => `<a class="ico" href="#${h}" aria-label="Voltar">${BACK}</a>`;
const top = (t, from = '', n = '', extra = '') => `<header class="head"><div class="bar">${back(from)}<span class="sp"></span><a class="ico" href="#definicoes" aria-label="Definições">${GEAR}</a></div><div class="t"><h1>${esc(t)}</h1>${n ? `<div class="n">${n}</div>` : ''}</div>${extra}</header>`;
const dock = `<div class="dock"><a class="btn y big" href="#scan">${CAM}Apanhar um carro</a></div>`;

/* ---------- O stand ---------- */
// O chão ganha a cor da pintura; carros brancos, pretos e cinzentos usam a cor da raridade
const RAR_TINT = ['', [0.035, 250], [0.09, 155], [0.13, 262], [0.15, 300], [0.085, 205]];
const paint = (el, f, r) => { const [c, h] = f?.tint?.[0] ? f.tint : RAR_TINT[r] || [0.12, 262]; el.style.setProperty('--c', c); el.style.setProperty('--h', h); };
const themeOf = (el) => requestAnimationFrame(() => { const m = $('meta[name=theme-color]'); m.content = '#16181a'; if (el) { const c = document.createElement('canvas').getContext('2d'); c.fillStyle = `oklch(0.41 ${el.style.getPropertyValue('--c')} ${el.style.getPropertyValue('--h')})`; c.fillRect(0, 0, 1, 1); const [r, g, b] = c.getImageData(0, 0, 1, 1).data; m.content = `rgb(${r},${g},${b})`; } });
function fit(h) {
  h.classList.remove('two-l'); h.style.fontSize = '';
  const box = h.parentElement.clientWidth - 40, w = h.scrollWidth, size = parseFloat(getComputedStyle(h).fontSize);
  if (w <= box + 6) return;
  const s = size * box / w;
  if (s >= 60 || !/[\s-]/.test(h.textContent.trim())) h.style.fontSize = Math.max(34, s) + 'px';
  else { h.classList.add('two-l'); let z = 72; do h.style.fontSize = z + 'px'; while (h.scrollWidth > box + 6 && (z -= 4) > 34); }
}
// O horizonte acompanha o carro, seja qual for a altura do ecrã
const horizon = (st) => { const c = $('.car', st); if (c) st.style.setProperty('--hz', c.offsetTop + c.offsetHeight * 0.74 + 'px'); };
const span = (a, b, u = '') => (a ? (a === b ? eur(a) : `${eur(a)} a ${eur(b)}`) + u : '');
const years = (f) => (!f.yearFrom ? '' : f.yearTo >= new Date().getFullYear() ? f.yearFrom + '+' : f.yearFrom === f.yearTo ? String(f.yearTo) : `${f.yearFrom}–${String(f.yearTo).slice(f.yearFrom.toString().slice(0, 2) === f.yearTo.toString().slice(0, 2) ? 2 : 0)}`);
const factsRow = (f, r) => [[f.powerMax ? `${f.powerMax} cv` : '', f.powerMin === f.powerMax ? 'potência' : 'até'], [years(f), 'ano'], [RARITY[r], 'raridade']].filter((x) => x[0]).map(([a, b]) => `<div><b>${esc(a)}</b><span>${b === 'até' ? 'potência máxima' : b}</span></div>`).join('');
const chips = (c) => c.versions.slice(0, 2).map((v) => `<span class="chip v">${esc(v)}</span>`).join('') + (c.classic ? '<span class="chip">Clássico</span>' : '') + (c.finds.length > 1 ? `<span class="chip">×${c.finds.length}</span>` : '');
const carImg = (f, alt) => `<img src="${pic(f)}" alt="${esc(alt)}" draggable="false">`;
const BG = '<div class="low"></div><div class="floor"></div>';

let current = '';
function garage() {
  document.body.classList.add('on-stage');
  const note = !conf.get('key') ? '<a class="pill" href="#definicoes">Juntar a chave</a>' : pending.length ? `<a class="pill" href="#fila">${many(pending.length, 'foto', 'fotos')} por identificar</a>` : finds.filter((f) => f.at > (+conf.get('backup') || 0)).length >= 15 ? '<a class="pill" href="#definicoes">Fazer cópia</a>' : '';
  const bar = (t) => `<div class="bar">${note || `<span>${t}</span>`}<span class="sp"></span><a class="ico" href="#definicoes" aria-label="Definições">${GEAR}</a><a class="ico" href="#parque" aria-label="Ver o parque, por marca">${GRID}</a></div>`;
  const shoot = `<a class="btn w big" href="#scan">${CAM}Apanhar um carro</a>`;
  if (!cards.length) {
    view.innerHTML = `<section class="stage">${BG}${bar('O teu stand')}<h1 class="name two-l" style="font-size:84px;margin-top:18px">Falta aqui um carro</h1><div class="car" style="margin:0 -6px;cursor:default">${shape('c', 'silh')}</div><p class="say">Fotografa um carro na rua e ele fica estacionado aqui.</p>${shoot}</section>`;
    const st = $('.stage'); paint(st, null, 0); horizon(st); themeOf(st); return;
  }
  const list = [...cards].sort((a, b) => b.last - a.last); let i = Math.max(0, list.findIndex((c) => c.key === current));
  view.innerHTML = `<section class="stage" aria-roledescription="carrossel">${BG}${bar(many(cards.length, 'carro no stand', 'carros no stand'))}<div class="make"></div><h1 class="name"></h1><button class="car"></button><div class="facts"></div><div class="strip">${list.map((c, n) => { const f = face(c); return `<button data-n="${n}" aria-label="${esc(makeOf(c) + ' ' + nameOf(c))}"><img${hasCut(f) ? '' : ' class="ph"'} src="${pic(f)}" alt="" loading="lazy"></button>`; }).join('')}</div>${shoot}</section>`;
  const st = $('.stage'), car = $('.car'), thumbs = [...view.querySelectorAll('[data-n]')];
  const show = (n, dir) => {
    if (n < 0 || n >= list.length) return;
    i = n; const c = list[i], f = face(c); current = c.key;
    paint(st, f, c.rarity); themeOf(st);
    $('.make').innerHTML = esc(makeOf(c)) + chips(c); $('.name').textContent = nameOf(c); fit($('.name'));
    $('.facts').innerHTML = factsRow(f, c.rarity);
    car.className = `car ${hasCut(f) ? '' : 'photo'} ${dir > 0 ? 'r' : dir < 0 ? 'l' : ''}`; car.innerHTML = carImg(f, ''); car.setAttribute('aria-label', `Ver ficha: ${makeOf(c)} ${nameOf(c)}`);
    thumbs.forEach((t, k) => t.setAttribute('aria-current', k === i));
    const s = $('.strip'), t = thumbs[i]; s.scrollTo({ left: t.offsetLeft - (s.clientWidth - t.offsetWidth) / 2, behavior: dir ? 'smooth' : 'instant' });
    horizon(st);
  };
  thumbs.forEach((t, n) => t.onclick = () => (n === i ? go(link(list[i]).slice(1)) : show(n, n - i)));
  let x0 = null, moved = false;
  car.onpointerdown = (e) => { x0 = e.clientX; moved = false; };
  car.onpointerup = (e) => { if (x0 === null) return; const d = e.clientX - x0; x0 = null; if (Math.abs(d) > 36) { moved = true; show(i + (d < 0 ? 1 : -1), d < 0 ? 1 : -1); } };
  car.onpointercancel = () => { x0 = null; };
  car.onclick = () => { if (moved) { moved = false; return; } go(link(list[i]).slice(1)); };
  st.onkeydown = (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); show(i + d, d); } };
  show(i, 0); document.fonts?.ready.then(() => { if (st.isConnected) { fit($('.name')); horizon(st); } });
}

/* ---------- O parque: um piso por marca ---------- */
function park() {
  const has = new Set(cards.filter((c) => c.cat).map((c) => c.key)), extra = cards.filter((c) => !c.cat), only = conf.get('floors') !== 'all' && has.size > 0;
  const rows = BRANDS.map((b, i) => ({ b, no: i + 1, n: b.models.filter((m) => has.has(m.key)).length }));
  view.innerHTML = top('Parque', '', `${has.size}/${MODELS.length}`, `<div style="margin-top:14px">${[1, 2, 3, 4, 5].map((r) => { const t = MODELS.filter((m) => m.rarity === r), n = t.filter((m) => has.has(m.key)).length; return `<div class="rr"><span>${RARITY[r]}</span><div><i style="--v:${n / t.length * 100}%;--m:${n ? '4px' : 0}"></i></div><span>${n}/${t.length}</span></div>`; }).join('')}</div>`) +
    `<div class="body"><div class="seg"><button data-s="mine" aria-pressed="${only}">Com carros (${rows.filter((r) => r.n).length})</button><button data-s="all" aria-pressed="${!only}">Todos os pisos</button></div>` +
    rows.filter((r) => !only || r.n).map(({ b, no, n }) => `<a class="floor-row" href="#piso/${encodeURIComponent(b.id)}"><span class="no">${no}</span><b>${esc(b.make)}</b><span class="q">${n}/${b.models.length}</span><div class="lots" aria-hidden="true">${b.models.map((m) => `<i${has.has(m.key) ? ' class="on"' : ''}></i>`).join('')}</div></a>`).join('') +
    (extra.length ? `<h2>Fora do catálogo</h2><p class="mut">Descobertas especiais que não têm lugar marcado.</p><div class="bays">${extra.map((c) => bay(c)).join('')}</div>` : '') + `</div>${dock}`;
  view.querySelectorAll('[data-s]').forEach((b) => b.onclick = () => { conf.set('floors', b.dataset.s); park(); });
}
const bay = (c, sub = true) => { const f = face(c); return `<a class="bay has" href="${link(c)}"><img${hasCut(f) ? '' : ' class="ph"'} src="${pic(f)}" alt="" loading="lazy">${sub && !c.cat ? `<small>${esc(makeOf(c))}</small>` : ''}${esc(nameOf(c))}</a>`; };
function floor(bid) {
  const k = BRANDS.findIndex((x) => x.id === bid), b = BRANDS[k]; if (!b) return go('parque');
  const map = new Map(cards.map((c) => [c.key, c])), n = b.models.filter((m) => map.has(m.key)).length, left = b.models.length - n;
  view.innerHTML = top(b.make, 'parque', `${n}/${b.models.length}`) + `<div class="body"><p class="mut">Piso ${k + 1}. ${left ? `${many(left, 'lugar livre', 'lugares livres')}.` : 'Está cheio!'}</p><div class="bays">${b.models.map((m) => map.has(m.key) ? bay(map.get(m.key)) : `<div class="bay">${shape(m.shape)}${esc(m.name)}<small>${RARITY[m.rarity]}</small></div>`).join('')}</div></div>${dock}`;
}
function queue() {
  if (!pending.length) return go('');
  view.innerHTML = top('Por identificar', '') + `<div class="body"><p>Toca numa foto para saber que carro é.</p><div class="queue">${pending.map((p) => `<a href="#foto/${p.id}" aria-label="Foto de ${date(p.at)}"><img src="${src(p)}" alt="" loading="lazy"></a>`).join('')}</div></div>${dock}`;
}

/* ---------- Recortes em segundo plano ---------- */
const cuts = new Map();
// A mesma foto pode existir em vários objetos (fila, stand): o trabalho faz-se uma vez e aplica-se a todos
async function cutLater(f, store) {
  if (f.cutTried) return;
  if (!cuts.has(f.id)) cuts.set(f.id, cutOut(f.photo).then((r) => ({ cut: r?.cut || null, tint: r?.tint || [0, 0], cutTried: true })));
  let r; try { r = await cuts.get(f.id); } catch { cuts.delete(f.id); return; /* sem modelo ou sem memória: fica a foto */ }
  Object.assign(f, r);
  const now = (store === 'pending' ? pending : finds).find((x) => x.id === f.id);
  if (now) { Object.assign(now, r); await put(store, now); }
}
// Scans antigos também ganham recorte, um a um
async function cutOld() { for (const f of [...finds]) if (!f.cutTried && !document.hidden) { await cutLater(f, 'finds'); if (f.cut) { cards = toCards(finds); if (!location.hash.slice(1) && $('.stage .strip')) garage(); } else if (!f.cutTried) return; } }

/* ---------- Câmara ---------- */
let stream, turn = 0;
const stopCam = () => { stream?.getTracks().forEach((t) => t.stop()); stream = null; };
async function scan() {
  if (!conf.get('key')) toast('Podes fotografar já, mas só identificas depois de juntares a chave.');
  view.innerHTML = `<section class="camv"><div class="bar">${back('')}</div><div class="finder"><video playsinline muted></video><div class="guide"></div></div><p class="tip">Estaciona o carro inteiro dentro das linhas.</p><div class="zoom" hidden><input type="range" aria-label="Zoom"></div><button class="shutter" aria-label="Tirar fotografia" disabled></button></section>`;
  const me = turn, video = $('video'), btn = $('.shutter'), txt = $('.tip');
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error(), { name: 'NotSupported' });
    const s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 2560 }, height: { ideal: 1440 } } });
    if (me !== turn) { s.getTracks().forEach((t) => t.stop()); return; }
    stream = s; video.srcObject = s; await video.play();
    if (me !== turn) return;
    const track = s.getVideoTracks()[0], z = track.getCapabilities?.().zoom;
    if (z && z.max > z.min) {
      const r = $('.zoom input'); Object.assign(r, { min: z.min, max: Math.min(z.max, 8), step: z.step || 0.1 }); r.value = Math.max(1, z.min); $('.zoom').hidden = false;
      r.oninput = () => track.applyConstraints({ advanced: [{ zoom: +r.value }] }).catch(() => {});
    }
    btn.disabled = false;
  } catch (e) {
    if (me !== turn) return;
    txt.textContent = e.name === 'NotAllowedError' ? 'O CarScan não tem acesso à câmara. Autoriza-a nas permissões do site, no Chrome, e volta aqui.' : e.name === 'NotFoundError' ? 'Não encontrei nenhuma câmara.' : 'Não consegui abrir a câmara. Fecha outras apps que a estejam a usar e tenta de novo.';
    return;
  }
  btn.onclick = () => {
    // Guarda exatamente a zona 4:3 que se vê no ecrã
    const W = video.videoWidth, H = video.videoHeight, w = Math.min(W, H * 4 / 3), h = w * 3 / 4, k = Math.min(1, 1600 / w);
    const c = Object.assign(document.createElement('canvas'), { width: Math.round(w * k), height: Math.round(h * k) });
    c.getContext('2d').drawImage(video, (W - w) / 2, (H - h) / 2, w, h, 0, 0, c.width, c.height);
    stopCam(); review(c, me);
  };
}
async function review(orig, me) {
  view.innerHTML = `<section class="camv"><div class="bar">${back('')}</div><div class="finder"></div><p class="tip" role="status"><span class="spin" style="vertical-align:-5px"></span> A tapar caras e matrículas…</p><div class="acts"><button class="btn" id="again">Repetir</button><button id="send" class="btn y" disabled>Que carro é?</button></div></section>`;
  const c = Object.assign(document.createElement('canvas'), { width: orig.width, height: orig.height }), g = c.getContext('2d');
  $('.finder').append(c); g.drawImage(orig, 0, 0);
  let auto = [], mine = [];
  const draw = () => { g.drawImage(orig, 0, 0); for (const b of [...auto, ...mine]) hide(g, b); };
  $('#again').onclick = () => { if (mine.length) { mine.pop(); draw(); label(); } else route(); };
  let state = '';
  const label = () => { $('.tip').innerHTML = `${state}<br><small>Escapou alguma? Toca nela para a tapar.</small>`; $('#again').textContent = mine.length ? 'Desfazer' : 'Repetir'; };
  c.onclick = (e) => { const r = c.getBoundingClientRect(), s = c.width * 0.09; mine.push({ type: 'spot', x: (e.clientX - r.left) / r.width * c.width - s / 2, y: (e.clientY - r.top) / r.height * c.height - s / 2, w: s, h: s }); draw(); if (state) label(); };
  try {
    auto = await findPrivate(orig);
    if (me !== turn) return;
    const p = auto.filter((b) => b.type === 'plate').length, f = auto.length - p;
    state = auto.length ? `Tapei ${[p && many(p, 'matrícula', 'matrículas'), f && many(f, 'cara', 'caras')].filter(Boolean).join(' e ')}.` : 'Não encontrei caras nem matrículas.';
  } catch {
    if (me !== turn) return;
    state = '<b>A desfocagem automática falhou.</b> Tapa tu as caras e matrículas antes de continuar.';
  }
  draw(); label();
  $('#send').disabled = false;
  $('#send').onclick = async (e) => {
    e.target.disabled = true;
    const k = Math.min(1, 1280 / c.width), o = Object.assign(document.createElement('canvas'), { width: Math.round(c.width * k), height: Math.round(c.height * k) });
    o.getContext('2d').drawImage(c, 0, 0, o.width, o.height);
    const photo = await new Promise((r) => o.toBlob(r, 'image/jpeg', 0.86));
    try { const p = { id: id(), at: Date.now(), photo }; await put('pending', p); cutLater(p, 'pending'); navigator.storage?.persist?.(); await refresh(); location.replace('#foto/' + p.id); }
    catch { e.target.disabled = false; toast('Não consegui guardar a foto. O telemóvel pode estar sem espaço.'); }
  };
}

/* ---------- Identificar e confirmar ---------- */
const busy = new Map();
const read = (p) => { if (!busy.has(p.id)) busy.set(p.id, identify(p.photo).then(async (r) => { p.result = r; if (pending.some((x) => x.id === p.id)) await put('pending', p); return r; }).finally(() => busy.delete(p.id))); return busy.get(p.id); };
async function photo(pid) {
  const p = pending.find((x) => x.id === pid), me = turn;
  if (!p) return go('');
  const head = `${top('Que carro é este?', '')}<img class="wide" src="${src(p)}" alt="A tua fotografia"><div class="body" style="padding-bottom:32px">`;
  const remove = async () => { await del('pending', p.id); forget(p.id); await refresh(); toast('Foto apagada.'); go(''); };
  if (!p.result) {
    view.innerHTML = head + '<p role="status" style="display:flex;gap:12px;align-items:center;font-size:20px;font-weight:700"><span class="spin"></span>A identificar…</p>';
    try { await read(p); } catch (e) {
      if (me !== turn) return;
      view.innerHTML = head + `<div class="warn"><h3>Ainda não deu</h3><p>${esc(e.message)}</p><p>A foto fica guardada. Podes identificá-la mais tarde.</p></div><div class="stack">${e.kind === 'key' ? '<a class="btn y" href="#definicoes">Abrir Definições</a>' : ''}<button id="retry" class="btn k">Tentar outra vez</button><button id="hand" class="btn">Escolher o modelo à mão</button><button id="rm" class="btn quiet danger">Apagar foto</button></div>`;
      $('#retry').onclick = () => photo(pid); $('#rm').onclick = remove; $('#hand').onclick = () => picker(head, (m, y) => save(p, m, null, ''), () => photo(pid));
      return;
    }
    if (me !== turn) return;
  }
  const { first, second } = p.result, list = guesses(first?.car_found === false ? [] : first?.candidates || []), other = guesses(second?.candidates || []), why = doubt(list, other);
  if (list.length && other[0] && !list.some((x) => x.key === other[0].key)) list.push(other[0]);
  let sel = 0;
  const share = async () => {
    const f = new File([p.photo], 'carro.jpg', { type: 'image/jpeg' });
    try { if (!navigator.canShare?.({ files: [f] })) throw 0; await navigator.share({ files: [f] }); }
    catch (e) { if (e?.name === 'AbortError') return; const a = Object.assign(document.createElement('a'), { href: src(p), download: 'carro.jpg' }); a.click(); toast('Guardei a foto nas Transferências. Abre-a no Google Lens.'); }
  };
  const ask = `<button id="lens"${why ? ' class="btn k"' : ' class="btn quiet"'}>Pedir segunda opinião</button>`;
  const draw = () => {
    view.innerHTML = head + (why ? `<div class="warn"><h3>Não tenho a certeza</h3><p>${esc(why)} Confirma antes de o estacionares.</p>${ask}<small style="display:block;margin-top:10px">Escolhe a app Google ou o Lens no menu que abre.</small></div>` : '') +
      (list.length ? `<div role="radiogroup" aria-label="Palpites" class="stack">${list.map((c, i) => `<button class="pick" role="radio" aria-checked="${i === sel}" data-i="${i}"><b>${esc(c.cat ? full(c.cat.make, c.cat.name) : full(c.make, c.model))}</b><span>${+c.confidence || 0}%</span><small>${esc([c.version, c.generation, c.year_from && `${c.year_from} a ${c.year_to}`, c.cat ? '' : 'fora do catálogo'].filter(Boolean).join(' · '))}</small></button>`).join('')}</div>` : '<p>Não reconheci nenhum carro nesta foto.</p>') +
      `<div class="stack">${list.length ? '<button id="ok" class="btn y big">É este. Abrir o portão</button>' : ''}<button id="hand" class="btn">É outro modelo</button>${why ? '' : ask}<button id="rm" class="btn quiet danger">Apagar foto</button></div>`;
    view.querySelectorAll('[data-i]').forEach((b) => b.onclick = () => { sel = +b.dataset.i; const y = scrollY; draw(); scrollTo(0, y); $(`[data-i="${sel}"]`).focus({ preventScroll: true }); });
    $('#lens').onclick = share; $('#rm').onclick = remove;
    $('#hand').onclick = () => picker(head, (m) => save(p, m, null, why), draw);
    if ($('#ok')) $('#ok').onclick = (e) => { e.target.disabled = true; const c = list[sel]; save(p, { key: c.key, make: c.cat?.make || c.make, model: c.cat?.name || c.model }, c.year_from ? { color: first.color, fuel_visible: first.fuel_visible, ...c } : null, why); };
  };
  draw();
}
const pos = (v) => (Number.isFinite(+v) && +v > 0 ? Math.round(+v) : 0);
const range = (a, b) => { a = pos(a); b = pos(b); return a && b && a > b ? [b, a] : [a || b, b || a]; };
function facts(d) {
  const [yearFrom, yearTo] = range(d?.year_from, d?.year_to), [powerMin, powerMax] = range(d?.power_min_cv, d?.power_max_cv), [priceMin, priceMax] = range(d?.price_min_eur, d?.price_max_eur), t = (s, n = 80) => String(s || '').trim().slice(0, n);
  return { generation: t(d?.generation), version: t(d?.version), color: t(d?.color), fuel: t(d?.fuel_visible), body: t(d?.body), engines: t(d?.engines, 300), yearFrom, yearTo, powerMin, powerMax, priceMin, priceMax, priceAt: priceMin ? Date.now() : 0, aiRarity: pos(d?.rarity) };
}
async function save(p, m, d, why) {
  const me = ++turn;
  document.body.classList.add('on-stage'); scrollTo(0, 0);
  view.innerHTML = `<section class="stage enter">${BG}<div class="door"><p role="status"><span class="spin"></span><span id="say">A abrir o portão…</span></p></div></section>`;
  const st = $('.stage'); paint(st, null, 1);
  // O recorte começou quando a foto foi tirada; aqui só se espera que acabe
  const cutting = Promise.race([cutLater(p, 'pending'), new Promise((r) => setTimeout(r, 30000))]);
  if (!d) {
    $('#say').textContent = 'A preencher a ficha…';
    try { d = await details(m.make, m.model, p.photo); } catch { toast('Ficou sem detalhes. Podes pedi-los mais tarde na ficha.'); }
  }
  if (me === turn && !p.cut && !p.cutTried) $('#say').textContent = 'A tirar o carro da fotografia…';
  await cutting;
  const f = { id: p.id, at: p.at, photo: p.photo, cut: p.cut || null, tint: p.tint || [0, 0], cutTried: !!p.cutTried, ...m, ...facts(d), confidence: pos(d?.confidence), doubt: why };
  const before = cards.find((c) => c.key === f.key), was = before?.rarity || 0, vers = before?.versions.length || 0;
  try { await put('finds', f); await del('pending', p.id); cuts.delete(p.id); } catch { toast('Não consegui guardar. O telemóvel pode estar sem espaço.'); return route(); }
  await refresh();
  if (!f.cutTried) cutLater(f, 'finds');
  if (me !== turn) return;
  const c = cards.find((x) => x.key === f.key), b = c.cat && BRANDS.find((x) => x.make === c.cat.make), n = b ? b.models.filter((x) => cards.some((y) => y.key === x.key)).length : 0, left = b ? b.models.length - n : 0;
  current = c.key;
  const title = !before ? (c.cat ? 'Acabou de entrar' : 'Descoberta especial') : c.rarity > was ? 'Subiu de raridade!' : c.versions.length > vers ? 'Nova versão!' : 'Já cá tinhas um';
  const say = !c.cat ? 'Não está no catálogo, mas tem lugar no teu stand.' : before ? `É a ${c.finds.length}.ª vez que apanhas este modelo.` : left ? `É o teu ${n}.º ${b.make}. ${left === 1 ? 'Falta 1' : `Faltam ${left}`} para encheres o piso.` : `Encheste o piso da ${b.make}!`;
  const r = rarityOf(f); paint(st, f, r); themeOf(st);
  st.insertAdjacentHTML('beforeend', `<div class="bar"><span>${title}</span><span class="sp"></span>${hasCut(f) ? '<button id="cut" class="btn" style="width:auto;min-height:46px;font-size:15px;padding:8px 16px">Acertar o recorte</button>' : ''}</div><div class="make">${esc(makeOf(c))}${f.version ? `<span class="chip v">${esc(f.version)}</span>` : ''}${c.classic ? '<span class="chip">Clássico</span>' : ''}</div><h1 class="name">${esc(nameOf(c))}</h1><div class="car${hasCut(f) ? '' : ' photo'}">${carImg(f, `${makeOf(c)} ${nameOf(c)}`)}</div><div class="facts">${factsRow(f, r)}</div><p class="say">${esc(say)}</p><div style="display:grid;grid-template-columns:1fr 1.4fr;gap:12px"><a class="btn" href="${link(c)}">Ver ficha</a><a class="btn w" href="#">Estacionar</a></div>`);
  if ($('#cut')) $('#cut').onclick = () => trim(f);
  fit($('.name')); horizon(st);
  await $('.car img').decode?.().catch(() => {});
  requestAnimationFrame(() => $('.door')?.classList.add('up'));
  setTimeout(() => $('.door.up')?.remove(), 1400);
}
function picker(head, done, back) {
  view.innerHTML = head + `<label>Procura a marca ou o modelo<input id="q" autocomplete="off" placeholder="Ex.: Renault Clio"></label><div class="res" id="res"></div><button id="back" class="btn quiet">Voltar</button>`;
  const show = () => {
    const q = norm($('#q').value).split(' ').filter(Boolean), raw = $('#q').value.trim();
    const hit = q.length ? MODELS.filter((m) => q.every((w) => (norm(m.make) + ' ' + m.names.join(' ')).includes(w))).slice(0, 30) : [];
    $('#res').innerHTML = hit.map((m) => `<button data-k="${esc(m.key)}">${esc(full(m.make, m.name))}</button>`).join('') + (raw.includes(' ') && raw.length > 3 ? `<button id="free">Não está na lista: usar “${esc(raw)}”</button>` : '');
    $('#res').querySelectorAll('[data-k]').forEach((b) => b.onclick = () => { const m = BY_KEY.get(b.dataset.k); done({ key: m.key, make: m.make, model: m.name }); });
    if ($('#free')) $('#free').onclick = () => {
      // Marcas com duas palavras ("Alfa Romeo") antes das de uma
      const known = BRANDS.find((b) => norm(raw).startsWith(b.id + ' ')), cut = known ? known.make.split(/[ -]/).length : 1, w = raw.split(/[ -]+/);
      const make = known?.make || w[0], model = w.slice(cut).join(' ').slice(0, 60), cat = findModel(make, model);
      done({ key: cat?.key || keyOf(make, model), make: cat?.make || make, model: cat?.name || model });
    };
  };
  $('#q').oninput = show; $('#back').onclick = back; $('#q').focus();
}

/* ---------- Ficha ---------- */
function card(key, fid) {
  const c = cards.find((x) => x.key === key); if (!c) return go('');
  document.body.classList.add('on-stage'); current = key;
  const f = c.finds.find((x) => x.id === fid) || face(c), r = rarityOf(f), name = full(makeOf(c), nameOf(c));
  const rows = [['Preço estimado', span(f.priceMin, f.priceMax, ' €')], ['Cor', f.color], ['Geração', f.generation], ['Carroçaria', f.body], ['Anos', f.yearFrom && (f.yearFrom === f.yearTo ? f.yearFrom : `${f.yearFrom} a ${f.yearTo}`)], ['Potência', span(f.powerMin, f.powerMax, ' cv')], ['Motores', f.engines], ['Combustível', f.fuel], ['Encontrado', date(f.at)]].filter((x) => x[1]);
  view.innerHTML = `<section class="stage card">${BG}<div class="bar">${back('')}<span class="sp"></span>${c.cat ? `<a class="pill" href="#piso/${encodeURIComponent(norm(c.cat.make))}">Piso ${esc(c.cat.make)}</a>` : ''}</div><div class="make">${esc(makeOf(c))}${chips(c)}</div><h1 class="name">${esc(nameOf(c))}</h1><div class="car${hasCut(f) ? '' : ' photo'}" style="cursor:default">${carImg(f, name)}</div><div class="facts">${factsRow(f, r)}</div></section><div class="sheet">` +
    (c.finds.length > 1 ? `<div class="shots">${c.finds.toReversed().map((x) => `<button data-f="${x.id}" aria-pressed="${x === f}" aria-label="Foto de ${date(x.at)}"><img src="${src(x)}" alt="" loading="lazy"></button>`).join('')}</div>` : '') +
    `<dl>${rows.map(([a, b]) => `<dt>${a}</dt><dd>${esc(b)}</dd>`).join('')}</dl><p class="mut">Os dados são estimativas da IA a partir da foto${f.priceAt ? `, feitas em ${date(f.priceAt)}` : ''}. O preço é o de um usado normal em Portugal, não o deste carro.</p><div class="stack"><button id="edit" class="btn w">Corrigir dados</button><button id="cut" class="btn">Acertar o recorte</button><button id="est" class="btn">${f.priceMin ? 'Estimar outra vez' : 'Pedir detalhes à IA'}</button><button id="rm" class="btn quiet danger">Apagar este scan</button></div></div>`;
  const st = $('.stage'); for (const e of [st, $('.sheet')]) paint(e, f, r); $('.sheet').style.setProperty('--low', 'oklch(.3 calc(var(--c)*.75) var(--h))');
  themeOf(st); fit($('.name')); horizon(st);
  view.querySelectorAll('[data-f]').forEach((b) => b.onclick = () => card(key, b.dataset.f));
  $('#edit').onclick = () => edit(f); $('#cut').onclick = () => trim(f);
  $('#est').onclick = async (e) => {
    const me = turn; e.target.disabled = true; e.target.textContent = 'A perguntar…';
    try { Object.assign(f, facts(await details(f.make, f.model, f.photo))); await put('finds', f); await refresh(); toast('Ficha atualizada.'); } catch (x) { toast(x.message); }
    if (me === turn) card(key, f.id);
  };
  let armed; $('#rm').onclick = async (e) => {
    if (!armed) { armed = true; e.target.textContent = 'Toca outra vez para apagar'; setTimeout(() => { armed = false; if (e.target.isConnected) e.target.textContent = 'Apagar este scan'; }, 4000); return; }
    await del('finds', f.id); forget(f.id); await refresh(); toast('Scan apagado.'); cards.some((x) => x.key === key) ? card(key) : go('');
  };
}
function edit(f) {
  document.body.classList.remove('on-stage'); themeOf(); scrollTo(0, 0);
  const head = top('Corrigir dados', link(f).slice(1)) + '<div class="body" style="padding-bottom:32px">';
  view.innerHTML = head + `<label>Modelo<button id="model" class="btn">${esc(full(f.make, f.model))}</button></label><form id="fm"><div class="two"><label>Ano, desde<input id="y1" inputmode="numeric" value="${f.yearFrom || ''}"></label><label>até<input id="y2" inputmode="numeric" value="${f.yearTo || ''}"></label></div><p class="mut">Se souberes o ano certo, escreve-o nos dois. Com 30 anos ou mais, o carro ganha o selo de clássico.</p><label>Versão<input id="ve" maxlength="60" value="${esc(f.version)}" placeholder="Ex.: GTI"></label><label>Cor<input id="co" maxlength="40" value="${esc(f.color)}"></label><div class="stack"><button class="btn y">Guardar</button><button type="button" id="no" class="btn quiet">Cancelar</button></div></form>`;
  $('#no').onclick = () => card(f.key, f.id);
  $('#model').onclick = () => picker(head, async (m) => { Object.assign(f, m); await put('finds', f); await refresh(); history.replaceState(null, '', link(f)); card(f.key, f.id); toast('Modelo corrigido. Usa “Estimar outra vez” para atualizar a ficha.'); }, () => edit(f));
  $('#fm').onsubmit = async (e) => {
    e.preventDefault();
    const max = new Date().getFullYear() + 1, ys = ['#y1', '#y2'].map((s) => $(s).value.trim());
    if (ys.some((y) => y && !(/^\d{4}$/.test(y) && y >= 1885 && y <= max))) return toast(`Escreve o ano com quatro algarismos, entre 1885 e ${max}.`);
    [f.yearFrom, f.yearTo] = range(...ys); f.version = $('#ve').value.trim(); f.color = $('#co').value.trim();
    await put('finds', f); await refresh(); toast('Guardado.'); card(f.key, f.id);
  };
}


// Apagar com o dedo o que não é o carro
async function trim(f) {
  const me = ++turn;
  view.innerHTML = `<section class="stage">${BG}<div class="bar"><button class="ico" id="no" aria-label="Voltar">${BACK}</button><span class="sp"></span><button class="btn" id="undo" style="width:auto;min-height:46px;font-size:16px" disabled>Desfazer</button></div><p class="tip" style="margin:12px 0 0">Passa o dedo por cima do que não é o carro.</p><div class="pad"><span class="spin"></span></div><label style="color:#fff;margin:0 0 8px">Tamanho da borracha<input id="size" type="range" min="2" max="16" value="6" style="padding:0;border:0;background:none;accent-color:#fff"></label><div style="display:grid;grid-template-columns:1fr 1fr;gap:12px"><button class="btn" id="redo">Recomeçar</button><button class="btn w" id="ok" disabled>Guardar</button></div><button class="btn quiet" id="photo">${f.usePhoto ? 'Usar o recorte' : 'Usar a foto inteira'}</button></section>`;
  scrollTo(0, 0); paint($('.stage'), f, rarityOf(f)); $('.stage').style.setProperty('--hz', '62%');
  const leave = () => { turn++; history.replaceState(null, '', link(f)); card(f.key, f.id); };
  const keep = async (x) => { Object.assign(f, x); await put('finds', f); await refresh(); toast('Guardado.'); leave(); };
  $('#no').onclick = leave;
  $('#photo').onclick = () => keep({ usePhoto: !f.usePhoto });
  const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }), past = [];
  const load = async (fresh) => {
    let cut = f.cut;
    if (fresh || !cut) { $('.pad').innerHTML = '<span class="spin"></span>'; $('#ok').disabled = true; try { cut = (await cutOut(f.photo))?.cut; } catch { cut = null; } }
    if (me !== turn) return;
    if (!cut) { $('.pad').innerHTML = '<p>Não consegui separar o carro nesta foto. Usa a foto inteira.</p>'; return; }
    const b = await createImageBitmap(cut); if (me !== turn) return;
    c.width = b.width; c.height = b.height; g.drawImage(b, 0, 0); past.length = 0; $('#undo').disabled = true; $('.pad').replaceChildren(c); $('#ok').disabled = false;
  };
  $('#redo').onclick = () => load(true);
  $('#undo').onclick = () => { if (past.length) g.putImageData(past.pop(), 0, 0); $('#undo').disabled = !past.length; };
  let last = null;
  const at = (e) => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * c.width, (e.clientY - r.top) / r.height * c.height]; };
  const rub = (p) => { g.save(); g.globalCompositeOperation = 'destination-out'; g.lineCap = 'round'; g.lineWidth = c.width * $('#size').value / 100; g.beginPath(); g.moveTo(...last); g.lineTo(p[0] + 0.01, p[1]); g.stroke(); g.restore(); last = p; };
  c.onpointerdown = (e) => { c.setPointerCapture(e.pointerId); past.push(g.getImageData(0, 0, c.width, c.height)); if (past.length > 10) past.shift(); $('#undo').disabled = false; last = at(e); rub(last); };
  c.onpointermove = (e) => { if (last) rub(at(e)); };
  c.onpointerup = c.onpointercancel = () => { last = null; };
  $('#ok').onclick = async () => {
    const d = g.getImageData(0, 0, c.width, c.height).data; let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0;
    for (let y = 0; y < c.height; y += 2) for (let x = 0; x < c.width; x += 2) if (d[(y * c.width + x) * 4 + 3] > 40) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + 2); y1 = Math.max(y1, y + 2); }
    if (x1 - x0 < 40 || y1 - y0 < 20) return toast('Apagaste o carro todo. Usa Desfazer.');
    const o = Object.assign(document.createElement('canvas'), { width: x1 - x0, height: y1 - y0 }); o.getContext('2d').drawImage(c, -x0, -y0);
    await keep({ cut: await toBlob(o), tint: tintOf(o), cutTried: true, usePhoto: false });
  };
  load(false);
}

/* ---------- Definições ---------- */
function settings() {
  const key = conf.get('key'), model = conf.get('model') || DEFAULT_MODEL, b = +conf.get('backup');
  view.innerHTML = top('Definições', '') +
    `<div class="body" style="padding-bottom:32px"><h2 style="margin-top:0">Chave do Gemini</h2><p>Cria uma chave gratuita no <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">Google AI Studio</a>, sem associar cartão. Fica só neste telemóvel e nunca entra na cópia de segurança.</p><label>Chave<input id="key" type="password" autocomplete="off" spellcheck="false" value="${esc(key)}"></label><label>Modelo de IA<select id="model"><option>${esc(model)}</option></select></label><button id="check" class="btn y">Verificar e guardar</button>
    <h2>Cópia de segurança</h2><p>O teu stand vive só neste telemóvel. Guarda uma cópia de vez em quando, por exemplo no Google Drive.</p><p class="mut">${b ? 'Última cópia: ' + date(b) : 'Ainda não fizeste nenhuma cópia.'}</p><div class="stack"><button id="exp" class="btn k"${finds.length + pending.length ? '' : ' disabled'}>Guardar cópia</button><button id="imp" class="btn">Recuperar de uma cópia</button><input id="file" type="file" hidden></div>
    <h2>Privacidade</h2><p>As caras e as matrículas são tapadas no telemóvel, antes de a foto ser guardada ou enviada. A foto tapada vai para a Google, que no plano gratuito a pode usar para melhorar os seus produtos.</p><p id="det" class="mut">A verificar o detetor…</p>
    <h2>Apagar</h2><button id="wipe" class="btn danger">Apagar todos os carros</button></div>`;
  $('#model').onchange = (e) => conf.set('model', e.target.value);
  $('#check').onclick = async (e) => {
    const k = $('#key').value.trim(), btn = e.target; if (!k) { conf.set('key', ''); return toast('Chave removida.'); }
    btn.disabled = true; btn.textContent = 'A verificar…';
    try {
      const ms = await listModels(k); if (!ms.length) throw new Error('A chave funciona, mas não há modelos Flash disponíveis.');
      const pick = ms.includes(conf.get('model')) ? conf.get('model') : ms.includes(DEFAULT_MODEL) ? DEFAULT_MODEL : ms[0];
      conf.set('key', k); conf.set('model', pick); toast('Chave guardada. Está tudo pronto.');
      if ($('#model')) { $('#model').innerHTML = ms.map((m) => `<option>${esc(m)}</option>`).join(''); $('#model').value = pick; }
    } catch (x) { toast(x.message); }
    btn.disabled = false; btn.textContent = 'Verificar e guardar';
  };
  $('#exp').onclick = async (e) => {
    const btn = e.target; btn.disabled = true;
    try {
      const blob = await exportAll((i, n) => { btn.textContent = `A preparar ${i} de ${n}…`; }), d = new Date(), u = URL.createObjectURL(blob);
      Object.assign(document.createElement('a'), { href: u, download: `carscan-copia-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.json` }).click();
      setTimeout(() => URL.revokeObjectURL(u), 60000); conf.set('backup', String(Date.now())); toast('Cópia guardada nas Transferências.');
    } catch { toast('Não consegui criar a cópia.'); }
    btn.disabled = false; btn.textContent = 'Guardar cópia';
  };
  $('#imp').onclick = () => $('#file').click();
  $('#file').onchange = async (e) => {
    const f = e.target.files[0]; if (!f) return; e.target.value = ''; $('#imp').disabled = true; $('#imp').textContent = 'A recuperar…';
    try { const r = await importAll(f); toast(`Recuperei ${many(r.n, 'scan', 'scans')}.${r.bad ? ` ${many(r.bad, 'linha danificada ignorada', 'linhas danificadas ignoradas')}.` : ''}`); } catch (x) { toast(x.message || 'Não consegui ler a cópia.'); }
    forgetAll(); await refresh(); cutOld(); if (location.hash === '#definicoes') settings();
  };
  let armed; $('#wipe').onclick = async (e) => {
    if (!armed) { armed = true; e.target.textContent = 'Toca outra vez: apaga tudo, sem volta'; setTimeout(() => { armed = false; if (e.target.isConnected) e.target.textContent = 'Apagar todos os carros'; }, 5000); return; }
    await wipe(); forgetAll(); await refresh(); toast('Stand apagado.'); settings();
  };
  warmUp().then(() => { if ($('#det')) $('#det').textContent = 'Detetor pronto. A descarregar o recorte dos carros…'; return warmCut(); }).then(() => 'Detetor e recorte prontos, mesmo sem internet.', () => 'Falta descarregar o detetor ou o recorte. Liga-te à internet e volta aqui.').then((t) => { if ($('#det')) $('#det').textContent = t; });
}

/* ---------- Navegação ---------- */
function route() {
  turn++; stopCam(); document.body.classList.remove('on-stage'); themeOf();
  let [page, arg] = location.hash.slice(1).split('/'); try { arg = decodeURIComponent(arg || ''); } catch { arg = ''; }
  ({ parque: park, caderneta: park, piso: () => floor(arg), marca: () => floor(arg), fila: queue, scan, foto: () => photo(arg), carro: () => card(arg), carta: () => card(arg), definicoes: settings }[page] || garage)();
  scrollTo(0, 0);
}
addEventListener('hashchange', route);
addEventListener('resize', () => { const s = $('.stage'), n = $('.stage .name'); if (s) { if (n && cards.length) fit(n); horizon(s); } });
document.addEventListener('visibilitychange', () => { if (location.hash !== '#scan') return; if (document.hidden) { if (stream) { stopCam(); view.dataset.paused = 1; } } else if (view.dataset.paused) { delete view.dataset.paused; route(); } });
try { await refresh(); route(); } catch (e) { console.error(e); view.innerHTML = '<div class="body"><h2>Não consigo abrir o stand</h2><p>O Chrome está a bloquear o armazenamento deste site. Sai do modo anónimo ou liberta espaço, e volta a abrir a app.</p></div>'; }
const start = () => setTimeout(() => warmUp().then(warmCut).then(cutOld).catch(() => {}), 1500);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(start, start); else start();
