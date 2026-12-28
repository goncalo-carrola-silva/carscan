import { BRANDS, MODELS, BY_KEY, RARITY, norm } from './catalog.js';
import { findModel, guesses, doubt, rarityOf, toCards, keyOf } from './match.js';
import { all, put, del, wipe, conf, exportAll, importAll } from './db.js';
import { identify, details, listModels, DEFAULT_MODEL } from './ai.js';
import { warmUp, findFaces, hide } from './blur.js';
import { play, tierOf, colorOf, daysLeft } from './game.js';

const $ = (s, r = document) => r.querySelector(s), view = $('#view');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const eur = (n) => n.toLocaleString('pt-PT', { useGrouping: 'always' });
const date = (t) => new Date(t).toLocaleDateString('pt-PT', { day: 'numeric', month: 'short', year: 'numeric' });
const many = (n, one, more) => `${n} ${n === 1 ? one : more}`;
const link = (c) => '#carro/' + encodeURIComponent(c.key);
const full = (make, model) => (norm(model).startsWith(norm(make) + ' ') ? model : `${make} ${model}`);
const nameOf = (c) => c.cat?.name || c.model, makeOf = (c) => c.cat?.make || c.make;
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
  const b = await createImageBitmap(blob, { resizeWidth: w, resizeQuality: 'medium' }), c = Object.assign(document.createElement('canvas'), { width: b.width, height: b.height });
  c.getContext('2d').drawImage(b, 0, 0); b.close();
  return new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.8));
}
const forget = (i) => { for (const k of [i, i + ':t']) if (urls.has(k)) { URL.revokeObjectURL(urls.get(k).url); urls.delete(k); } };
const forgetAll = () => { urls.forEach((u) => URL.revokeObjectURL(u.url)); urls.clear(); };
// O scan que representa a carta: o mais recente entre os mais raros
const face = (c) => c.finds.findLast((f) => rarityOf(f) === c.rarity) || c.finds.at(-1);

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
// O cenário ganha a cor da pintura; carros brancos, pretos e cinzentos usam a cor da raridade
const RAR_TINT = ['', [0.035, 250], [0.09, 155], [0.13, 262], [0.15, 300], [0.085, 205]];
const CAR_TINT = { vermelho: [0.16, 20], laranja: [0.12, 45], amarelo: [0.085, 78], verde: [0.1, 155], azul: [0.12, 256], roxo: [0.14, 305], rosa: [0.14, 355], castanho: [0.06, 55] };
const paint = (el, f, r) => { const [c, h] = CAR_TINT[colorOf(f?.color)] || RAR_TINT[r] || [0.12, 262]; el.style.setProperty('--c', c); el.style.setProperty('--h', h); };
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
const horizon = (st) => { const c = $('.car', st); if (c) st.style.setProperty('--hz', c.offsetTop + c.offsetHeight * 0.8 + 'px'); };
const span = (a, b, u = '') => (a ? (a === b ? eur(a) : `${eur(a)} a ${eur(b)}`) + u : '');
const years = (f) => (!f.yearFrom ? '' : f.yearTo >= new Date().getFullYear() ? f.yearFrom + '+' : f.yearFrom === f.yearTo ? String(f.yearTo) : `${f.yearFrom}–${String(f.yearTo).slice(f.yearFrom.toString().slice(0, 2) === f.yearTo.toString().slice(0, 2) ? 2 : 0)}`);
const factsRow = (f, r) => [[f.powerMax ? `${f.powerMax} cv` : '', f.powerMin === f.powerMax ? 'potência' : 'até'], [years(f), 'ano'], [RARITY[r], 'raridade']].filter((x) => x[0]).map(([a, b]) => `<div><b>${esc(a)}</b><span>${b === 'até' ? 'potência máxima' : b}</span></div>`).join('');
const chips = (c) => c.versions.slice(0, 2).map((v) => `<span class="chip v">${esc(v)}</span>`).join('') + (c.classic ? '<span class="chip">Clássico</span>' : '') + `<span class="chip ${tierClass(c)}">${tierOf(c.finds.length).name}${c.finds.length > 1 ? ' ×' + c.finds.length : ''}</span>`;
const carImg = (f, alt) => `<img src="${src(f)}" alt="${esc(alt)}" draggable="false">`;
const tierClass = (c) => 't' + tierOf(c.finds.length).i;
const pct = (a, b) => Math.min(100, a / b * 100) + '%';
const badge = () => `<a class="lv" href="#jogo" aria-label="Nível ${game.level}, ${game.title}. Ver missões e conquistas"><b>${game.level}</b><span>${game.title}<i style="--v:${pct(game.xp - game.from, game.to - game.from)}"></i></span></a>`;
const BG = '<div class="low"></div><div class="floor"></div>';

