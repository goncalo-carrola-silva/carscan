import { BRANDS, MODELS, BY_KEY, RARITY, norm } from './catalog.js';
import { PICTURES, pictureUrl, sourceUrl } from './pictures.js';
import { spares, findModel, guesses, doubt, rarityOf, toCards, keyOf, share } from './match.js';
import { all, put, del, wipe, conf, exportAll, importAll } from './db.js';
import { identify, details, listModels, DEFAULT_MODEL } from './ai.js';
import { warmUp, findFaces, hide } from './blur.js';
import { AVATARS, avatar, getProfile, setProfile, portrait } from './profile.js';
import { play, tierOf, colorToEnglish, daysLeft } from './game.js';

const $ = (s, r = document) => r.querySelector(s), view = $('#view');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const eur = (n) => n.toLocaleString('en-GB');
const date = (t) => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const many = (n, one, more) => `${n} ${n === 1 ? one : more}`;
const link = (c) => '#carro/' + encodeURIComponent(c.key);
const full = (make, model) => ((' ' + norm(model) + ' ').includes(' ' + norm(make) + ' ') ? model : `${make} ${model}`);
const nameOf = (c) => c.cat?.name || c.model, makeOf = (c) => c.cat?.make || c.make;
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
let finds = [], pending = [], cards = [], game = play([]);
const refresh = async () => { [finds, pending] = await Promise.all([all('finds'), all('pending')]); finds.sort((a, b) => b.at - a.at); pending.sort((a, b) => b.at - a.at); cards = toCards(finds); game = play(finds); };
let tt; const toast = (t) => { const e = $('#toast'); e.textContent = t; e.className = 'on'; clearTimeout(tt); tt = setTimeout(() => e.className = '', 4500); };
const go = (h) => { if (location.hash === '#' + h) route(); else location.hash = h; };

// Endereços das imagens, reaproveitados entre ecrãs
const urls = new Map();
const urlOf = (k, blob) => { const u = urls.get(k); if (u?.blob === blob) return u.url; if (u) URL.revokeObjectURL(u.url); const url = URL.createObjectURL(blob); urls.set(k, { blob, url }); return url; };
const src = (f) => urlOf(f.id, f.photo);
// Miniaturas para as listas: abrir dezenas de fotos inteiras deixava a app lenta
const small = (f) => (f.thumb ? urlOf(f.id + ':t', f.thumb) : src(f));
async function shrink(blob, w = 360) {
  const b = await createImageBitmap(blob, { resizeWidth: w, resizeQuality: 'medium' }).catch(() => createImageBitmap(blob)), k = Math.min(1, w / b.width);
  const c = Object.assign(document.createElement('canvas'), { width: Math.round(b.width * k), height: Math.round(b.height * k) });
  c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); b.close();
  return new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.8));
}
const forget = (i) => { for (const k of [i, i + ':t']) if (urls.has(k)) { URL.revokeObjectURL(urls.get(k).url); urls.delete(k); } };
const forgetAll = () => { urls.forEach((u) => URL.revokeObjectURL(u.url)); urls.clear(); };
// O scan que representa a carta: o que tem a foto guardada
const face = (c) => c.finds.findLast((f) => f.photo) || c.finds.at(-1);
// Uma foto por modelo: larga a foto dos outros scans, mas não os scans
async function strip(f) { delete f.photo; delete f.thumb; await put('finds', f); forget(f.id); }
async function keepOnly(f) { for (const x of finds) if (x.key === f.key && x.id !== f.id && x.photo) await strip(x).catch(() => {}); }

const SHAPES = {
  h: 'M6 38c0-9 5-12 16-14L38 11c3-2 6-3 11-3h29c6 0 9 2 12 7l6 11c4 2 5 5 5 12z',
  s: 'M4 39c0-8 4-11 18-13l17-11c4-3 8-4 14-4h14c7 0 11 2 16 6l11 9c12 1 15 4 15 10v3z',
  u: 'M6 38V29c0-4 4-6 16-8L36 8c2-2 5-3 9-3h42c5 0 8 2 10 6l5 11c2 3 2 6 2 11v5z',
  c: 'M2 39c0-7 6-10 24-13l18-9c5-3 9-4 14-4 11 0 19 4 28 11 14 1 20 4 20 11v4z',
  v: 'M5 38V27l12-7L31 6c2-2 5-3 9-3h58c5 0 7 3 7 7v28z' };
const shape = (s, cls = '') => `<svg class="${cls}" viewBox="0 0 110 50" aria-hidden="true"><path d="${SHAPES[s] || SHAPES.s}"/><circle cx="26" cy="39" r="8"/><circle cx="84" cy="39" r="8"/></svg>`;
// A imagem fixa do modelo, igual para toda a gente. Sem internet na primeira vez, fica a silhueta
const still = (key, w) => { const u = pictureUrl(key, w), s = BY_KEY.get(key)?.shape || 's'; return u ? `<img src="${esc(u)}" data-shape="${s}" alt="" crossorigin="anonymous" loading="lazy" decoding="async" draggable="false">` : shape(s, 'ref'); };
document.addEventListener('error', (e) => { const s = e.target.dataset?.shape; if (!s) return; if (e.target.src.includes('/500px-')) e.target.src = e.target.src.replace('/500px-', '/250px-'); else e.target.outerHTML = shape(s, 'ref'); }, true);
const thumb = (f) => (f.photo ? `<img src="${small(f)}" alt="" loading="lazy" decoding="async" draggable="false">` : still(f.key));
// No parque e no álbum vai sempre a imagem do modelo. Só os carros fora da lista, que não têm uma, mostram a foto
const sticker = (c) => (c.cat ? still(c.key) : thumb(face(c)));
const ic = (d) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const BACK = ic('<path d="M15 5l-7 7 7 7"/>'), CAM = ic('<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.4"/>'), GRID = ic('<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>'), GEAR = ic('<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/>');
const back = (h) => `<a class="ico" href="#${h}" aria-label="Back">${BACK}</a>`;
const top = (t, from = '', n = '', extra = '') => `<header class="head"><div class="bar">${back(from)}<span class="sp"></span><a class="ico" href="#definicoes" aria-label="Settings">${GEAR}</a></div><div class="t"><h1>${esc(t)}</h1>${n ? `<div class="n">${n}</div>` : ''}</div>${extra}</header>`;
const tally = (n, t) => `${share(n, t)}<small>${n}/${t}</small>`;
const dock = `<div class="dock"><a class="btn catch big" href="#scan">${CAM}Catch a car</a></div>`;

/* ---------- O stand ---------- */
function fit(h) {
  h.classList.remove('two-l'); h.style.fontSize = '';
  const box = h.parentElement.clientWidth - 40, w = h.scrollWidth, size = parseFloat(getComputedStyle(h).fontSize);
  if (w <= box + 6) return;
  const s = size * box / w;
  if (s >= 60 || !/[\s-]/.test(h.textContent.trim())) h.style.fontSize = Math.max(34, s) + 'px';
  else { h.classList.add('two-l'); let z = 72; do h.style.fontSize = z + 'px'; while (h.scrollWidth > box + 6 && (z -= 4) > 34); }
}
// O horizonte acompanha o carro, seja qual for a altura do ecrã
const horizon = (st) => { const c = $('.car', st), b = st.matches('.home') && $('.btn', st); if (b) st.style.setProperty('--hz', b.offsetTop + 12 + $('.floor', st).offsetHeight + 'px'); if (c) st.style.setProperty('--hz', c.offsetTop + c.offsetHeight * 0.8 + 'px'); };
const span = (a, b, u = '') => (a ? u + (a === b ? eur(a) : `${eur(a)}–${eur(b)}`) : '')
// A IA responde em cavalos métricos (cv); em inglês mostra-se em hp
const hp = (cv) => Math.round(cv * 0.98632);
const years = (f) => (!f.yearFrom ? '' : f.yearTo >= new Date().getFullYear() ? f.yearFrom + '+' : f.yearFrom === f.yearTo ? String(f.yearTo) : `${f.yearFrom}–${String(f.yearTo).slice(f.yearFrom.toString().slice(0, 2) === f.yearTo.toString().slice(0, 2) ? 2 : 0)}`);
const factsRow = (f, r) => [[f.powerMax ? `${hp(f.powerMax)} hp` : '', f.powerMin === f.powerMax ? 'power' : 'max power'], [years(f), 'year'], [RARITY[r], 'rarity']].filter((x) => x[0]).map(([a, b]) => `<div><b>${esc(a)}</b><span>${b}</span></div>`).join('');
const chips = (c) => c.versions.slice(0, 2).map((v) => `<span class="chip v">${esc(v)}</span>`).join('') + (c.classic ? '<span class="chip">Classic</span>' : '') + `<span class="chip ${tierClass(c)}">${tierOf(c.finds.length).name}${c.finds.length > 1 ? ' ×' + c.finds.length : ''}</span>`;
const carImg = (f, alt) => (f.photo ? `<img src="${src(f)}" alt="${esc(alt)}" draggable="false">` : still(f.key, 500));
const tierClass = (c) => 't' + tierOf(c.finds.length).i;
const pct = (a, b) => Math.min(100, a / b * 100) + '%';
const badge = () => { const p = getProfile(); return `<a class="lv" href="#perfil" aria-label="${p ? `${esc(p.name)}, level ${game.level}, ${game.title}. Open your profile` : 'Create your profile'}">${avatar(p ? p.avatar : 0)}<span class="tx"><b>${esc(p?.name || 'Create your profile')}</b><small>Level ${game.level}, ${game.title}</small><i style="--v:${pct(game.xp - game.from, game.to - game.from)}"></i></span></a>`; };
const BG = '<div class="low"></div><div class="floor"></div>';