/* ---------- Entrada ---------- */
function home() {
  document.body.classList.add('on-stage');
  // Uma só linha de aviso: primeiro o que bloqueia, depois a missão mais perto do fim
  const quest = game.missions.filter((m) => !m.done).sort((a, b) => b.n / b.goal - a.n / a.goal)[0], unsaved = finds.filter((f) => f.at > (+conf.get('backup') || 0)).length;
  const [to, text, side] = !conf.get('key') ? ['definicoes', 'Falta a chave do Gemini', 'Juntar'] : pending.length ? ['fila', `${many(pending.length, 'foto', 'fotos')} por identificar`, 'Ver'] : unsaved >= 15 ? ['definicoes', `${unsaved} scans sem cópia`, 'Guardar'] : quest ? ['jogo', quest.text, `${quest.n}/${quest.goal}`] : ['jogo', 'Missões da semana completas', ''];
  const brands = new Set(cards.map((c) => c.key.split('|')[0])).size, park_ = cards.filter((c) => c.cat).length, done = game.missions.filter((m) => m.done).length, won = game.awards.filter((a) => a.done).length;
  const last = [...cards].sort((a, b) => b.last - a.last).slice(0, 3);
  const spot = (href, title, sub, art) => `<a class="spot" href="#${href}"><div class="art">${art}</div><b>${title}</b><span>${sub}</span></a>`;
  view.innerHTML = `<section class="stage home">${BG}<div class="bar">${badge()}<span class="sp"></span><a class="ico" href="#definicoes" aria-label="Definições">${GEAR}</a></div><h1 class="name">CarScan</h1>
    <a class="btn w big" href="#scan">${CAM}Apanhar um carro</a>
    <nav class="spots" aria-label="Funcionalidades">${
    spot('stand', 'Stand', cards.length ? many(cards.length, 'carro', 'carros') : 'Ainda vazio', last.length ? `<div class="fan">${last.map((c) => `<img src="${small(face(c))}" alt="">`).reverse().join('')}</div>` : shape('c', 'silh'))}${
    spot('parque', 'Parque', `${park_} de ${MODELS.length} modelos`, `<div class="lots">${BRANDS.map((b, i) => `<i${i < brands ? ' class="on"' : ''}></i>`).join('')}</div>`)}${
    spot('jogo', 'Missões', `${done} de ${game.missions.length} esta semana`, `<div class="mini">${game.missions.map((m) => `<i style="--v:${pct(m.n, m.goal)}"></i>`).join('')}</div>`)}${
    spot('conquistas', 'Conquistas', `${won} de ${game.awards.length}`, wheel(won, won ? 't2' : 't1'))}</nav>
    <a class="quest" href="#${to}"><span>${esc(text)}</span><b>${side}</b></a></section>`;
  const st = $('.stage'); paint(st, null, 0); st.style.setProperty('--hz', '50%'); themeOf(st);
}