/* ---------- Entrada ---------- */
function home() {
  document.body.classList.add('on-stage');
  // Uma só linha de aviso: primeiro o que bloqueia, depois a missão mais perto do fim
  const quest = game.missions.filter((m) => !m.done).sort((a, b) => b.n / b.goal - a.n / a.goal)[0], unsaved = finds.filter((f) => f.at > (+conf.get('backup') || 0)).length;
  const [to, text, side] = !conf.get('key') ? ['definicoes', 'Gemini key missing', 'Add'] : pending.length ? ['fila', `${many(pending.length, 'photo', 'photos')} to identify`, 'View'] : unsaved >= 15 ? ['definicoes', `${unsaved} scans not backed up`, 'Save'] : quest ? ['jogo', quest.text, `${quest.n}/${quest.goal}`] : ['jogo', 'All missions done this week', ''];
  const brands = new Set(cards.map((c) => c.key.split('|')[0])).size, park_ = cards.filter((c) => c.cat).length, done = game.missions.filter((m) => m.done).length, won = game.awards.filter((a) => a.done).length;
  const last = cards.filter((c) => face(c).photo).sort((a, b) => b.last - a.last).slice(0, 3);
  const spot = (href, title, sub, art) => `<a class="spot" href="#${href}"><div class="art">${art}</div><b>${title}</b><span>${sub}</span></a>`;
  view.innerHTML = `<section class="stage home">${BG}<div class="bar">${badge()}<span class="sp"></span><a class="ico" href="#definicoes" aria-label="Settings">${GEAR}</a></div><h1 class="name">Sunset <span>Garage</span></h1>
    <a class="btn catch big" href="#scan">${CAM}Catch a car</a>
    <nav class="spots" aria-label="Features">${
    spot('stand', 'Showroom', cards.length ? many(cards.length, 'car', 'cars') : 'Still empty', last.length ? `<div class="fan">${last.map((c) => `<img src="${small(face(c))}" alt="">`).reverse().join('')}</div>` : shape('c', 'silh'))}${
    spot('parque', 'Car park', `${park_} of ${MODELS.length}, ${share(park_, MODELS.length)}`, `<div class="lots">${BRANDS.map((b, i) => `<i${i < brands ? ' class="on"' : ''}></i>`).join('')}</div>`)}${
    spot('jogo', 'Missions', `${done} of ${game.missions.length} this week`, `<div class="mini">${game.missions.map((m) => `<i style="--v:${pct(m.n, m.goal)}"></i>`).join('')}</div>`)}${
    spot('conquistas', 'Achievements', `${won} of ${game.awards.length}`, wheel(won, won ? 't2' : 't1'))}</nav>
    <a class="quest" href="#${to}"><span>${esc(text)}</span><b>${side}</b></a></section>`;
  const st = $('.stage'); horizon(st); document.fonts?.ready.then(() => { if (st.isConnected) horizon(st); });
}

let current = '';
function garage() {
  document.body.classList.add('on-stage');
  const bar = (t) => `<div class="bar">${back('')}<span>${t}</span><span class="sp"></span><a class="ico" href="#parque" aria-label="View the car park, by brand">${GRID}</a></div>`;
  const shoot = `<a class="btn catch big" href="#scan">${CAM}Catch a car</a>`;
  if (!cards.length) {
    view.innerHTML = `<section class="stage">${BG}${bar('Showroom')}<h1 class="name two-l" style="font-size:84px;margin-top:18px">A car is missing here</h1><div class="car none">${shape('c', 'silh')}</div><p class="say">Photograph a car on the street and it gets parked here.</p>${shoot}</section>`;
    const st = $('.stage'); horizon(st); return;
  }
  const list = [...cards].sort((a, b) => b.last - a.last); let i = Math.max(0, list.findIndex((c) => c.key === current));
  view.innerHTML = `<section class="stage" aria-roledescription="carousel">${BG}${bar(many(cards.length, 'car in the showroom', 'cars in the showroom'))}<div class="make"></div><h1 class="name"></h1><button class="car"></button><div class="facts"></div><div class="strip">${list.map((c, n) => `<button data-n="${n}" aria-label="${esc(makeOf(c) + ' ' + nameOf(c))}">${thumb(face(c))}</button>`).join('')}</div>${shoot}</section>`;
  const st = $('.stage'), car = $('.car'), thumbs = [...view.querySelectorAll('[data-n]')];
  const show = (n, dir) => {
    if (n < 0 || n >= list.length) return;
    i = n; const c = list[i], f = face(c); current = c.key;
    $('.make').innerHTML = esc(makeOf(c)) + chips(c); $('.name').textContent = nameOf(c); fit($('.name'));
    $('.facts').innerHTML = factsRow(f, c.rarity);
    car.className = `car ${tierClass(c)} ${dir > 0 ? 'r' : dir < 0 ? 'l' : ''}`; car.innerHTML = carImg(f, ''); car.setAttribute('aria-label', `View details: ${makeOf(c)} ${nameOf(c)}`);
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
// A raridade do carro apanhado manda sobre a do catálogo (um clássico pode ter subido)
const ofRarity = (r) => { const map = new Map(cards.map((c) => [c.key, c])); return MODELS.map((m) => ({ m, c: map.get(m.key) })).filter((x) => (x.c?.rarity || x.m.rarity) === r); };
function rarityPage(arg) {
  const r = +arg; if (!RARITY[r]) return go('parque');
  const list = ofRarity(r), since = (c) => Math.min(...c.finds.map((f) => f.at));
  const got = [...list.filter((x) => x.c).map((x) => x.c), ...cards.filter((c) => !c.cat && c.rarity === r)].map((c) => ({ c, at: since(c) })).sort((x, y) => x.at - y.at), left = list.filter((x) => !x.c);
  view.innerHTML = top(RARITY[r], 'parque', tally(list.length - left.length, list.length)) + `<div class="body k${r}"><h2 style="margin-top:0">Caught</h2>${got.length ? `<p class="mut">By date of the first catch, oldest first.</p><div class="rows">${got.map(({ c, at }) => `<a href="${link(c)}">${sticker(c)}<span><b>${esc(full(makeOf(c), nameOf(c)))}</b><small>${date(at)}${c.cat ? '' : ', off the list'}</small></span>${STAR.replace('"star"', '"star on"')}</a>`).join('')}</div>` : '<p class="mut">None yet. The first one goes here.</p>'}
    ${left.length ? `<h2>Still to find <small>${left.length}</small></h2><div class="rows miss">${left.map(({ m }) => `<a href="#piso/${encodeURIComponent(m.key.split('|')[0])}"><span class="im">${shape(m.shape)}</span><span><b>${esc(full(m.make, m.name))}</b></span></a>`).join('')}</div>` : ''}</div>${dock}`;
}
function park() {
  const has = new Set(cards.filter((c) => c.cat).map((c) => c.key)), extra = cards.filter((c) => !c.cat), only = conf.get('floors') !== 'all' && has.size > 0;
  const rows = BRANDS.map((b, i) => ({ b, no: i + 1, n: b.models.filter((m) => has.has(m.key)).length }));
  // Abre na última folha vista; da primeira vez, numa marca que já tenha carros
  const open_ = BRANDS.find((b) => b.id === conf.get('page'))?.id || (rows.find((r) => r.n) || rows[0]).b.id;
  view.innerHTML = top('Car park', '', tally(has.size, MODELS.length), `<div style="margin-top:14px">${[1, 2, 3, 4, 5].map((r) => { const t = ofRarity(r), n = t.filter((x) => x.c).length; return `<a class="rr" href="#raridade/${r}" aria-label="${RARITY[r]}, ${n} of ${t.length}, ${share(n, t.length)}. See the list"><span>${RARITY[r]}</span><div><i style="--v:${n / t.length * 100}%;--m:${n ? '4px' : 0}"></i></div><span>${n}/${t.length}</span><span>${share(n, t.length)}</span>${BACK}</a>`; }).join('')}</div>`) +
    `<div class="body"><a class="btn y" style="margin-bottom:18px" href="#piso/${encodeURIComponent(open_)}">Open the album</a><div class="seg"><button data-s="mine" aria-pressed="${only}">With cars (${rows.filter((r) => r.n).length})</button><button data-s="all" aria-pressed="${!only}">All floors</button></div>` +
    rows.filter((r) => !only || r.n).map(({ b, no, n }) => `<a class="floor-row" href="#piso/${encodeURIComponent(b.id)}"><span class="no">${no}</span><b>${esc(b.make)}</b><span class="q">${n}/${b.models.length}<b>${share(n, b.models.length)}</b></span><div class="lots" aria-hidden="true">${b.models.map((m) => `<i${has.has(m.key) ? ' class="on"' : ''}></i>`).join('')}</div></a>`).join('') +
    (extra.length ? `<h2>Off the list</h2><p class="mut">Special finds with no reserved spot.</p><div class="bays">${extra.map((c) => bay(c)).join('')}</div>` : '') + `</div>${dock}`;
  view.querySelectorAll('[data-s]').forEach((b) => b.onclick = () => { conf.set('floors', b.dataset.s); park(); });
}
const bay = (c, sub = true) => `<a class="bay has ${tierClass(c)}" href="${link(c)}">${thumb(face(c))}${sub && !c.cat ? `<small>${esc(makeOf(c))}</small>` : ''}${esc(nameOf(c))}</a>`;
/* ---------- A caderneta: uma folha por marca ---------- */
const STAR = '<svg class="star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.600l2.900 6 6.500.9-4.700 4.600 1.100 6.500L12 17.500l-5.800 3.100 1.100-6.500L2.600 9.500l6.500-.9z"/></svg>';
// Índice das marcas, por cima da folha
function brandIndex(k) {
  const has = new Set(cards.map((c) => c.key)), d = document.createElement('dialog');
  d.className = 'index'; d.setAttribute('aria-labelledby', 'ixt');
  d.innerHTML = `<div class="ixh"><h2 id="ixt">Go to a brand</h2><button class="ico" id="ixc" aria-label="Close">${ic('<path d="M6 6l12 12M18 6L6 18"/>')}</button></div><input id="ixq" type="search" autocomplete="off" placeholder="Search for a brand" aria-label="Search for a brand"><div class="ixl"></div>`;
  view.append(d);
  const draw = () => {
    const q = norm($('#ixq', d).value), hit = BRANDS.map((b, i) => ({ b, i })).filter(({ b }) => norm(b.make).includes(q));
    $('.ixl', d).innerHTML = hit.map(({ b, i }) => { const n = b.models.filter((m) => has.has(m.key)).length; return `<button data-i="${i}" class="${n ? 'has' : ''}"${i === k ? ' aria-current="page"' : ''}><b>${esc(b.make)}</b><span>${n}/${b.models.length}</span></button>`; }).join('') || '<p class="mut">No brand with that name.</p>';
    d.querySelectorAll('[data-i]').forEach((x) => x.onclick = () => { const i = +x.dataset.i; d.close(); if (i !== k) turnTo(BRANDS[i], i > k ? 'next' : 'prev'); });
  };
  draw(); $('#ixq', d).oninput = draw;
  $('#ixq', d).onkeydown = (e) => { if (e.key === 'Enter') $('[data-i]', d)?.click(); };
  $('#ixc', d).onclick = () => d.close(); d.onclick = (e) => { if (e.target === d) d.close(); }; d.onclose = () => d.remove();
  d.showModal(); $('[aria-current]', d)?.scrollIntoView({ block: 'center' });
}
let flip = '';
const turnTo = (b, dir) => { if (!b) return; flip = dir; location.replace('#piso/' + encodeURIComponent(b.id)); };
function leaf(bid) {
  const k = BRANDS.findIndex((x) => x.id === bid), b = BRANDS[k]; if (!b) return go('parque');
  conf.set('page', b.id);
  const map = new Map(cards.map((c) => [c.key, c])), extra = cards.filter((c) => !c.cat && c.key.split('|')[0] === b.id), prev = BRANDS[k - 1], next = BRANDS[k + 1];
  // Um clássico ou uma versão especial pode ter subido a raridade do carro apanhado
  const slots = [...b.models.map((m) => ({ c: map.get(m.key), name: m.name, shape: m.shape, r: map.get(m.key)?.rarity || m.rarity })), ...extra.map((c) => ({ c, name: nameOf(c), r: c.rarity }))];
  const n = b.models.filter((m) => map.has(m.key)).length, rs = [1, 2, 3, 4, 5].filter((r) => slots.some((s) => s.r === r));
  const inner = (s) => `<span class="im">${s.c ? sticker(s.c) : shape(s.shape)}</span>${STAR}<b>${esc(s.name)}</b>`;
  view.innerHTML = `<section class="album"><div class="bar">${back('parque')}<button class="jump" id="jump" aria-haspopup="dialog" aria-label="Page ${k + 1} of ${BRANDS.length}. Go to a brand">Page ${k + 1} of ${BRANDS.length}${BACK}</button><span class="sp"></span><a class="ico" href="#scan" aria-label="Catch a car">${CAM}</a></div>
    <div class="leaf ${flip}"><div class="t"><h1>${esc(b.make)}</h1><div class="n" aria-label="${n} of ${b.models.length} caught, ${share(n, b.models.length)}">${tally(n, b.models.length)}</div></div>
    <ul class="key" aria-label="Frame colours">${rs.map((r) => `<li class="k${r}"><i></i>${RARITY[r]}</li>`).join('')}</ul>
    <div class="stickers">${slots.map((s) => s.c ? `<a class="stk has k${s.r}" href="${link(s.c)}" draggable="false" aria-label="${esc(s.name)}, ${RARITY[s.r]}, caught">${inner(s)}</a>` : `<div class="stk k${s.r}" role="img" aria-label="${esc(s.name)}, ${RARITY[s.r]}, not caught yet">${inner(s)}</div>`).join('')}</div></div></section>
    <div class="dock turn"><button class="btn" id="pv"${prev ? ` aria-label="Previous page: ${esc(prev.make)}"` : ' disabled'}>${prev ? `${BACK}<span>${esc(prev.make)}</span>` : 'First page'}</button><button class="btn fwd" id="nx"${next ? ` aria-label="Next page: ${esc(next.make)}"` : ' disabled'}>${next ? `<span>${esc(next.make)}</span>${BACK}` : 'Last page'}</button></div>`;
  flip = '';
  $('#jump').onclick = () => brandIndex(k);
  $('#pv').onclick = () => turnTo(prev, 'prev'); $('#nx').onclick = () => turnTo(next, 'next');
  const el = $('.leaf'); let from = null, moved = false;
  el.onpointerdown = (e) => { from = [e.clientX, e.clientY]; moved = false; };
  el.onpointercancel = () => { from = null; };
  el.onpointerup = (e) => { if (!from) return; const dx = e.clientX - from[0], dy = e.clientY - from[1]; from = null; if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return; moved = true; turnTo(dx < 0 ? next : prev, dx < 0 ? 'next' : 'prev'); };
  el.addEventListener('click', (e) => { if (moved) { e.preventDefault(); moved = false; } }, true);
}
/* ---------- Nível, missões e conquistas ---------- */
function gamePage() {
  const g = game, left = daysLeft(Date.now()), done = g.awards.filter((a) => a.done).length;
  view.innerHTML = `<header class="head"><div class="bar">${back('')}<span class="sp"></span><a class="ico" href="#parque" aria-label="View the car park, by brand">${GRID}</a></div><div class="rank">${wheel(g.level, 'lvup')}<div><h1>${g.title}</h1><p>${eur(g.xp)} points</p></div></div><div class="xp"><i style="--v:${pct(g.xp - g.from, g.to - g.from)}"></i></div><p class="xpt"><span>Level ${g.level}</span><span>${eur(g.to - g.xp)} to level ${g.level + 1}</span></p></header>
    <div class="body"><h2 style="margin-top:4px">This week’s missions</h2><p class="mut">${left === 1 ? 'They end today.' : `They end in ${left} days.`} Complete all three for ${g.bonus} extra points.</p>${g.missions.map((m) => `<div class="mis${m.done ? ' ok' : ''}"><b>${esc(m.text)}</b><span>${m.done ? 'Done' : `${m.n}/${m.goal}`}</span><div><i style="--v:${pct(m.n, m.goal)}"></i></div><small>+${m.xp} points</small></div>`).join('')}
    <div class="streak"><b>${g.streak}</b><span>${g.streak === 1 ? 'week' : 'weeks'} in a row with scans.${g.streak && !g.thisWeek ? ' Scan a car this week to keep the streak.' : ''}</span></div>
    <h2 id="aw">Achievements <small>${done}/${g.awards.length}</small></h2><div class="aw">${[...g.awards].sort((a, b) => b.done - a.done || b.n / b.goal - a.n / a.goal).map((a) => `<div class="${a.done ? 'on' : ''}">${wheel(a.mark, a.done ? 't2' : 'off')}<b>${esc(a.name)}</b><small>${esc(a.text)}</small><span>${a.done ? `+${a.xp}` : a.goal > 1 ? `${a.n}/${a.goal}` : `worth ${a.xp}`}</span></div>`).join('')}</div>
    <h2>How you earn points</h2><dl class="how">${[1, 2, 3, 4, 5].map((n) => `<dt>New ${RARITY[n].toLowerCase()} model</dt><dd>${[0, 10, 25, 60, 150, 400][n]}</dd>`).join('')}<dt>New brand</dt><dd>20</dd><dt>Classic</dt><dd>30</dd><dt>New version</dt><dd>15</dd><dt>Repeat, on another day</dt><dd>one fifth</dd><dt>Full floor</dt><dd>500</dd></dl><p class="mut">Repeats upgrade the card: Silver on the 3rd catch, Gold on the 6th and Diamond on the 12th.</p></div>${dock}`;
}
function queue() {
  if (!pending.length) return go('');
  view.innerHTML = top('To identify', '') + `<div class="body"><p>Tap a photo to find out which car it is.</p><div class="queue">${pending.map((p) => `<a href="#foto/${p.id}" aria-label="Photo from ${date(p.at)}"><img src="${src(p)}" alt="" loading="lazy"></a>`).join('')}</div></div>${dock}`;
}

/* ---------- Câmara ---------- */
let stream, turn = 0;
const stopCam = () => { stream?.getTracks().forEach((t) => t.stop()); stream = null; };
async function scan() {
  if (!conf.get('key')) toast('You can take photos now, but you need to add the key to identify them.');
  view.innerHTML = `<section class="camv"><div class="bar">${back('')}</div><div class="finder"><video playsinline muted></video><div class="guide"></div></div><p class="tip">Park the whole car inside the lines.</p><div class="zoom" hidden><input type="range" aria-label="Zoom"></div><button class="shutter" aria-label="Take photo" disabled></button></section>`;
  warmUp().catch(() => {}); connect();
  const me = turn, video = $('video'), btn = $('.shutter'), txt = $('.tip');
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error(), { name: 'NotSupported' });
    const s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } } });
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
    txt.textContent = e.name === 'NotAllowedError' ? (IOS ? 'Sunset Garage can’t use the camera. Close the app, open it again and tap Allow when it asks.' : 'Sunset Garage can’t use the camera. Allow it in Chrome’s site permissions, then come back.') : e.name === 'NotFoundError' ? 'No camera found.' : 'The camera didn’t open. Close other apps that may be using it and try again.';
    return;
  }
  btn.onclick = () => {
    // Guarda exatamente a zona 4:3 que se vê no ecrã
    const W = video.videoWidth, H = video.videoHeight, w = Math.min(W, H * 4 / 3), h = w * 3 / 4, k = Math.min(1, 1440 / w);
    const c = Object.assign(document.createElement('canvas'), { width: Math.round(w * k), height: Math.round(h * k) });
    c.getContext('2d').drawImage(video, (W - w) / 2, (H - h) / 2, w, h, 0, 0, c.width, c.height);
    shoot(c, me);
  };
}
// Abre já a ligação à Google, para o pedido não perder tempo com isso
const connect = () => { if (!$('link[rel=preconnect]')) document.head.append(Object.assign(document.createElement('link'), { rel: 'preconnect', href: 'https://generativelanguage.googleapis.com', crossOrigin: 'anonymous' })); };
const clock = { start: 0, faces: 0 };
// Tira a foto, tapa as caras e segue logo para a identificação
async function shoot(c, me) {
  clock.start = performance.now(); navigator.vibrate?.(25);
  $('.finder').replaceChildren(c); $('.tip').innerHTML = '<span class="spin" style="vertical-align:-5px"></span> Hiding faces…'; $('.shutter').style.visibility = 'hidden'; $('.zoom').hidden = true; stopCam();
  if (conf.get('review')) return review(c, me);
  let faces; try { faces = await findFaces(c); } catch { if (me === turn) review(c, me); return; }
  if (me !== turn) return;
  const g = c.getContext('2d'); for (const b of faces) hide(g, b);
  clock.faces = performance.now() - clock.start;
  await submit(c);
}
async function submit(c) {
  const k = Math.min(1, 1280 / c.width), o = Object.assign(document.createElement('canvas'), { width: Math.round(c.width * k), height: Math.round(c.height * k) });
  o.getContext('2d').drawImage(c, 0, 0, o.width, o.height);
  const photo = await new Promise((r) => o.toBlob(r, 'image/jpeg', 0.86)), p = { id: id(), at: Date.now(), photo };
  if (conf.get('key')) read(p);
  try { await put('pending', p); } catch { toast('The photo couldn’t be saved. Your phone may be out of space.'); return go('scan'); }
  navigator.storage?.persist?.(); pending.unshift(p); location.replace('#foto/' + p.id);
}
async function review(orig, me) {
  view.innerHTML = `<section class="camv"><div class="bar">${back('')}</div><div class="finder"></div><p class="tip" role="status"><span class="spin" style="vertical-align:-5px"></span> Hiding faces…</p><div class="acts"><button class="btn" id="again">Retake</button><button id="send" class="btn y" disabled>Identify</button></div></section>`;
  const c = Object.assign(document.createElement('canvas'), { width: orig.width, height: orig.height }), g = c.getContext('2d');
  $('.finder').append(c); g.drawImage(orig, 0, 0);
  let auto = [], mine = [];
  const draw = () => { g.drawImage(orig, 0, 0); for (const b of [...auto, ...mine]) hide(g, b); };
  $('#again').onclick = () => { if (mine.length) { mine.pop(); draw(); label(); } else route(); };
  let state = '';
  const label = () => { $('.tip').innerHTML = `${state}<br><small>Want to hide anything else? Tap it.</small>`; $('#again').textContent = mine.length ? 'Undo' : 'Retake'; };
  c.onclick = (e) => { const r = c.getBoundingClientRect(), s = c.width * 0.09; mine.push({ x: (e.clientX - r.left) / r.width * c.width - s / 2, y: (e.clientY - r.top) / r.height * c.height - s / 2, w: s, h: s }); draw(); if (state) label(); };
  try {
    auto = await findFaces(orig);
    if (me !== turn) return;
    state = auto.length ? `${many(auto.length, 'face', 'faces')} hidden.` : 'No faces found in the photo.';
  } catch {
    if (me !== turn) return;
    state = '<b>Automatic hiding failed.</b> Tap the faces to hide them before you continue.';
  }
  draw(); label();
  $('#send').disabled = false;
  $('#send').onclick = async (e) => { e.target.disabled = true; clock.start = performance.now(); clock.faces = 0; await submit(c); };
}