let current = '';
function garage() {
  document.body.classList.add('on-stage');
  const bar = (t) => `<div class="bar">${back('')}<span>${t}</span><span class="sp"></span><a class="ico" href="#parque" aria-label="Ver o parque, por marca">${GRID}</a></div>`;
  const shoot = `<a class="btn w big" href="#scan">${CAM}Apanhar um carro</a>`;
  if (!cards.length) {
    view.innerHTML = `<section class="stage">${BG}${bar('Stand')}<h1 class="name two-l" style="font-size:84px;margin-top:18px">Falta aqui um carro</h1><div class="car none">${shape('c', 'silh')}</div><p class="say">Fotografa um carro na rua e ele fica estacionado aqui.</p>${shoot}</section>`;
    const st = $('.stage'); paint(st, null, 0); horizon(st); themeOf(st); return;
  }
  const list = [...cards].sort((a, b) => b.last - a.last); let i = Math.max(0, list.findIndex((c) => c.key === current));
  view.innerHTML = `<section class="stage" aria-roledescription="carrossel">${BG}${bar(many(cards.length, 'carro no stand', 'carros no stand'))}<div class="make"></div><h1 class="name"></h1><button class="car"></button><div class="facts"></div><div class="strip">${list.map((c, n) => { const f = face(c); return `<button data-n="${n}" aria-label="${esc(makeOf(c) + ' ' + nameOf(c))}"><img src="${small(f)}" alt="" loading="lazy" decoding="async"></button>`; }).join('')}</div>${shoot}</section>`;
  const st = $('.stage'), car = $('.car'), thumbs = [...view.querySelectorAll('[data-n]')];
  const show = (n, dir) => {
    if (n < 0 || n >= list.length) return;
    i = n; const c = list[i], f = face(c); current = c.key;
    paint(st, f, c.rarity); themeOf(st);
    $('.make').innerHTML = esc(makeOf(c)) + chips(c); $('.name').textContent = nameOf(c); fit($('.name'));
    $('.facts').innerHTML = factsRow(f, c.rarity);
    car.className = `car ${tierClass(c)} ${dir > 0 ? 'r' : dir < 0 ? 'l' : ''}`; car.innerHTML = carImg(f, ''); car.setAttribute('aria-label', `Ver ficha: ${makeOf(c)} ${nameOf(c)}`);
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
const bay = (c, sub = true) => { const f = face(c); return `<a class="bay has" href="${link(c)}"><img class="${tierClass(c)}" src="${small(f)}" alt="" loading="lazy" decoding="async">${sub && !c.cat ? `<small>${esc(makeOf(c))}</small>` : ''}${esc(nameOf(c))}</a>`; };
function floor(bid) {
  const k = BRANDS.findIndex((x) => x.id === bid), b = BRANDS[k]; if (!b) return go('parque');
  const map = new Map(cards.map((c) => [c.key, c])), n = b.models.filter((m) => map.has(m.key)).length, left = b.models.length - n;
  view.innerHTML = top(b.make, 'parque', `${n}/${b.models.length}`) + `<div class="body"><p class="mut">Piso ${k + 1}. ${left ? `${many(left, 'lugar livre', 'lugares livres')}.` : 'Está cheio!'}</p><div class="bays">${b.models.map((m) => map.has(m.key) ? bay(map.get(m.key)) : `<div class="bay">${shape(m.shape)}${esc(m.name)}<small>${RARITY[m.rarity]}</small></div>`).join('')}</div></div>${dock}`;
}
/* ---------- Nível, missões e conquistas ---------- */
function gamePage() {
  const g = game, left = daysLeft(Date.now()), done = g.awards.filter((a) => a.done).length;
  view.innerHTML = `<header class="head"><div class="bar">${back('')}<span class="sp"></span><a class="ico" href="#parque" aria-label="Ver o parque, por marca">${GRID}</a></div><div class="rank">${wheel(g.level, 'lvup')}<div><h1>${g.title}</h1><p>${eur(g.xp)} pontos</p></div></div><div class="xp"><i style="--v:${pct(g.xp - g.from, g.to - g.from)}"></i></div><p class="xpt"><span>Nível ${g.level}</span><span>Faltam ${eur(g.to - g.xp)} para o ${g.level + 1}</span></p></header>
    <div class="body"><h2 style="margin-top:4px">Missões da semana</h2><p class="mut">${left === 1 ? 'Acabam hoje.' : `Acabam daqui a ${left} dias.`} As três juntas dão mais ${g.bonus} pontos.</p>${g.missions.map((m) => `<div class="mis${m.done ? ' ok' : ''}"><b>${esc(m.text)}</b><span>${m.done ? 'Feita' : `${m.n}/${m.goal}`}</span><div><i style="--v:${pct(m.n, m.goal)}"></i></div><small>+${m.xp} pontos</small></div>`).join('')}
    <div class="streak"><b>${g.streak}</b><span>${g.streak === 1 ? 'semana seguida' : 'semanas seguidas'} com scans.${g.streak && !g.thisWeek ? ' Faz um esta semana para não perderes a série.' : ''}</span></div>
    <h2 id="aw">Conquistas <small>${done}/${g.awards.length}</small></h2><div class="aw">${[...g.awards].sort((a, b) => b.done - a.done || b.n / b.goal - a.n / a.goal).map((a) => `<div class="${a.done ? 'on' : ''}">${wheel(a.mark, a.done ? 't2' : 'off')}<b>${esc(a.name)}</b><small>${esc(a.text)}</small><span>${a.done ? `+${a.xp}` : a.goal > 1 ? `${a.n}/${a.goal}` : `vale ${a.xp}`}</span></div>`).join('')}</div>
    <h2>Como se ganham pontos</h2><dl class="how">${[1, 2, 3, 4, 5].map((n) => `<dt>Modelo novo ${RARITY[n].toLowerCase()}</dt><dd>${[0, 10, 25, 60, 150, 400][n]}</dd>`).join('')}<dt>Marca nova</dt><dd>20</dd><dt>Clássico</dt><dd>30</dd><dt>Versão nova</dt><dd>15</dd><dt>Repetido, noutro dia</dt><dd>um quinto</dd><dt>Piso completo</dt><dd>500</dd></dl><p class="mut">Os repetidos sobem o nível da carta: Prata à 3.ª vez, Ouro à 6.ª e Diamante à 12.ª.</p></div>${dock}`;
}
function queue() {
  if (!pending.length) return go('');
  view.innerHTML = top('Por identificar', '') + `<div class="body"><p>Toca numa foto para saber que carro é.</p><div class="queue">${pending.map((p) => `<a href="#foto/${p.id}" aria-label="Foto de ${date(p.at)}"><img src="${src(p)}" alt="" loading="lazy"></a>`).join('')}</div></div>${dock}`;
}

/* ---------- Câmara ---------- */
let stream, turn = 0;
const stopCam = () => { stream?.getTracks().forEach((t) => t.stop()); stream = null; };
async function scan() {
  if (!conf.get('key')) toast('Podes fotografar já, mas só identificas depois de juntares a chave.');
  view.innerHTML = `<section class="camv"><div class="bar">${back('')}</div><div class="finder"><video playsinline muted></video><div class="guide"></div></div><p class="tip">Estaciona o carro inteiro dentro das linhas.</p><div class="zoom" hidden><input type="range" aria-label="Zoom"></div><button class="shutter" aria-label="Tirar fotografia" disabled></button></section>`;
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
    txt.textContent = e.name === 'NotAllowedError' ? 'O CarScan não tem acesso à câmara. Autoriza-a nas permissões do site, no Chrome, e volta aqui.' : e.name === 'NotFoundError' ? 'Não encontrei nenhuma câmara.' : 'Não consegui abrir a câmara. Fecha outras apps que a estejam a usar e tenta de novo.';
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
  $('.finder').replaceChildren(c); $('.tip').innerHTML = '<span class="spin" style="vertical-align:-5px"></span> A tapar caras…'; $('.shutter').style.visibility = 'hidden'; $('.zoom').hidden = true; stopCam();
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
  try { await put('pending', p); } catch { toast('Não consegui guardar a foto. O telemóvel pode estar sem espaço.'); return go('scan'); }
  navigator.storage?.persist?.(); pending.unshift(p); location.replace('#foto/' + p.id);
}
async function review(orig, me) {
  view.innerHTML = `<section class="camv"><div class="bar">${back('')}</div><div class="finder"></div><p class="tip" role="status"><span class="spin" style="vertical-align:-5px"></span> A tapar caras…</p><div class="acts"><button class="btn" id="again">Repetir</button><button id="send" class="btn y" disabled>Que carro é?</button></div></section>`;
  const c = Object.assign(document.createElement('canvas'), { width: orig.width, height: orig.height }), g = c.getContext('2d');
  $('.finder').append(c); g.drawImage(orig, 0, 0);
  let auto = [], mine = [];
  const draw = () => { g.drawImage(orig, 0, 0); for (const b of [...auto, ...mine]) hide(g, b); };
  $('#again').onclick = () => { if (mine.length) { mine.pop(); draw(); label(); } else route(); };
  let state = '';
  const label = () => { $('.tip').innerHTML = `${state}<br><small>Queres tapar mais alguma coisa? Toca nela.</small>`; $('#again').textContent = mine.length ? 'Desfazer' : 'Repetir'; };
  c.onclick = (e) => { const r = c.getBoundingClientRect(), s = c.width * 0.09; mine.push({ x: (e.clientX - r.left) / r.width * c.width - s / 2, y: (e.clientY - r.top) / r.height * c.height - s / 2, w: s, h: s }); draw(); if (state) label(); };
  try {
    auto = await findFaces(orig);
    if (me !== turn) return;
    state = auto.length ? `Tapei ${many(auto.length, 'cara', 'caras')}.` : 'Não encontrei caras na foto.';
  } catch {
    if (me !== turn) return;
    state = '<b>A desfocagem automática falhou.</b> Tapa tu as caras antes de continuar.';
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
  const file = new File([f.photo], 'carro.jpg', { type: 'image/jpeg' });
  toast('No menu, escolhe a app Google ou o Lens.');
  try { if (!navigator.canShare?.({ files: [file] })) throw 0; await navigator.share({ files: [file] }); }
  catch (e) { if (e?.name === 'AbortError') return; Object.assign(document.createElement('a'), { href: src(f), download: 'carro.jpg' }).click(); toast('Guardei a foto nas Transferências. Abre-a no Google Lens.'); }
}
async function photo(pid) {
  const p = pending.find((x) => x.id === pid), me = turn;
  if (!p) return go('');
  const head = `${top('Que carro é este?', '')}<img class="wide" src="${src(p)}" alt="A tua fotografia"><div class="body" style="padding-bottom:0">`;
  const remove = async () => { await del('pending', p.id); forget(p.id); await refresh(); toast('Foto apagada.'); go(''); };
  if (!p.result) {
    view.innerHTML = head + '<p role="status" style="display:flex;gap:12px;align-items:center;font-size:20px;font-weight:700"><span class="spin"></span>A identificar…</p>';
    try { await read(p); } catch (e) {
      if (me !== turn) return;
      view.innerHTML = head + `<div class="warn"><h3>Ainda não deu</h3><p>${esc(e.message)}</p><p>A foto fica guardada. Podes identificá-la mais tarde.</p></div><div class="stack">${e.kind === 'key' ? '<a class="btn y" href="#definicoes">Abrir Definições</a>' : ''}<button id="retry" class="btn k">Tentar outra vez</button><div class="two"><button id="hand" class="btn">Escolher à mão</button><button id="lens" class="btn">2.ª opinião</button></div><button id="rm" class="btn quiet danger">Apagar foto</button></div>`;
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
  const row = `<div class="two"><button id="hand" class="btn">Outro modelo</button><button id="lens" class="btn${why ? ' k' : ''}">2.ª opinião</button></div>`;
  const draw = () => {
    view.innerHTML = head + (why ? `<div class="warn"><h3>Não tenho a certeza</h3><p>${esc(why)} Confirma, escolhe outro modelo ou pede uma 2.ª opinião ao Google Lens.</p></div>` : '') +
      (list.length ? `<div role="radiogroup" aria-label="Palpites" class="stack">${list.map((c, i) => `<button class="pick" role="radio" aria-checked="${i === sel}" data-i="${i}"><b>${esc(c.cat ? full(c.cat.make, c.cat.name) : full(c.make, c.model))}</b><span>${+c.confidence || 0}%</span><small>${esc([c.version, c.generation, c.year_from && `${c.year_from} a ${c.year_to}`, c.cat ? '' : 'fora do catálogo'].filter(Boolean).join(' · '))}</small></button>`).join('')}</div>` : '<p>Não reconheci nenhum carro nesta foto.</p>') +
      `<button id="rm" class="btn quiet danger">Apagar foto</button><div class="fix">${list.length ? '<button id="ok" class="btn y big">É este. Abrir o portão</button>' : ''}${row}</div>`;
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
  view.innerHTML = `<section class="stage enter">${BG}<div class="door"><p role="status"><span class="spin"></span><span id="say">A abrir o portão…</span></p></div></section>`;
  const st = $('.stage'); paint(st, null, 1);
  // Se a ficha já chegou, usa-a; senão o portão abre na mesma e ela preenche-se depois
  const full_ = await Promise.race([sheet(p, m.make, m.model).catch(() => null), new Promise((r) => setTimeout(r, d ? 250 : 2500))]);
  const f = { id: p.id, at: p.at, photo: p.photo, ...m, ...facts({ ...d, ...clean(full_), color: d?.color || full_?.color }), confidence: pos(d?.confidence), doubt: why, needs: !full_, thumb: await shrink(p.photo).catch(() => null) };
  const before = cards.find((c) => c.key === f.key), was = before?.rarity || 0, vers = before?.versions.length || 0, old = game, oldTier = before ? tierOf(before.finds.length).i : 0;
  try { await put('finds', f); await del('pending', p.id); } catch { toast('Não consegui guardar. O telemóvel pode estar sem espaço.'); return route(); }
  await refresh();
  if (f.needs) fill(f);
  if (me !== turn) return;
  const c = cards.find((x) => x.key === f.key), b = c.cat && BRANDS.find((x) => x.make === c.cat.make), n = b ? b.models.filter((x) => cards.some((y) => y.key === x.key)).length : 0, left = b ? b.models.length - n : 0;
  current = c.key;
  const title = !before ? (c.cat ? 'Acabou de entrar' : 'Descoberta especial') : c.rarity > was ? 'Subiu de raridade!' : c.versions.length > vers ? 'Nova versão!' : 'Já cá tinhas um';
  const say = !c.cat ? 'Não está no catálogo, mas tem lugar no teu stand.' : before ? `É a ${c.finds.length}.ª vez que apanhas este modelo.` : left ? `É o teu ${n}.º ${b.make}. ${left === 1 ? 'Falta 1' : `Faltam ${left}`} para encheres o piso.` : `Encheste o piso da ${b.make}!`;
  const r = rarityOf(f); paint(st, f, r); themeOf(st);
  const x = game.log.get(f.id), gained = game.xp - old.xp, tier = tierOf(c.finds.length);
  st.insertAdjacentHTML('beforeend', `<div class="bar"><span>${title}</span></div><div class="make">${esc(makeOf(c))}${chips(c)}</div><h1 class="name">${esc(nameOf(c))}</h1><div class="car ${tierClass(c)}">${carImg(f, full(makeOf(c), nameOf(c)))}</div><div class="win"><div><b id="pts">+${gained}</b><span>pontos</span></div><ul>${[...x.lines, ...(gained > x.gain ? [['Missões e conquistas', gained - x.gain]] : [])].map(([t, n]) => `<li>${t}<b>+${n}</b></li>`).join('') || '<li>Este modelo já deu pontos hoje</li>'}</ul></div><p class="say">${esc(say)}${tier.next && before ? ` ${tier.next[1] - c.finds.length === 1 ? 'Falta 1' : 'Faltam ' + (tier.next[1] - c.finds.length)} para a carta ${tier.next[0]}.` : ''}</p><div style="display:grid;grid-template-columns:1fr 1.4fr;gap:12px"><a class="btn" href="${link(c)}">Ver ficha</a><a class="btn w" href="#stand">Estacionar</a></div>`);
  fit($('.name')); horizon(st);
  // Prémios que este scan desbloqueou, mostrados um a um
  const prizes = [
    ...(tier.i > oldTier ? [{ cls: 't' + tier.i, mark: '×' + tier.at, kind: `Carta ${tier.name}`, name: full(makeOf(c), nameOf(c)), text: `Já apanhaste este modelo ${c.finds.length} vezes.` }] : []),
    ...game.missions.filter((m, i) => m.done && !(old.missions[i].text === m.text && old.missions[i].done)).map((m) => ({ cls: 'q', mark: 'OK', kind: 'Missão completa', name: m.text, text: `+${m.xp} pontos` })),
    ...(game.missions.every((m) => m.done) && !old.missions.every((m) => m.done) ? [{ cls: 't3', mark: '3/3', kind: 'Semana perfeita', name: 'Três em três', text: `+${game.bonus} pontos` }] : []),
    ...game.awards.filter((a, i) => a.done && !old.awards[i].done).map((a) => ({ cls: 't2', mark: a.mark, kind: 'Conquista', name: a.name, text: `${a.text}. +${a.xp} pontos` })),
    ...(game.level > old.level ? [{ cls: 'lvup', mark: game.level, kind: 'Subiste de nível', name: game.title, text: `Nível ${game.level + 1} daqui a ${eur(game.to - game.xp)} pontos` }] : [])];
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
  d.innerHTML = `<p>${esc(p.kind)}</p>${wheel(p.mark, p.cls)}<h2>${esc(p.name)}</h2><p>${esc(p.text)}</p><button class="btn y big">${list.length ? 'Seguinte' : 'Boa!'}</button>`;
  $('.stage')?.append(d); navigator.vibrate?.(60);
  const b = $('button', d); b.focus(); b.onclick = () => { d.remove(); award(list); };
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
  const c = cards.find((x) => x.key === key); if (!c) return go('stand');
  document.body.classList.add('on-stage'); current = key;
  const f = c.finds.find((x) => x.id === fid) || face(c), r = rarityOf(f), name = full(makeOf(c), nameOf(c));
  const rows = [['Preço estimado', span(f.priceMin, f.priceMax, ' €')], ['Cor', f.color], ['Geração', f.generation], ['Carroçaria', f.body], ['Anos', f.yearFrom && (f.yearFrom === f.yearTo ? f.yearFrom : `${f.yearFrom} a ${f.yearTo}`)], ['Potência', span(f.powerMin, f.powerMax, ' cv')], ['Motores', f.engines], ['Combustível', f.fuel], ['Encontrado', date(f.at)], ['Pontos deste scan', String(game.log.get(f.id)?.gain ?? 0)]].filter((x) => x[1]);
  view.innerHTML = `<section class="stage card">${BG}<div class="bar">${back('stand')}<span class="sp"></span>${c.cat ? `<a class="pill" href="#piso/${encodeURIComponent(norm(c.cat.make))}">Piso ${esc(c.cat.make)}</a>` : ''}</div><div class="make">${esc(makeOf(c))}${chips(c)}</div><h1 class="name">${esc(nameOf(c))}</h1><div class="car ${tierClass(c)}" style="cursor:default">${carImg(f, name)}</div><div class="facts">${factsRow(f, r)}</div></section><div class="sheet">` +
    (c.finds.length > 1 ? `<div class="shots">${c.finds.toReversed().map((x) => `<button data-f="${x.id}" aria-pressed="${x === f}" aria-label="Foto de ${date(x.at)}"><img src="${small(x)}" alt="" loading="lazy" decoding="async"></button>`).join('')}</div>` : '') +
    `<dl>${rows.map(([a, b]) => `<dt>${a}</dt><dd>${esc(b)}</dd>`).join('')}</dl><p class="mut">Os dados são estimativas da IA a partir da foto${f.priceAt ? `, feitas em ${date(f.priceAt)}` : ''}. O preço é o de um usado normal em Portugal, não o deste carro.</p><div class="stack"><div class="two"><button id="swap" class="btn w">Mudar modelo</button><button id="lens" class="btn">2.ª opinião</button></div><button id="edit" class="btn">Corrigir dados</button><button id="est" class="btn">${f.priceMin ? 'Estimar outra vez' : 'Pedir detalhes à IA'}</button><button id="rm" class="btn quiet danger">Apagar este scan</button></div></div>`;
  const st = $('.stage'); for (const e of [st, $('.sheet')]) paint(e, f, r); $('.sheet').style.setProperty('--low', 'oklch(.3 calc(var(--c)*.75) var(--h))');
  themeOf(st); fit($('.name')); horizon(st);
  view.querySelectorAll('[data-f]').forEach((b) => b.onclick = () => card(key, b.dataset.f));
  $('#edit').onclick = () => edit(f); $('#lens').onclick = () => second(f); $('#swap').onclick = () => swap(f, () => card(key, f.id));
  $('#est').onclick = async (e) => {
    const me = turn; e.target.disabled = true; e.target.textContent = 'A perguntar…';
    try { Object.assign(f, facts(await details(f.make, f.model, f.photo))); await put('finds', f); await refresh(); toast('Ficha atualizada.'); } catch (x) { toast(x.message); }
    if (me === turn) card(key, f.id);
  };
  let armed; $('#rm').onclick = async (e) => {
    if (!armed) { armed = true; e.target.textContent = 'Toca outra vez para apagar'; setTimeout(() => { armed = false; if (e.target.isConnected) e.target.textContent = 'Apagar este scan'; }, 4000); return; }
    await del('finds', f.id); forget(f.id); await refresh(); toast('Scan apagado.'); cards.some((x) => x.key === key) ? card(key) : go('stand');
  };
}
function swap(f, back_) {
  turn++; document.body.classList.remove('on-stage'); themeOf(); scrollTo(0, 0);
  picker(top('Mudar modelo', link(f).slice(1)) + '<div class="body" style="padding-bottom:32px">', async (m) => {
    // Os dados antigos eram de outro carro: guarda só a cor e pede uma ficha nova
    Object.assign(f, facts({ color: f.color }), m, { confidence: 0, needs: true });
    await put('finds', f); await refresh(); history.replaceState(null, '', link(f)); card(f.key, f.id); toast('Modelo mudado. A ficha está a ser preenchida.'); fill(f);
  }, back_);
}
function edit(f) {
  document.body.classList.remove('on-stage'); themeOf(); scrollTo(0, 0);
  const head = top('Corrigir dados', link(f).slice(1)) + '<div class="body" style="padding-bottom:32px">';
  view.innerHTML = head + `<label>Modelo<button id="model" class="btn">${esc(full(f.make, f.model))}</button></label><form id="fm"><div class="two"><label>Ano, desde<input id="y1" inputmode="numeric" value="${f.yearFrom || ''}"></label><label>até<input id="y2" inputmode="numeric" value="${f.yearTo || ''}"></label></div><p class="mut">Se souberes o ano certo, escreve-o nos dois. Com 30 anos ou mais, o carro ganha o selo de clássico.</p><label>Versão<input id="ve" maxlength="60" value="${esc(f.version)}" placeholder="Ex.: GTI"></label><label>Cor<input id="co" maxlength="40" value="${esc(f.color)}"></label><div class="stack"><button class="btn y">Guardar</button><button type="button" id="no" class="btn quiet">Cancelar</button></div></form>`;
  $('#no').onclick = () => card(f.key, f.id);
  $('#model').onclick = () => swap(f, () => edit(f));
  $('#fm').onsubmit = async (e) => {
    e.preventDefault();
    const max = new Date().getFullYear() + 1, ys = ['#y1', '#y2'].map((s) => $(s).value.trim());
    if (ys.some((y) => y && !(/^\d{4}$/.test(y) && y >= 1885 && y <= max))) return toast(`Escreve o ano com quatro algarismos, entre 1885 e ${max}.`);
    [f.yearFrom, f.yearTo] = range(...ys); f.version = $('#ve').value.trim(); f.color = $('#co').value.trim();
    await put('finds', f); await refresh(); toast('Guardado.'); card(f.key, f.id);
  };
}

/* ---------- Definições ---------- */
const speed = () => { try { const p = JSON.parse(conf.get('perf')), n = (v) => (v / 1000).toLocaleString('pt-PT', { maximumFractionDigits: 1, minimumFractionDigits: 1 }) + ' s'; return `<h2>Velocidade do último scan</h2><p>Tapar caras: ${n(p.faces)}<br>Resposta da IA: ${n(p.ai)}${p.all ? `<br><b>Total: ${n(p.all)}</b>` : ''}</p>`; } catch { return ''; } };
function settings() {
  const key = conf.get('key'), model = conf.get('model') || DEFAULT_MODEL, b = +conf.get('backup');
  view.innerHTML = top('Definições', '') +
    `<div class="body" style="padding-bottom:32px"><h2 style="margin-top:0">Chave do Gemini</h2><p>Cria uma chave gratuita no <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">Google AI Studio</a>, sem associar cartão. Fica só neste telemóvel e nunca entra na cópia de segurança.</p><label>Chave<input id="key" type="password" autocomplete="off" spellcheck="false" value="${esc(key)}"></label><label>Modelo de IA<select id="model"><option>${esc(model)}</option></select></label><button id="check" class="btn y">Verificar e guardar</button>
    <h2>Cópia de segurança</h2><p>O teu stand vive só neste telemóvel. Guarda uma cópia de vez em quando, por exemplo no Google Drive.</p><p class="mut">${b ? 'Última cópia: ' + date(b) : 'Ainda não fizeste nenhuma cópia.'}</p><div class="stack"><button id="exp" class="btn k"${finds.length + pending.length ? '' : ' disabled'}>Guardar cópia</button><button id="imp" class="btn">Recuperar de uma cópia</button><input id="file" type="file" hidden></div>
    <h2>Privacidade</h2><p>As caras são tapadas no telemóvel, antes de a foto ser guardada ou enviada. As matrículas ficam visíveis. A foto vai para a Google, que no plano gratuito a pode usar para melhorar os seus produtos.</p><label style="display:flex;align-items:center;gap:12px;font-size:17px;color:inherit"><input id="rev" type="checkbox" style="width:26px;min-height:26px;flex:none"${conf.get('review') ? ' checked' : ''}>Rever cada foto antes de a enviar (mais lento)</label><p id="det" class="mut">A verificar o detetor…</p>${speed()}
    <h2>Apagar</h2><button id="wipe" class="btn danger">Apagar todos os carros</button></div>`;
  $('#rev').onchange = (e) => conf.set('review', e.target.checked ? '1' : '');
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
    forgetAll(); await refresh(); tidy(); if (location.hash === '#definicoes') settings();
  };
  let armed; $('#wipe').onclick = async (e) => {
    if (!armed) { armed = true; e.target.textContent = 'Toca outra vez: apaga tudo, sem volta'; setTimeout(() => { armed = false; if (e.target.isConnected) e.target.textContent = 'Apagar todos os carros'; }, 5000); return; }
    await wipe(); forgetAll(); await refresh(); toast('Stand apagado.'); settings();
  };
  warmUp().then(() => 'Detetor de caras pronto, mesmo sem internet.', () => 'Falta descarregar o detetor de caras. Liga-te à internet e volta aqui.').then((t) => { if ($('#det')) $('#det').textContent = t; });
}

/* ---------- Navegação ---------- */
function route() {
  turn++; stopCam(); document.body.classList.remove('on-stage'); themeOf();
  let [page, arg] = location.hash.slice(1).split('/'); try { arg = decodeURIComponent(arg || ''); } catch { arg = ''; }
  ({ parque: park, caderneta: park, piso: () => floor(arg), marca: () => floor(arg), fila: queue, jogo: gamePage, conquistas: gamePage, stand: garage, scan, foto: () => photo(arg), carro: () => card(arg), carta: () => card(arg), definicoes: settings }[page] || home)();
  scrollTo(0, 0);
  if (page === 'conquistas') $('#aw')?.scrollIntoView();
}
addEventListener('hashchange', route);
addEventListener('resize', () => { const s = $('.stage'), n = $('.stage .name'); if (s) { if (n && cards.length) fit(n); horizon(s); } });
document.addEventListener('visibilitychange', () => { if (location.hash !== '#scan') return; if (document.hidden) { if (stream) { stopCam(); view.dataset.paused = 1; } } else if (view.dataset.paused) { delete view.dataset.paused; route(); } });
try { await refresh(); route(); } catch (e) { console.error(e); view.innerHTML = '<div class="body"><h2>Não consigo abrir o stand</h2><p>O Chrome está a bloquear o armazenamento deste site. Sai do modo anónimo ou liberta espaço, e volta a abrir a app.</p></div>'; }
const start = () => setTimeout(async () => {
  warmUp().catch(() => {});
  await tidy();
}, 800);
// Trabalho de fundo: miniaturas em falta, restos de versões antigas e fichas por preencher
async function tidy() {
  for (const f of [...finds]) if (!f.thumb || 'cut' in f) { delete f.cut; delete f.tint; delete f.cutTried; delete f.usePhoto; f.thumb ||= await shrink(f.photo).catch(() => null); await put('finds', f).catch(() => {}); }
  if (navigator.onLine && conf.get('key')) for (const f of finds.filter((x) => x.needs).slice(0, 5)) await fill(f);
}
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(start, start); else start();