/* ---------- Identificar e confirmar ---------- */
const busy = new Map(), sheets = new Map();
function read(p) {
  if (!busy.has(p.id)) {
    const t = performance.now(), job = identify(p.photo).then(async (r) => {
      p.result = r;
      conf.set('perf', JSON.stringify({ faces: clock.faces, ai: performance.now() - t, all: clock.start ? performance.now() - clock.start : 0 }));
      clock.start = 0;
      if (pending.some((x) => x.id === p.id)) put('pending', p).catch(() => {});
      return r;
    });
    job.catch(() => {}).finally(() => busy.delete(p.id)); busy.set(p.id, job);
  }
  return busy.get(p.id);
}
// A ficha começa a ser pedida assim que há um palpite, enquanto confirmas
function sheet(p, make, model) {
  const k = p.id + '|' + make + '|' + model;
  if (!sheets.has(k)) { const job = details(make, model, p.photo); job.catch(() => sheets.delete(k)); sheets.set(k, job); }
  return sheets.get(k);
}
async function second(f) {
  const file = new File([f.photo], 'car.jpg', { type: 'image/jpeg' });
  toast(IOS ? 'Choose the Google app in the menu, or save the image and open it in Google Lens.' : 'In the menu, choose the Google app or Lens.');
  try { if (!navigator.canShare?.({ files: [file] })) throw 0; await navigator.share({ files: [file] }); }
  catch (e) { if (e?.name === 'AbortError') return; Object.assign(document.createElement('a'), { href: src(f), download: 'car.jpg' }).click(); toast('Photo saved to Downloads. Open it in Google Lens.'); }
}
async function photo(pid) {
  const p = pending.find((x) => x.id === pid), me = turn;
  if (!p) return go('');
  const head = `${top('Which car is it?', '')}<img class="wide" src="${src(p)}" alt="Your photo"><div class="body" style="padding-bottom:0">`;
  const remove = async () => { await del('pending', p.id); forget(p.id); await refresh(); toast('Photo deleted.'); go(''); };
  if (!p.result) {
    view.innerHTML = head + '<p role="status" style="display:flex;gap:12px;align-items:center;font-size:20px;font-weight:700"><span class="spin"></span>Identifying…</p>';
    try { await read(p); } catch (e) {
      if (me !== turn) return;
      view.innerHTML = head + `<div class="warn"><h3>Not identified yet</h3><p>${esc(e.message)}</p><p>The photo is saved. You can identify it later.</p></div><div class="stack">${e.kind === 'key' ? '<a class="btn y" href="#definicoes">Open Settings</a>' : ''}<button id="retry" class="btn k">Try again</button><div class="two"><button id="hand" class="btn">Pick manually</button><button id="lens" class="btn">2nd opinion</button></div><button id="rm" class="btn quiet danger">Delete photo</button></div>`;
      $('#retry').onclick = () => photo(pid); $('#lens').onclick = () => second(p); $('#rm').onclick = remove; $('#hand').onclick = () => picker(head, (m, y) => save(p, m, null, ''), () => photo(pid));
      return;
    }
    if (me !== turn) return;
  }
  // Fotos guardadas pela versão anterior têm a resposta noutro formato
  const first = p.result.first || p.result, list = guesses(first?.car_found === false ? [] : first?.candidates || []), why = doubt(list);
  if (list.length) sheet(p, list[0].cat?.make || list[0].make, list[0].cat?.name || list[0].model).catch(() => {});
  let sel = 0;
  const share = () => second(p);
  const row = `<div class="two"><button id="hand" class="btn">Other model</button><button id="lens" class="btn${why ? ' k' : ''}">2nd opinion</button></div>`;
  const draw = () => {
    view.innerHTML = head + (why ? `<div class="warn"><h3>Not sure about this one</h3><p>${esc(why)} Confirm it, pick another model or ask Google Lens for a 2nd opinion.</p></div>` : '') +
      (list.length ? `<div role="radiogroup" aria-label="Guesses" class="stack">${list.map((c, i) => `<button class="pick" role="radio" aria-checked="${i === sel}" data-i="${i}"><b>${esc(c.cat ? full(c.cat.make, c.cat.name) : full(c.make, c.model))}</b><span>${+c.confidence || 0}%</span><small>${esc([c.version, c.generation, c.year_from && `${c.year_from}–${c.year_to}`, c.cat ? '' : 'off the list'].filter(Boolean).join(' · '))}</small></button>`).join('')}</div>` : '<p>No car recognised in this photo.</p>') +
      `<button id="rm" class="btn quiet danger">Delete photo</button><div class="fix">${list.length ? '<button id="ok" class="btn y big">That’s it. Open the garage</button>' : ''}${row}</div>`;
    view.querySelectorAll('[data-i]').forEach((b) => b.onclick = () => { sel = +b.dataset.i; const y = scrollY; draw(); scrollTo(0, y); $(`[data-i="${sel}"]`).focus({ preventScroll: true }); });
    $('#lens').onclick = share; $('#rm').onclick = remove;
    $('#hand').onclick = () => picker(head, (m) => save(p, m, null, why), draw);
    if ($('#ok')) $('#ok').onclick = (e) => { e.target.disabled = true; const c = list[sel]; save(p, { key: c.key, make: c.cat?.make || c.make, model: c.cat?.name || c.model }, { color: first.color, ...c }, why); };
  };
  draw();
}
const pos = (v) => (Number.isFinite(+v) && +v > 0 ? Math.round(+v) : 0);
// Não deixa que um campo vazio da ficha apague o que já se sabia
const clean = (o) => Object.fromEntries(Object.entries(o || {}).filter(([, v]) => v));
const range = (a, b) => { a = pos(a); b = pos(b); return a && b && a > b ? [b, a] : [a || b, b || a]; };
function facts(d) {
  const [yearFrom, yearTo] = range(d?.year_from, d?.year_to), [powerMin, powerMax] = range(d?.power_min_cv, d?.power_max_cv), [priceMin, priceMax] = range(d?.price_min_eur, d?.price_max_eur), t = (s, n = 80) => String(s || '').trim().slice(0, n);
  return { generation: t(d?.generation), version: t(d?.version), color: t(d?.color), fuel: t(d?.fuel_visible), body: t(d?.body), engines: t(d?.engines, 300), yearFrom, yearTo, powerMin, powerMax, priceMin, priceMax, priceAt: priceMin ? Date.now() : 0, aiRarity: pos(d?.rarity) };
}
// Completa em segundo plano as fichas que ficaram por preencher
async function fill(f) {
  try {
    const d = await sheet(f, f.make, f.model), now = finds.find((x) => x.id === f.id);
    if (!now || now.key !== f.key) return;
    const old = { color: now.color, version: now.version, year_from: now.yearFrom, year_to: now.yearTo, rarity: now.aiRarity, generation: now.generation };
    Object.assign(now, facts({ ...d, ...clean(old) }), { needs: false });
    await put('finds', now); await refresh();
    const [page, arg] = location.hash.slice(1).split('/');
    if (page === 'carro' && decodeURIComponent(arg || '') === now.key && $('.sheet')) { const y = scrollY; card(now.key, now.id); scrollTo(0, y); }
  } catch { /* fica marcada e tenta-se na próxima abertura */ }
}
async function save(p, m, d, why) {
  const me = ++turn;
  document.body.classList.add('on-stage'); scrollTo(0, 0);
  view.innerHTML = `<section class="stage enter">${BG}<div class="door"><p role="status"><span class="spin"></span><span id="say">Opening the garage…</span></p></div></section>`;
  const st = $('.stage');
  // Se a ficha já chegou, usa-a; senão o portão abre na mesma e ela preenche-se depois
  const full_ = await Promise.race([sheet(p, m.make, m.model).catch(() => null), new Promise((r) => setTimeout(r, d ? 250 : 2500))]);
  const f = { id: p.id, at: p.at, photo: p.photo, ...m, ...facts({ ...d, ...clean(full_), color: d?.color || full_?.color }), confidence: pos(d?.confidence), doubt: why, needs: !full_, lang: 'en', thumb: await shrink(p.photo).catch(() => null) };
  const before = cards.find((c) => c.key === f.key), was = before?.rarity || 0, vers = before?.versions.length || 0, old = game, oldTier = before ? tierOf(before.finds.length).i : 0;
  try { await put('finds', f); await del('pending', p.id); } catch { toast('Couldn’t save. Your phone may be out of space.'); return route(); }
  await refresh(); await keepOnly(f);
  if (f.needs) fill(f);
  if (me !== turn) return;
  const c = cards.find((x) => x.key === f.key), b = c.cat && BRANDS.find((x) => x.make === c.cat.make), n = b ? b.models.filter((x) => cards.some((y) => y.key === x.key)).length : 0, left = b ? b.models.length - n : 0;
  current = c.key;
  const title = !before ? (c.cat ? 'Just arrived' : 'Special find') : c.rarity > was ? 'Rarity up!' : c.versions.length > vers ? 'New version!' : 'You already had one';
  const say = !c.cat ? 'It’s not on the list, but it has a place in your showroom.' : before ? `You’ve caught this model ${c.finds.length} times.` : left ? `${b.make} number ${n}. ${left} more to fill the floor.` : `You filled the ${b.make} floor!`;
  const r = rarityOf(f);
  const x = game.log.get(f.id), gained = game.xp - old.xp, tier = tierOf(c.finds.length);
  st.insertAdjacentHTML('beforeend', `<div class="bar"><span>${title}</span></div><div class="make">${esc(makeOf(c))}${chips(c)}</div><h1 class="name">${esc(nameOf(c))}</h1><div class="car ${tierClass(c)}">${carImg(f, full(makeOf(c), nameOf(c)))}</div><div class="win"><div><b id="pts">+${gained}</b><span>points</span></div><ul>${[...x.lines, ...(gained > x.gain ? [['Missions and achievements', gained - x.gain]] : [])].map(([t, n]) => `<li>${t}<b>+${n}</b></li>`).join('') || '<li>This model already scored today</li>'}</ul></div><p class="say">${esc(say)}${tier.next && before ? ` ${tier.next[1] - c.finds.length} more for the ${tier.next[0]} card.` : ''}</p><div style="display:grid;grid-template-columns:1fr 1.4fr;gap:12px"><a class="btn" href="${link(c)}">Details</a><a class="btn w" href="#stand">Park it</a></div>`);
  fit($('.name')); horizon(st);
  // Prémios que este scan desbloqueou, mostrados um a um
  const prizes = [
    ...(tier.i > oldTier ? [{ cls: 't' + tier.i, mark: '×' + tier.at, kind: `${tier.name} card`, name: full(makeOf(c), nameOf(c)), text: `You’ve caught this model ${c.finds.length} times.` }] : []),
    ...game.missions.filter((m, i) => m.done && !(old.missions[i].text === m.text && old.missions[i].done)).map((m) => ({ cls: 'q', mark: 'OK', kind: 'Mission complete', name: m.text, text: `+${m.xp} points` })),
    ...(game.missions.every((m) => m.done) && !old.missions.every((m) => m.done) ? [{ cls: 't3', mark: '3/3', kind: 'Perfect week', name: 'Three out of three', text: `+${game.bonus} points` }] : []),
    ...game.awards.filter((a, i) => a.done && !old.awards[i].done).map((a) => ({ cls: 't2', mark: a.mark, kind: 'Achievement', name: a.name, text: `${a.text}. +${a.xp} points` })),
    ...(game.level > old.level ? [{ cls: 'lvup', mark: game.level, kind: 'Level up', name: game.title, text: `${eur(game.to - game.xp)} points to level ${game.level + 1}` }] : [])];
  await $('.car img').decode?.().catch(() => {});
  requestAnimationFrame(() => $('.door')?.classList.add('up'));
  setTimeout(() => $('.door.up')?.remove(), 900);
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (!calm && gained > 0) { const e = $('#pts'), t0 = performance.now() + 750; e.textContent = '+0'; const tick = (t) => { if (!e.isConnected) return; const k = Math.min(1, Math.max(0, (t - t0) / 550)); e.textContent = '+' + Math.round(gained * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
  setTimeout(() => { if (me === turn) award(prizes); }, calm ? 500 : 1600);
}
const wheel = (mark, cls = '') => `<div class="wheel ${cls}" aria-hidden="true"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" class="ty"/><circle cx="50" cy="50" r="37" class="rm"/>${[0, 72, 144, 216, 288].map((a) => `<path d="M43 50L40 12Q50 9 60 12L57 50Z" class="sp" transform="rotate(${a} 50 50)"/>`).join('')}<circle cx="50" cy="50" r="19" class="hb"/></svg><b${String(mark).length > 3 ? ' class="s"' : ''}>${esc(mark)}</b></div>`;
function award(list) {
  if (!list.length) return;
  const p = list.shift(), d = document.createElement('div');
  d.className = 'prize ' + p.cls; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', p.kind);
  d.innerHTML = `<p>${esc(p.kind)}</p>${wheel(p.mark, p.cls)}<h2>${esc(p.name)}</h2><p>${esc(p.text)}</p><button class="btn y big">${list.length ? 'Next' : 'Nice!'}</button>`;
  $('.stage')?.append(d); navigator.vibrate?.(60);
  const b = $('button', d); b.focus(); b.onclick = () => { d.remove(); award(list); };
}
function picker(head, done, back) {
  view.innerHTML = head + `<label>Search for the brand or model<input id="q" autocomplete="off" placeholder="E.g. Renault Clio"></label><div class="res" id="res"></div><button id="back" class="btn quiet">Back</button>`;
  const show = () => {
    const q = norm($('#q').value).split(' ').filter(Boolean), raw = $('#q').value.trim();
    const hit = q.length ? MODELS.filter((m) => q.every((w) => (norm(m.make) + ' ' + m.names.join(' ')).includes(w))).slice(0, 30) : [];
    $('#res').innerHTML = hit.map((m) => `<button data-k="${esc(m.key)}">${esc(full(m.make, m.name))}</button>`).join('') + (raw.includes(' ') && raw.length > 3 ? `<button id="free">Not listed: use “${esc(raw)}”</button>` : '');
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
  const c = cards.find((x) => x.key === key); if (!c) return go('stand');
  document.body.classList.add('on-stage'); current = key;
  const shown = face(c), f = c.finds.find((x) => x.id === fid) || shown, r = rarityOf(f), name = full(makeOf(c), nameOf(c));
  const rows = [['Estimated price', span(f.priceMin, f.priceMax, '€')], ['Colour', f.color], ['Generation', f.generation], ['Body', f.body], ['Years', f.yearFrom && (f.yearFrom === f.yearTo ? f.yearFrom : `${f.yearFrom}–${f.yearTo}`)], ['Power', f.powerMin && span(hp(f.powerMin), hp(f.powerMax)) + ' hp'], ['Engines', f.engines], ['Fuel', f.fuel], ['Found', date(f.at)], ['Points from this scan', String(game.log.get(f.id)?.gain ?? 0)]].filter((x) => x[1]);
  view.innerHTML = `<section class="stage card">${BG}<div class="bar">${back('stand')}<span class="sp"></span>${c.cat ? `<a class="pill" href="#piso/${encodeURIComponent(norm(c.cat.make))}">Album page</a>` : ''}</div><div class="make">${esc(makeOf(c))}${chips(c)}</div><h1 class="name">${esc(nameOf(c))}</h1><div class="car ${tierClass(c)}" style="cursor:default">${carImg(shown, name)}</div><div class="facts">${factsRow(f, r)}</div></section><div class="sheet">` +
    (c.finds.length > 1 ? `<div class="shots" role="group" aria-label="Your scans of this model">${c.finds.toReversed().map((x) => `<button data-f="${x.id}" aria-pressed="${x === f}">${date(x.at)}</button>`).join('')}</div>` : '') +
    `<dl>${rows.map(([a, b]) => `<dt>${a}</dt><dd>${esc(b)}</dd>`).join('')}</dl><p class="mut">These are AI estimates${f.priceAt ? `, made on ${date(f.priceAt)}` : ''}. The price is for a typical used one in Portugal, not for this exact car.</p><div class="stack"><div class="two"><button id="swap" class="btn w">Change model</button><button id="lens" class="btn"${f.photo ? '' : ' disabled'}>2nd opinion</button></div><button id="edit" class="btn">Edit details</button><button id="est" class="btn">${f.priceMin ? 'Estimate again' : 'Ask the AI for details'}</button><button id="rm" class="btn quiet danger">Delete this scan</button></div></div>`;
  const st = $('.stage'); fit($('.name')); horizon(st);
  view.querySelectorAll('[data-f]').forEach((b) => b.onclick = () => card(key, b.dataset.f));
  $('#edit').onclick = () => edit(f); $('#lens').onclick = () => second(f); $('#swap').onclick = () => swap(f, () => card(key, f.id));
  $('#est').onclick = async (e) => {
    const me = turn; e.target.disabled = true; e.target.textContent = 'Asking…';
    try { const d = await details(f.make, f.model, f.photo);
      // Sem a foto deste scan, a IA não pode rever o que se viu nela
      Object.assign(f, facts(f.photo ? d : { ...d, ...clean({ color: f.color, version: f.version, generation: f.generation, year_from: f.yearFrom, year_to: f.yearTo }) })); await put('finds', f); await refresh(); toast('Details updated.'); } catch (x) { toast(x.message); }
    if (me === turn) card(key, f.id);
  };
  let armed; $('#rm').onclick = async (e) => {
    if (!armed) { armed = true; e.target.textContent = 'Tap again to delete'; setTimeout(() => { armed = false; if (e.target.isConnected) e.target.textContent = 'Delete this scan'; }, 4000); return; }
    await del('finds', f.id); forget(f.id); await refresh(); toast('Scan deleted.'); cards.some((x) => x.key === key) ? card(key) : go('stand');
  };
}
function swap(f, back_) {
  turn++; document.body.classList.remove('on-stage'); scrollTo(0, 0);
  picker(top('Change model', link(f).slice(1)) + '<div class="body" style="padding-bottom:32px">', async (m) => {
    // Os dados antigos eram de outro carro: guarda só a cor e pede uma ficha nova
    Object.assign(f, facts({ color: f.color }), m, { confidence: 0, needs: true });
    await put('finds', f); await refresh(); if (f.photo) await keepOnly(f); history.replaceState(null, '', link(f)); card(f.key, f.id); toast('Model changed. Fetching the new details.'); fill(f);
  }, back_);
}
function edit(f) {
  document.body.classList.remove('on-stage'); scrollTo(0, 0);
  const head = top('Edit details', link(f).slice(1)) + '<div class="body" style="padding-bottom:32px">';
  view.innerHTML = head + `<label>Model<button id="model" class="btn">${esc(full(f.make, BY_KEY.get(f.key)?.name || f.model))}</button></label><form id="fm"><div class="two"><label>Year, from<input id="y1" inputmode="numeric" value="${f.yearFrom || ''}"></label><label>to<input id="y2" inputmode="numeric" value="${f.yearTo || ''}"></label></div><p class="mut">If you know the exact year, type it in both. Cars 30 years old or more get the classic badge.</p><label>Version<input id="ve" maxlength="60" value="${esc(f.version)}" placeholder="E.g. GTI"></label><label>Colour<input id="co" maxlength="40" value="${esc(f.color)}"></label><div class="stack"><button class="btn y">Save</button><button type="button" id="no" class="btn quiet">Cancel</button></div></form>`;
  $('#no').onclick = () => card(f.key, f.id);
  $('#model').onclick = () => swap(f, () => edit(f));
  $('#fm').onsubmit = async (e) => {
    e.preventDefault();
    const max = new Date().getFullYear() + 1, ys = ['#y1', '#y2'].map((s) => $(s).value.trim());
    if (ys.some((y) => y && !(/^\d{4}$/.test(y) && y >= 1885 && y <= max))) return toast(`Type the year with four digits, between 1885 and ${max}.`);
    [f.yearFrom, f.yearTo] = range(...ys); f.version = $('#ve').value.trim(); f.color = $('#co').value.trim();
    await put('finds', f); await refresh(); toast('Saved.'); card(f.key, f.id);
  };
}

/* ---------- Perfil ---------- */
function profile() {
  const p = getProfile(); if (!p) return editProfile();
  const brands = new Set(cards.map((c) => c.key.split('|')[0])).size, best = [...cards].sort((a, b) => b.rarity - a.rarity || b.last - a.last)[0], first = finds.at(-1), won = game.awards.filter((a) => a.done).length;
  const rows = [['Points', eur(game.xp)], ['Cars', cards.length], ['Brands', brands], ['Classics', cards.filter((c) => c.classic).length], ['Scans', finds.length], ['Achievements', `${won} of ${game.awards.length}`], ['First scan', first && date(first.at)]].filter((x) => x[1] !== undefined);
  view.innerHTML = `<header class="head"><div class="bar">${back('')}<span class="sp"></span><a class="ico" href="#definicoes" aria-label="Settings">${GEAR}</a></div><div class="me">${avatar(p.avatar)}<div><h1>${esc(p.name)}</h1><p>Level ${game.level}, ${game.title}</p></div></div><div class="xp"><i style="--v:${pct(game.xp - game.from, game.to - game.from)}"></i></div><p class="xpt"><span>${eur(game.xp)} points</span><span>${eur(game.to - game.xp)} to level ${game.level + 1}</span></p></header>
    <div class="body"><dl class="stats">${rows.map(([a, b]) => `<dt>${a}</dt><dd>${esc(b)}</dd>`).join('')}</dl>${best ? `<h2>Rarest find</h2><div class="bays best">${bay(best).replace('</a>', `<small>${RARITY[best.rarity]}</small></a>`)}</div>` : ''}<div class="stack"><button id="ed" class="btn">Edit profile</button></div></div>${dock}`;
  $('#ed').onclick = editProfile;
}
function editProfile() {
  const old = getProfile(), me = turn; let av = old ? old.avatar : 0, own = typeof av === 'string' ? av : '';
  scrollTo(0, 0);
  view.innerHTML = top(old ? 'Edit profile' : 'Create your profile', '') + `<form id="pf" class="body" style="padding-bottom:0"><label>Name<input id="nm" maxlength="24" autocomplete="nickname" value="${esc(old?.name)}"></label><button type="button" id="ph" class="btn">Use my own photo</button><div class="pickav" role="radiogroup" aria-label="Avatar"></div><input id="pic" type="file" accept="image/*" hidden><p class="mut" style="margin-top:12px">Your profile stays on this phone and goes into the backup.</p><div class="fix"><div class="two"><button type="button" id="no" class="btn">Cancel</button><button class="btn y">Save profile</button></div></div></form>`;
  const draw = () => {
    const all_ = AVATARS.map((x, i) => [i, x[0], x[3]]), sets = [['Your photo', own ? [[own, 'Your photo']] : []], ['Cars', all_.filter((x) => x[2])], ['People', all_.filter((x) => !x[2])]].filter((x) => x[1].length), list = sets.flatMap((x) => x[1]);
    $('.pickav').innerHTML = sets.map(([t, l]) => `<h3>${t}</h3>` + l.map((x) => `<button type="button" role="radio" aria-checked="${x[0] === av}" aria-label="${x[1]}" data-a="${list.indexOf(x)}">${avatar(x[0])}</button>`).join('')).join('');
    view.querySelectorAll('[data-a]').forEach((b) => b.onclick = () => { av = list[+b.dataset.a][0]; draw(); $(`[data-a="${b.dataset.a}"]`).focus({ preventScroll: true }); });
  };
  draw();
  const pic = $('#pic'), ph = $('#ph'); ph.onclick = () => pic.click();
  pic.onchange = async () => {
    const f = pic.files[0]; pic.value = ''; if (!f) return;
    ph.disabled = true; ph.textContent = 'Preparing photo…';
    try { const u = await portrait(f, findFaces); if (me !== turn) return; own = av = u; draw(); } catch { toast('That photo couldn’t be opened. Try another one.'); }
    ph.disabled = false; ph.textContent = own ? 'Choose another photo' : 'Use my own photo';
  };
  $('#no').onclick = () => (old ? profile() : go(''));
  $('#pf').onsubmit = (e) => {
    e.preventDefault(); const name = $('#nm').value.trim();
    if (!name) { toast('Type a name for your profile.'); return $('#nm').focus(); }
    if (!setProfile({ name, avatar: av })) return toast('The profile couldn’t be saved. Your phone may be out of space.');
    toast('Profile saved.'); profile(); scrollTo(0, 0);
  };
}

/* ---------- Definições ---------- */
const speed = () => { try { const p = JSON.parse(conf.get('perf')), n = (v) => (v / 1000).toLocaleString('en-GB', { maximumFractionDigits: 1, minimumFractionDigits: 1 }) + ' s'; return `<h2>Last scan speed</h2><p>Hiding faces: ${n(p.faces)}<br>AI answer: ${n(p.ai)}${p.all ? `<br><b>Total: ${n(p.all)}</b>` : ''}</p>`; } catch { return ''; } };
async function saveKey(k) {
  const ms = await listModels(k); if (!ms.length) throw new Error('The key works, but no Flash models are available.');
  const pick = ms.includes(conf.get('model')) ? conf.get('model') : ms.includes(DEFAULT_MODEL) ? DEFAULT_MODEL : ms[0];
  conf.set('key', k); conf.set('model', pick);
  return { ms, pick };
}
let backupFile = null;
function settings() {
  backupFile = null;
  const key = conf.get('key'), model = conf.get('model') || DEFAULT_MODEL, b = +conf.get('backup');
  view.innerHTML = top('Settings', '') +
    `<div class="body" style="padding-bottom:32px"><h2 style="margin-top:0">Gemini key</h2><p>Create a free key in <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">Google AI Studio</a>, with no card attached. It stays on this phone and is never included in the backup.</p><label>Key<input id="key" type="password" autocomplete="off" spellcheck="false" value="${esc(key)}"></label><label>AI model<select id="model"><option>${esc(model)}</option></select></label><button id="check" class="btn y">Check and save</button>
    <h2>Backup</h2><p>Your showroom lives only on this phone. Save a copy now and then, for example in Google Drive.</p><p class="mut">${b ? 'Last backup: ' + date(b) : 'No backup yet.'}</p><div class="stack"><button id="exp" class="btn k"${finds.length + pending.length ? '' : ' disabled'}>Save backup</button><button id="imp" class="btn">Restore from a backup</button><input id="file" type="file" hidden></div>
    <h2>Privacy</h2><p>Faces are hidden on your phone, before the photo is saved or sent. Number plates stay visible. The photo goes to Google, which may use it to improve its products on the free plan.</p><p>The album pictures come from Wikimedia Commons. Your photos are never sent there.</p><label style="display:flex;align-items:center;gap:12px;font-size:17px;color:inherit"><input id="rev" type="checkbox" style="width:26px;min-height:26px;flex:none"${conf.get('review') ? ' checked' : ''}>Review each photo before sending it (slower)</label><p id="det" class="mut">Checking the face detector…</p>${speed()}
    <h2>Help</h2><div class="stack"><a class="btn" href="#welcome">Open the welcome guide</a><a class="btn" href="#check">Check this phone</a><a class="btn" href="#credits">Picture credits</a></div>
    <h2>Delete</h2><button id="wipe" class="btn danger">Delete all cars</button></div>`;
  $('#rev').onchange = (e) => conf.set('review', e.target.checked ? '1' : '');
  $('#model').onchange = (e) => conf.set('model', e.target.value);
  $('#check').onclick = async (e) => {
    const k = $('#key').value.trim(), btn = e.target; if (!k) { conf.set('key', ''); return toast('Key removed.'); }
    btn.disabled = true; btn.textContent = 'Checking…';
    try {
      const { ms, pick } = await saveKey(k); toast('Key saved. You’re all set.');
      if ($('#model')) { $('#model').innerHTML = ms.map((m) => `<option>${esc(m)}</option>`).join(''); $('#model').value = pick; }
    } catch (x) { toast(x.message); }
    btn.disabled = false; btn.textContent = 'Check and save';
  };
  $('#exp').onclick = async (e) => {
    const btn = e.target; btn.disabled = true;
    try {
      if (!backupFile) {
        const blob = await exportAll((i, n) => { btn.textContent = `Preparing ${i} of ${n}…`; }, getProfile()), d = new Date();
        backupFile = new File([blob], `sunset-garage-backup-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.json`, { type: 'application/json' });
      }
      const f = backupFile;
      // Na app do ecrã principal do iPhone, transferir um ficheiro pode prender o ecrã; o menu de partilha guarda-o em Ficheiros
      if (IOS && navigator.canShare?.({ files: [f] })) {
        try { await navigator.share({ files: [f] }); } catch (x) {
          btn.disabled = false;
          // A preparação demorou e o iPhone já não aceita o toque: pede outro
          if (x.name === 'NotAllowedError') { btn.textContent = 'Ready. Tap to save the file'; return; }
          if (x.name !== 'AbortError') throw x;
          backupFile = null; btn.textContent = 'Save backup'; return toast('The backup wasn’t saved.');
        }
        toast('Backup ready. Check that the file is where you saved it.');
      } else {
        const u = URL.createObjectURL(f); Object.assign(document.createElement('a'), { href: u, download: f.name }).click();
        setTimeout(() => URL.revokeObjectURL(u), 60000); toast('Backup saved to Downloads.');
      }
      backupFile = null; conf.set('backup', String(Date.now()));
    } catch { backupFile = null; toast('The backup couldn’t be created.'); }
    btn.disabled = false; btn.textContent = 'Save backup';
  };
  $('#imp').onclick = () => $('#file').click();
  $('#file').onchange = async (e) => {
    const f = e.target.files[0]; if (!f) return; e.target.value = ''; $('#imp').disabled = true; $('#imp').textContent = 'Restoring…';
    try { const r = await importAll(f); if (r.profile && !getProfile()) setProfile(r.profile); toast(`${many(r.n, 'scan', 'scans')} restored.${r.bad ? ` ${many(r.bad, 'damaged line', 'damaged lines')} skipped.` : ''}`); } catch (x) { toast(x.message || 'The backup couldn’t be read.'); }
    forgetAll(); await refresh(); tidy(); if (location.hash === '#definicoes') settings();
  };
  let armed; $('#wipe').onclick = async (e) => {
    if (!armed) { armed = true; e.target.textContent = 'Tap again: this deletes everything for good'; setTimeout(() => { armed = false; if (e.target.isConnected) e.target.textContent = 'Delete all cars'; }, 5000); return; }
    await wipe(); forgetAll(); await refresh(); toast('Showroom cleared.'); settings();
  };
  warmUp().then(() => 'Face detector ready, even offline.', () => 'The face detector isn’t downloaded yet. Go online and come back here.').then((t) => { if ($('#det')) $('#det').textContent = t; });
}

/* ---------- Guia de boas-vindas ---------- */
let installer = null;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installer = e; if (location.hash === '#welcome/install') route(); });
addEventListener('appinstalled', () => { installer = null; });
const isNew = () => !conf.get('welcomed') && !conf.get('key') && !finds.length && !pending.length;
const SHARE = ic('<path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"/>');
const steps = (list) => `<ol class="steps">${list.map((t) => `<li><span>${t}</span></li>`).join('')}</ol>`;
function welcome(arg) {
  document.body.classList.add('on-stage');
  const pages = ['hello', ...(installed() ? [] : ['install']), 'privacy', 'key'], at = Math.max(0, pages.indexOf(arg)), page = pages[at], next = pages[at + 1];
  // Se sair a meio (por exemplo, para criar a chave), volta ao mesmo passo
  if (isNew()) conf.set('step', page);
  const P = {
    hello: ['Welcome to Sunset Garage', `<p>Catch real cars on the street and build your own collection.</p><div class="wart">${shape('c', 'silh')}</div>${steps(['<b>Take a photo</b> of a car you like.', '<b>The AI tells you</b> the model, year, price range and rarity.', `<b>It’s yours.</b> Earn points and fill an album of ${MODELS.length} models.`])}`, 'Get started'],
    install: ['Put it on your Home Screen', IOS
      ? `<p><b>Do this first.</b> On iPhone, the Home Screen app keeps its own cars and key, separate from the browser.</p>${steps([`Open this page in <b>Safari</b> and tap <b>Share</b> <span class="gl">${SHARE}</span>. If you don’t see it, tap <b>⋯</b> first.`, 'Choose <b>Add to Home Screen</b>, then <b>Add</b>.', 'Open <b>Sunset</b> from the Home Screen and continue there.'])}`
      : `<p>It opens full screen, like any other app, and works offline.</p>${installer ? '<button class="btn catch big" id="inst">Install Sunset Garage</button>' : steps(['Open this page in <b>Chrome</b> and tap the menu <b>⋮</b>.', 'Choose <b>Add to Home screen</b> or <b>Install app</b>.', 'Open <b>Sunset</b> from the Home screen.'])}`, IOS ? 'Continue in the browser' : 'Next'],
    privacy: ['What happens to your photos', '<ul class="facts-l"><li><b>Faces are hidden on your phone</b> before a photo is saved or sent. The detector can miss one, so avoid photographing people.</li><li><b>Number plates stay visible.</b></li><li><b>Each photo goes to Google</b> to identify the car. With a free key, Google may use it to improve its products.</li><li><b>Your collection lives only on this phone.</b> Nobody else sees it. Save a backup now and then, in Settings.</li></ul>', 'I understand'],
    key: ['Get your free key', `<p>The AI needs a key from Google. Everyone uses their own, so don’t share yours.</p>${steps(['Open <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">Google AI Studio</a> and sign in with your Google account. You must be 18 or older.', 'Accept the terms if it asks.', 'Tap <b>Create API key</b>, or use the one already there, and copy it.', 'Come back here and paste it.'])}<form id="kf"><label>Your key<input id="wk" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(conf.get('key'))}"></label><p class="mut">You don’t need to add a card. The key stays on this phone.</p></form>`, 'Check and save'] };
  const [title, body, label] = P[page], main = !(page === 'install' && (IOS || installer));
  view.innerHTML = `<section class="wel"><div class="bar">${at ? `<a class="ico" href="#welcome/${pages[at - 1]}" aria-label="Back">${BACK}</a>` : ''}<div class="dots" role="img" aria-label="Step ${at + 1} of ${pages.length}">${pages.map((_, i) => `<i${i <= at ? ' class="on"' : ''}></i>`).join('')}</div></div><h1>${title}</h1><div class="wb">${body}</div><div class="wf"><button id="go" class="btn big${main ? ' y' : ''}">${label}</button>${page === 'key' ? '<button id="later" class="btn quiet">Add it later</button>' : ''}</div></section>`;
  if ($('#inst')) $('#inst').onclick = async () => { const p = installer; installer = null; try { await p.prompt(); await p.userChoice; } catch { /* ficam as instruções */ } if (location.hash === '#welcome/install') route(); };
  if (page !== 'key') { $('#go').onclick = () => go('welcome/' + next); return; }
  const done = () => { conf.set('welcomed', '1'); conf.set('step', ''); location.replace(getProfile() ? '#' : '#perfil'); };
  $('#later').onclick = done;
  const check = async () => {
    const k = $('#wk').value.trim(), b = $('#go'), me = turn; if (!k) { toast('Paste your key first.'); return $('#wk').focus(); }
    b.disabled = true; b.textContent = 'Checking…';
    try { await saveKey(k); if (me !== turn) return; toast('Key saved. You’re all set.'); return done(); } catch (x) { toast(x.message); }
    b.disabled = false; b.textContent = label;
  };
  $('#go').onclick = check; $('#kf').onsubmit = (e) => { e.preventDefault(); check(); };
}

/* ---------- Créditos das imagens do álbum ---------- */
function credits() {
  view.innerHTML = top('Picture credits', 'definicoes') + `<div class="body" style="padding-bottom:32px"><p>The album pictures come from Wikimedia Commons, resized and cropped to fit. Tap a model to see the original and its licence.</p>${BRANDS.map((b) => `<h2>${esc(b.make)}</h2><ul class="cred">${b.models.map((m) => { const p = PICTURES.get(m.key); return `<li><a href="${esc(sourceUrl(m.key))}" target="_blank" rel="noreferrer">${esc(m.name)}</a><span>${esc(p.author || 'Author on the source page')}, ${esc(p.license)}</span></li>`; }).join('')}</ul>`).join('')}</div>`;
}

/* ---------- Verificação do telemóvel ---------- */
const within = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('Took too long')), ms))]);
const blank = (w, h) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = c.getContext('2d'); g.fillStyle = '#888'; g.fillRect(0, 0, w, h); return c; };
const TESTS = [
  ['Opened from the Home Screen', async () => (installed() ? 'Yes' : { note: 'No, it’s open in the browser' })],
  ['Saving photos', async () => {
    const photo = await new Promise((r) => blank(640, 480).toBlob(r, 'image/jpeg', 0.8)); if (photo?.type !== 'image/jpeg') throw new Error('Can’t create a JPEG');
    try {
      await put('pending', { id: '~check', at: 0, photo }); const got = (await all('pending')).find((x) => x.id === '~check');
      if ((await got.photo.arrayBuffer()).byteLength !== photo.size) throw new Error('The photo came back different');
      if (!(await shrink(got.photo, 120))?.size) throw new Error('Can’t create thumbnails');
    } finally { await del('pending', '~check').catch(() => {}); }
    return 'Works';
  }],
  ['Camera', async () => {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error('Not available here');
    const s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } } }), v = s.getVideoTracks()[0].getSettings();
    s.getTracks().forEach((t) => t.stop()); return `${v.width} × ${v.height}`;
  }],
  ['Face detector', async () => { const c = blank(1280, 960); await warmUp(); const t = performance.now(); await findFaces(c); hide(c.getContext('2d'), { x: 10, y: 10, w: 200, h: 200 }); return `Runs in ${((performance.now() - t) / 1000).toFixed(1)} s`; }],
  ['Sharing photos', async () => (navigator.canShare?.({ files: [new File(['x'], 'car.jpg', { type: 'image/jpeg' })] }) ? 'Works' : { note: 'Not available. The photo is downloaded instead' })],
  ['Offline', async () => (navigator.serviceWorker?.controller && await caches.match('index.html', { ignoreSearch: true }) ? 'Ready' : { note: 'Not yet. Close the app, open it again and repeat' })],
  ['Gemini key', async () => { if (!conf.get('key')) return { note: 'Not added yet' }; await listModels(conf.get('key')); return 'Works'; }]];
function checkPage() {
  view.innerHTML = top('Check this phone', 'definicoes') + `<div class="body" style="padding-bottom:32px"><p>This tries each part of the app in a few seconds. Allow the camera when it asks.</p><button id="run" class="btn y big">Start the check</button><dl class="chk" aria-live="polite"></dl><button id="send" class="btn k" hidden>Share the result</button>
    <h2>Then try it yourself</h2>${steps(['Photograph a car. The name appears after a few seconds.', 'Photograph someone who agrees to it. Their face must be hidden.', 'Tap <b>2nd opinion</b>. The share menu must open.', 'Open the album and swipe to turn the page.', 'Save a backup in Settings and find the file.', 'Close the app and open it again. Your cars must still be there.', 'Turn on flight mode and open the app. It must still open.'])}</div>`;
  $('#run').onclick = async (e) => {
    const me = turn, out = [], b = e.target, s = $('#send'); b.disabled = true; b.textContent = 'Checking…'; $('.chk').innerHTML = ''; s.hidden = true;
    for (const [name, fn] of TESTS) {
      let mark = 'ok', text;
      try { const r = await within(fn(), 90000); if (typeof r === 'string') text = r; else { mark = 'note'; text = r.note; } } catch (x) { mark = 'bad'; text = (x.name && x.name !== 'Error' ? x.name + ': ' : '') + (x.message || 'Failed'); }
      if (me !== turn) return;
      out.push(`${{ ok: 'OK', note: 'NOTE', bad: 'PROBLEM' }[mark]} ${name}: ${text}`);
      $('.chk').insertAdjacentHTML('beforeend', `<dt>${name}</dt><dd class="${mark}">${mark === 'bad' ? 'Problem. ' : ''}${esc(text)}</dd>`);
    }
    b.disabled = false; b.textContent = 'Check again';
    const ver = (await caches.keys().catch(() => [])).find((k) => /^carscan-v\d/.test(k))?.slice(8) || '?';
    if (me !== turn) return;
    // O resultado nunca leva a chave
    const report = `Sunset Garage ${ver}\n${out.join('\n')}\nScreen ${innerWidth} × ${innerHeight}\n${navigator.userAgent}`;
    s.hidden = false; s.onclick = async () => { try { if (navigator.share) await navigator.share({ text: report }); else { await navigator.clipboard.writeText(report); toast('Result copied.'); } } catch (x) { if (x.name !== 'AbortError') toast('Couldn’t share it. Take a screenshot instead.'); } };
  };
}

/* ---------- Navegação ---------- */
function route() {
  turn++; stopCam(); document.body.classList.remove('on-stage');
  let [page, arg] = location.hash.slice(1).split('/'); try { arg = decodeURIComponent(arg || ''); } catch { arg = ''; }
  if (!page && isNew()) return location.replace('#welcome/' + (conf.get('step') || 'hello'));
  ({ welcome: () => welcome(arg), check: checkPage, credits, parque: park, caderneta: park, raridade: () => rarityPage(arg), piso: () => leaf(arg), marca: () => leaf(arg), fila: queue, jogo: gamePage, perfil: profile, conquistas: gamePage, stand: garage, scan, foto: () => photo(arg), carro: () => card(arg), carta: () => card(arg), definicoes: settings }[page] || home)();
  scrollTo(0, 0);
  if (page === 'conquistas') $('#aw')?.scrollIntoView();
}
addEventListener('hashchange', route);
addEventListener('resize', () => { const s = $('.stage'), n = $('.stage .name'); if (s) { if (n && cards.length && !s.matches('.home')) fit(n); horizon(s); } });
document.addEventListener('visibilitychange', () => { if (location.hash !== '#scan') return; if (document.hidden) { if (stream) { stopCam(); view.dataset.paused = 1; } } else if (view.dataset.paused) { delete view.dataset.paused; route(); } });
try { await refresh(); route(); } catch (e) { console.error(e); view.innerHTML = '<div class="body"><h2>The showroom won’t open</h2><p>The browser is blocking storage for this site. Leave private browsing or free up some space, then open the app again.</p></div>'; }
const start = () => setTimeout(async () => {
  warmUp().catch(() => {});
  await tidy();
}, 800);
// Trabalho de fundo: miniaturas em falta, restos de versões antigas e fichas por preencher
async function tidy() {
  // Uma só foto por modelo, também para o que já cá estava ou veio de uma cópia antiga
  for (const f of spares(finds)) await strip(f).catch(() => {});
  for (const f of [...finds]) if ((f.photo && !f.thumb) || 'cut' in f) { delete f.cut; delete f.tint; delete f.cutTried; delete f.usePhoto; if (f.photo) f.thumb ||= await shrink(f.photo).catch(() => null); await put('finds', f).catch(() => {}); }
  // Scans da versão portuguesa: traduz a cor e pede a ficha outra vez, em inglês
  for (const f of [...finds]) if (f.lang !== 'en') { Object.assign(f, { lang: 'en', color: colorToEnglish(f.color), generation: '', needs: true }); await put('finds', f).catch(() => {}); }
  await refresh();
  // Traz já as imagens dos modelos apanhados, para o álbum abrir sem internet
  if (navigator.onLine) for (const c of cards) if (c.cat) Object.assign(new Image(), { crossOrigin: 'anonymous', src: pictureUrl(c.key) });
  if (navigator.onLine && conf.get('key')) for (const f of finds.filter((x) => x.needs).slice(0, 5)) await fill(f);
}
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(start, start); else start();
