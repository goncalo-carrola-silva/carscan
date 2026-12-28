import { BRANDS, MODELS, BY_KEY, RARITY, norm } from './catalog.js';
import { findModel, guesses, doubt, rarityOf, isClassic, toCards, keyOf } from './match.js';
import { all, put, del, wipe, conf, exportAll, importAll } from './db.js';
import { identify, details, listModels, DEFAULT_MODEL } from './ai.js';
import { warmUp, findPrivate, hide } from './blur.js';

const $ = (s, r = document) => r.querySelector(s), view = $('#view');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const eur = (n) => n.toLocaleString('pt-PT', { useGrouping: 'always' });
const date = (t) => new Date(t).toLocaleDateString('pt-PT', { day: 'numeric', month: 'short', year: 'numeric' });
const many = (n, one, more) => `${n} ${n === 1 ? one : more}`;
let finds = [], pending = [], cards = [];
const refresh = async () => { [finds, pending] = await Promise.all([all('finds'), all('pending')]); finds.sort((a, b) => b.at - a.at); pending.sort((a, b) => b.at - a.at); cards = toCards(finds); };
let tt; const toast = (t) => { const e = $('#toast'); e.textContent = t; e.className = 'on'; clearTimeout(tt); tt = setTimeout(() => e.className = '', 4500); };
const go = (h) => { if (location.hash === '#' + h) route(); else location.hash = h; };

// Endereços das fotos, reaproveitados entre ecrãs
const urls = new Map();
const src = (f) => { if (!urls.has(f.id)) urls.set(f.id, URL.createObjectURL(f.photo)); return urls.get(f.id); };
const forget = (i) => { if (urls.has(i)) { URL.revokeObjectURL(urls.get(i)); urls.delete(i); } };

const SHAPES = {
  h: 'M6 38c0-9 5-12 16-14L38 11c3-2 6-3 11-3h29c6 0 9 2 12 7l6 11c4 2 5 5 5 12v4H6z',
  s: 'M4 39c0-8 4-11 18-13l17-11c4-3 8-4 14-4h14c7 0 11 2 16 6l11 9c12 1 15 4 15 10v5H4z',
  u: 'M6 38V29c0-4 4-6 16-8L36 8c2-2 5-3 9-3h42c5 0 8 2 10 6l5 11c2 3 2 6 2 11v5z',
  c: 'M2 39c0-7 6-10 24-13l18-9c5-3 9-4 14-4 11 0 19 4 28 11 14 1 20 4 20 11v5H2z',
  v: 'M5 39V27l12-7L31 6c2-2 5-3 9-3h58c5 0 7 3 7 7v29z' };
const shape = (s) => `<svg viewBox="0 0 110 50" aria-hidden="true"><path d="${SHAPES[s] || SHAPES.s}"/><circle cx="26" cy="40" r="8"/><circle cx="84" cy="40" r="8"/></svg>`;
const BACK = '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>', GEAR = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.2"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.2 2.2M16.2 16.2l2.2 2.2M18.4 5.6l-2.2 2.2M7.8 16.2l-2.2 2.2"/></svg>';
const top = (t, sub = '', back) => `<header class="top"><div class="row">${back ? `<a class="ico" href="#${back}" aria-label="Voltar">${BACK}</a>` : ''}<h1 style="flex:1">${esc(t)}</h1>${back ? '' : `<a class="ico" href="#definicoes" aria-label="Definições">${GEAR}</a>`}</div>${sub}</header>`;
const sticker = (c, link = true) => {
  const f = c.finds.findLast((x) => rarityOf(x) === c.rarity) || c.finds.at(-1);
  return `<${link ? `a href="#carta/${encodeURIComponent(c.key)}"` : 'div'} class="st r${c.rarity}"><div class="ph"><img src="${src(f)}" alt="" loading="lazy"></div>${c.classic ? '<span class="seal">Clássico</span>' : ''}<div class="cap"><small>${esc(c.cat?.make || c.make)}</small><b>${esc(c.cat?.name || c.model)}</b></div><div class="rb"><span>${RARITY[c.rarity]}</span><span>${c.finds.length > 1 ? '×' + c.finds.length : ''}</span></div></${link ? 'a' : 'div'}>`;
};
const inCat = () => cards.filter((c) => c.cat);

/* ---------- Garagem ---------- */
function garage() {
  const brands = new Set(cards.map((c) => c.key.split('|')[0])).size, sort = conf.get('sort') || 'recent';
  const list = [...cards].sort({ recent: (a, b) => b.last - a.last, rarity: (a, b) => b.rarity - a.rarity || b.last - a.last, brand: (a, b) => a.key.localeCompare(b.key) }[sort]);
  const since = finds.filter((f) => f.at > (+conf.get('backup') || 0)).length;
  view.innerHTML = top('Garagem', `<div class="nums"><div><b>${cards.length}</b>${cards.length === 1 ? 'modelo' : 'modelos'}</div><div><b>${brands}</b>${brands === 1 ? 'marca' : 'marcas'}</div><div><b>${finds.length}</b>${finds.length === 1 ? 'scan' : 'scans'}</div></div>`) +
    (conf.get('key') ? '' : `<div class="box warn"><h3>Falta a chave do Gemini</h3><p>É ela que permite reconhecer os carros. É gratuita e fica só neste telemóvel.</p><a class="btn p" href="#definicoes">Juntar a chave</a></div>`) +
    (pending.length ? `<div class="box warn"><h3>${many(pending.length, 'foto por identificar', 'fotos por identificar')}</h3><p>Toca numa foto para a identificar.</p><div class="strip">${pending.map((p) => `<button data-p="${p.id}" aria-label="Identificar foto de ${date(p.at)}"><img src="${src(p)}" alt=""></button>`).join('')}</div></div>` : '') +
    (since >= 15 ? `<div class="box"><p>Tens ${since} scans sem cópia de segurança. Se limpares os dados do Chrome, perdes a garagem.</p><a class="btn" href="#definicoes">Fazer cópia</a></div>` : '') +
    (cards.length ? `<div class="sort"><select id="sort" aria-label="Ordenar"><option value="recent">Mais recentes</option><option value="rarity">Mais raros</option><option value="brand">Por marca</option></select></div><div class="grid">${list.map((c) => sticker(c)).join('')}</div>` :
      `<div class="box"><h3>A garagem está vazia</h3><p>Aponta a câmara a um carro na rua. O primeiro cromo é o mais fácil.</p><a class="btn p" href="#scan">Fazer o primeiro scan</a></div>`);
  if ($('#sort')) { $('#sort').value = sort; $('#sort').onchange = (e) => { conf.set('sort', e.target.value); garage(); }; }
  view.querySelectorAll('[data-p]').forEach((b) => b.onclick = () => go('foto/' + b.dataset.p));
}

/* ---------- Caderneta ---------- */
function album() {
  const have = inCat(), extra = cards.filter((c) => !c.cat), has = new Set(have.map((c) => c.key));
  const rows = BRANDS.map((b) => ({ b, n: b.models.filter((m) => has.has(m.key)).length })).sort((x, y) => (y.n > 0) - (x.n > 0) || x.b.make.localeCompare(y.b.make, 'pt'));
  view.innerHTML = top('Caderneta', `<div class="nums"><div><b>${have.length}</b>de ${MODELS.length} modelos</div><div><b>${rows.filter((r) => r.n).length}</b>de ${BRANDS.length} marcas</div><div><b>${extra.length}</b>${extra.length === 1 ? 'descoberta especial' : 'descobertas especiais'}</div></div>`) +
    `<div class="box"><h3>Por raridade</h3>${[1, 2, 3, 4, 5].map((r) => { const t = MODELS.filter((m) => m.rarity === r), n = t.filter((m) => has.has(m.key)).length; return `<div class="rrow r${r}"><span>${RARITY[r]}</span><div class="bar"><i style="--v:${n / t.length * 100}%"></i></div><span>${n}/${t.length}</span></div>`; }).join('')}</div>` +
    (extra.length ? `<h2>Descobertas especiais</h2><p class="mut">Carros que não estão no catálogo.</p><div class="grid">${extra.map((c) => sticker(c)).join('')}</div>` : '') +
    `<h2>Marcas</h2>${rows.map(({ b, n }) => `<a class="brand${n ? '' : ' zero'}" href="#marca/${encodeURIComponent(b.id)}"><b>${esc(b.make)}</b><span>${n}/${b.models.length}</span><div class="bar"><i style="--v:${n / b.models.length * 100}%"></i></div></a>`).join('')}`;
}
function brandPage(bid) {
  const b = BRANDS.find((x) => x.id === bid); if (!b) return go('caderneta');
  const map = new Map(cards.map((c) => [c.key, c])), n = b.models.filter((m) => map.has(m.key)).length, left = b.models.length - n;
  view.innerHTML = top(b.make, `<p style="margin:10px 0 8px">${n} de ${b.models.length} modelos. ${left ? (left === 1 ? 'Falta 1.' : `Faltam ${left}.`) : 'Página completa!'}</p><div class="bar" style="--c:#fff;background:#ffffff40"><i style="--v:${n / b.models.length * 100}%"></i></div>`, 'caderneta') +
    `<div class="grid">${b.models.map((m) => map.has(m.key) ? sticker(map.get(m.key)) : `<div class="slot r${m.rarity}"><span>N.º ${m.n}</span>${shape(m.shape)}<div><b>${esc(m.name)}</b><span class="rr">${RARITY[m.rarity]}</span></div></div>`).join('')}</div>`;
}

/* ---------- Câmara ---------- */
let stream, turn = 0;
const stopCam = () => { stream?.getTracks().forEach((t) => t.stop()); stream = null; };
async function scan() {
  if (!conf.get('key')) toast('Podes fotografar já, mas só identificas depois de juntares a chave.');
  document.body.classList.add('cam');
  view.innerHTML = `<div class="finder"><video playsinline muted></video><div class="g"><i></i><i></i><i></i><i></i></div></div><p class="camtxt">Enquadra o carro inteiro dentro dos cantos.</p><div class="zoom" hidden><span aria-hidden="true">1×</span><input type="range" aria-label="Zoom"><span aria-hidden="true">+</span></div><button class="shutter" aria-label="Tirar fotografia" disabled></button>`;
  const me = turn, video = $('video'), btn = $('.shutter'), txt = $('.camtxt');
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
  view.innerHTML = `<div class="finder"></div><p class="camtxt" role="status"><span class="spin" style="display:inline-block;vertical-align:-5px"></span> A esconder caras e matrículas…</p><div class="acts"><button id="again">Repetir</button><button id="send" class="p" disabled>Identificar</button></div>`;
  const c = Object.assign(document.createElement('canvas'), { width: orig.width, height: orig.height }), g = c.getContext('2d');
  $('.finder').append(c); g.drawImage(orig, 0, 0);
  let auto = [], mine = [];
  const draw = () => { g.drawImage(orig, 0, 0); for (const b of [...auto, ...mine]) hide(g, b); };
  $('#again').onclick = () => { if (mine.length) { mine.pop(); draw(); label(); } else route(); };
  let state = '';
  const label = () => { $('.camtxt').innerHTML = `${state}<br><small>Escapou alguma? Toca nela para a tapar.</small>`; $('#again').textContent = mine.length ? 'Desfazer' : 'Repetir'; };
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
    try { const p = { id: id(), at: Date.now(), photo }; await put('pending', p); navigator.storage?.persist?.(); await refresh(); location.replace('#foto/' + p.id); }
    catch { e.target.disabled = false; toast('Não consegui guardar a foto. O telemóvel pode estar sem espaço.'); }
  };
}

/* ---------- Identificar e confirmar ---------- */
const busy = new Map();
const read = (p) => { if (!busy.has(p.id)) busy.set(p.id, identify(p.photo).then(async (r) => { p.result = r; if (pending.some((x) => x.id === p.id)) await put('pending', p); return r; }).finally(() => busy.delete(p.id))); return busy.get(p.id); };
async function photo(pid) {
  const p = pending.find((x) => x.id === pid), me = turn;
  if (!p) return go('garagem');
  const head = `${top('Que carro é este?', '', 'garagem')}<img class="photo" style="margin-top:-18px" src="${src(p)}" alt="A tua fotografia">`;
  const remove = async () => { await del('pending', p.id); forget(p.id); await refresh(); toast('Foto apagada.'); go('garagem'); };
  if (!p.result) {
    view.innerHTML = head + '<div class="box" role="status" style="display:flex;gap:12px;align-items:center"><span class="spin"></span>A identificar…</div>';
    try { await read(p); } catch (e) {
      if (me !== turn) return;
      view.innerHTML = head + `<div class="box warn"><h3>Ainda não deu</h3><p>${esc(e.message)}</p><p>A foto está guardada na garagem. Podes identificá-la mais tarde.</p></div><div class="stack">${e.kind === 'key' ? '<a class="btn p" href="#definicoes">Abrir Definições</a>' : ''}<button id="retry">Tentar outra vez</button><button id="hand" class="quiet">Escolher o modelo à mão</button><button id="rm" class="quiet danger">Apagar foto</button></div>`;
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
  const ask = `<button id="lens"${why ? ' class="p"' : ' class="quiet"'}>Pedir segunda opinião</button>`;
  const draw = () => {
    view.innerHTML = head + (why ? `<div class="box warn"><h3>Não tenho a certeza</h3><p>${esc(why)} Confirma antes de colar na caderneta.</p>${ask}<small>Escolhe a app Google ou o Lens no menu que abre.</small></div>` : '') +
      (list.length ? `<div role="radiogroup" aria-label="Palpites" class="stack">${list.map((c, i) => `<button class="pick" role="radio" aria-checked="${i === sel}" data-i="${i}"><b>${esc(c.cat ? c.cat.make + ' ' + c.cat.name : c.make + ' ' + c.model)}</b><span>${+c.confidence || 0}%</span><small>${esc([c.version, c.generation, c.year_from && `${c.year_from} a ${c.year_to}`, c.cat ? '' : 'fora do catálogo'].filter(Boolean).join(' · '))}</small></button>`).join('')}</div>` : '<p>Não reconheci nenhum carro nesta foto.</p>') +
      `<div class="stack">${list.length ? '<button id="ok" class="p">É este. Colar na caderneta</button>' : ''}<button id="hand">É outro modelo</button>${why ? '' : ask}<button id="rm" class="quiet danger">Apagar foto</button></div>`;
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
  const me = turn;
  if (!d) {
    view.innerHTML = `<div class="new"><span class="spin"></span><p>A preencher a ficha do ${esc(m.make)} ${esc(m.model)}…</p></div>`;
    try { d = await details(m.make, m.model, p.photo); } catch { toast('Cromo colado sem detalhes. Podes pedi-los mais tarde na ficha.'); }
  }
  // Com o ano conhecido, um "Mini" ou "Beetle" pode ser a carta clássica
  const f = { id: p.id, at: p.at, photo: p.photo, ...m, ...facts(d), confidence: pos(d?.confidence), doubt: why };
  const before = cards.find((c) => c.key === f.key), was = before?.rarity || 0, vers = before?.versions.length || 0;
  try { await put('finds', f); await del('pending', p.id); } catch { toast('Não consegui guardar. O telemóvel pode estar sem espaço.'); return route(); }
  await refresh();
  if (me !== turn) return;
  const c = cards.find((x) => x.key === f.key), b = BRANDS.find((x) => x.id === f.key.split('|')[0]), n = b ? b.models.filter((x) => cards.some((y) => y.key === x.key)).length : 0;
  const title = !before ? (c.cat ? 'Novo cromo!' : 'Descoberta especial!') : c.rarity > was ? 'A carta subiu de raridade!' : c.versions.length > vers ? 'Nova versão!' : 'Repetido';
  view.innerHTML = `<div class="new"><h1>${title}</h1>${sticker(c, false)}<p>${!before && c.cat ? `${esc(b.make)}: ${n} de ${b.models.length} modelos` : before ? `Já apanhaste este modelo ${c.finds.length} vezes.` : 'Este modelo não está no catálogo, mas fica na tua garagem.'}</p><div class="stack"><a class="btn p" href="#scan">Fazer outro scan</a><a class="btn" href="#carta/${encodeURIComponent(c.key)}">Ver ficha</a></div></div>`;
  scrollTo(0, 0);
}
function picker(head, done, back) {
  view.innerHTML = head + `<label>Procura a marca ou o modelo<input id="q" autocomplete="off" placeholder="Ex.: Renault Clio"></label><div class="list" id="res"></div><button id="back" class="quiet">Voltar</button>`;
  const show = () => {
    const q = norm($('#q').value).split(' ').filter(Boolean), raw = $('#q').value.trim();
    const hit = q.length ? MODELS.filter((m) => q.every((w) => (norm(m.make) + ' ' + m.names.join(' ')).includes(w))).slice(0, 30) : [];
    $('#res').innerHTML = hit.map((m) => `<button data-k="${esc(m.key)}">${esc(m.make)} ${esc(m.name)}</button>`).join('') + (raw.includes(' ') && raw.length > 3 ? `<button id="free">Não está na lista: usar “${esc(raw)}”</button>` : '');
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
  const c = cards.find((x) => x.key === key); if (!c) return go('garagem');
  const f = c.finds.find((x) => x.id === fid) || c.finds.at(-1), r = rarityOf(f), name = `${c.cat?.make || c.make} ${c.cat?.name || c.model}`;
  const span = (a, b, u = '') => (a ? (a === b ? eur(a) : `${eur(a)} a ${eur(b)}`) + u : '');
  const rows = [['Ano', f.yearFrom && (f.yearFrom === f.yearTo ? f.yearFrom : `${f.yearFrom} a ${f.yearTo}`)], ['Preço estimado', span(f.priceMin, f.priceMax, ' €')], ['Cor', f.color], ['Raridade', RARITY[r]], ['Geração', f.generation], ['Versão', f.version], ['Carroçaria', f.body], ['Potência', span(f.powerMin, f.powerMax, ' cv')], ['Motores', f.engines], ['Combustível', f.fuel], ['Encontrado', date(f.at)]].filter((x) => x[1]);
  view.innerHTML = top(name, '', 'garagem') + `<img class="photo" style="margin-top:-18px" src="${src(f)}" alt="${esc(name)}">` +
    (c.finds.length > 1 ? `<div class="strip">${c.finds.toReversed().map((x) => `<button data-f="${x.id}" aria-pressed="${x === f}" aria-label="Foto de ${date(x.at)}"><img src="${src(x)}" alt="" loading="lazy"></button>`).join('')}</div>` : '') +
    `<div class="tags"><span class="tag r${c.rarity}">${RARITY[c.rarity]}</span>${c.classic ? '<span class="tag" style="--c:#7b1e22">Clássico</span>' : ''}${c.versions.map((v) => `<span class="tag">${esc(v)}</span>`).join('')}${c.cat ? '' : '<span class="tag">Descoberta especial</span>'}</div>` +
    `<div class="box"><dl>${rows.map(([a, b]) => `<dt>${a}</dt><dd>${esc(b)}</dd>`).join('')}</dl></div><p class="mut">Os dados são estimativas da IA a partir da foto${f.priceAt ? `, feitas em ${date(f.priceAt)}` : ''}. O preço é o de um usado normal em Portugal, não o deste carro.</p>` +
    `<div class="stack">${c.cat ? `<a class="btn" href="#marca/${encodeURIComponent(norm(c.cat.make))}">Ver página ${esc(c.cat.make)}</a>` : ''}<button id="edit">Corrigir dados</button><button id="est">${f.priceMin ? 'Estimar outra vez' : 'Pedir detalhes à IA'}</button><button id="rm" class="quiet danger">Apagar este scan</button></div>`;
  view.querySelectorAll('[data-f]').forEach((b) => b.onclick = () => card(key, b.dataset.f));
  $('#edit').onclick = () => edit(f);
  $('#est').onclick = async (e) => {
    const me = turn; e.target.disabled = true; e.target.textContent = 'A perguntar…';
    try { Object.assign(f, facts(await details(f.make, f.model, f.photo))); await put('finds', f); await refresh(); toast('Ficha atualizada.'); } catch (x) { toast(x.message); }
    if (me === turn) card(key, f.id);
  };
  let armed; $('#rm').onclick = async (e) => {
    if (!armed) { armed = true; e.target.textContent = 'Toca outra vez para apagar'; setTimeout(() => { armed = false; if (e.target.isConnected) e.target.textContent = 'Apagar este scan'; }, 4000); return; }
    await del('finds', f.id); forget(f.id); await refresh(); toast('Scan apagado.'); cards.some((x) => x.key === key) ? card(key) : go('garagem');
  };
}
function edit(f) {
  const head = top('Corrigir dados', '', 'garagem');
  view.innerHTML = head + `<label>Modelo<button id="model">${esc(f.make)} ${esc(f.model)}</button></label><form id="fm"><div class="two"><label>Ano, desde<input id="y1" inputmode="numeric" value="${f.yearFrom || ''}"></label><label>até<input id="y2" inputmode="numeric" value="${f.yearTo || ''}"></label></div><p class="mut">Se souberes o ano certo, escreve-o nos dois. Com 30 anos ou mais, o carro ganha o selo de clássico.</p><label>Versão<input id="ve" maxlength="60" value="${esc(f.version)}" placeholder="Ex.: GTI"></label><label>Cor<input id="co" maxlength="40" value="${esc(f.color)}"></label><div class="stack"><button class="p">Guardar</button><button type="button" id="no" class="quiet">Cancelar</button></div></form>`;
  $('#no').onclick = () => card(f.key, f.id);
  $('#model').onclick = () => picker(head, async (m) => { Object.assign(f, m); await put('finds', f); await refresh(); history.replaceState(null, '', '#carta/' + encodeURIComponent(f.key)); card(f.key, f.id); toast('Modelo corrigido. Usa “Estimar outra vez” para atualizar a ficha.'); }, () => edit(f));
  $('#fm').onsubmit = async (e) => {
    e.preventDefault();
    const max = new Date().getFullYear() + 1, ys = ['#y1', '#y2'].map((s) => $(s).value.trim());
    if (ys.some((y) => y && !(/^\d{4}$/.test(y) && y >= 1885 && y <= max))) return toast(`Escreve o ano com quatro algarismos, entre 1885 e ${max}.`);
    [f.yearFrom, f.yearTo] = range(...ys); f.version = $('#ve').value.trim(); f.color = $('#co').value.trim();
    await put('finds', f); await refresh(); toast('Guardado.'); card(f.key, f.id);
  };
}

/* ---------- Definições ---------- */
function settings() {
  const key = conf.get('key'), model = conf.get('model') || DEFAULT_MODEL, b = +conf.get('backup');
  view.innerHTML = top('Definições', '', 'garagem') +
    `<h2 style="margin-top:0">Chave do Gemini</h2><p>Cria uma chave gratuita no <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">Google AI Studio</a>, sem associar cartão. Fica só neste telemóvel e nunca entra na cópia de segurança.</p><label>Chave<input id="key" type="password" autocomplete="off" spellcheck="false" value="${esc(key)}"></label><label>Modelo de IA<select id="model"><option>${esc(model)}</option></select></label><button id="check" class="p">Verificar e guardar</button>
    <h2>Cópia de segurança</h2><p>A garagem vive só neste telemóvel. Guarda uma cópia de vez em quando, por exemplo no Google Drive.</p><p class="mut">${b ? 'Última cópia: ' + date(b) : 'Ainda não fizeste nenhuma cópia.'}</p><div class="stack"><button id="exp"${finds.length + pending.length ? '' : ' disabled'}>Guardar cópia</button><button id="imp">Recuperar de uma cópia</button><input id="file" type="file" hidden></div>
    <h2>Privacidade</h2><p>As caras e as matrículas são tapadas no telemóvel, antes de a foto ser guardada ou enviada. A foto tapada vai para a Google, que no plano gratuito a pode usar para melhorar os seus produtos.</p><p id="det" class="mut">A verificar o detetor…</p>
    <h2>Apagar</h2><button id="wipe" class="danger">Apagar toda a garagem</button>`;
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
    urls.forEach((u) => URL.revokeObjectURL(u)); urls.clear(); await refresh(); if (location.hash === '#definicoes') settings();
  };
  let armed; $('#wipe').onclick = async (e) => {
    if (!armed) { armed = true; e.target.textContent = 'Toca outra vez: apaga tudo, sem volta'; setTimeout(() => { armed = false; if (e.target.isConnected) e.target.textContent = 'Apagar toda a garagem'; }, 5000); return; }
    await wipe(); urls.forEach((u) => URL.revokeObjectURL(u)); urls.clear(); await refresh(); toast('Garagem apagada.'); settings();
  };
  warmUp().then(() => 'Detetor de caras e matrículas pronto, mesmo sem internet.', () => 'O detetor de caras e matrículas ainda não foi descarregado. Liga-te à internet e volta aqui.').then((t) => { if ($('#det')) $('#det').textContent = t; });
}

/* ---------- Navegação ---------- */
function route() {
  turn++; stopCam(); document.body.classList.remove('cam');
  let [page, arg] = location.hash.slice(1).split('/'); try { arg = decodeURIComponent(arg || ''); } catch { arg = ''; }
  const tab = { marca: 'caderneta', scan: 'scan', caderneta: 'caderneta' }[page] || 'garagem';
  document.querySelectorAll('#tabs a').forEach((a) => a.hash === '#' + tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  ({ garagem: garage, caderneta: album, marca: () => brandPage(arg), scan, foto: () => photo(arg), carta: () => card(arg), definicoes: settings }[page] || garage)();
  scrollTo(0, 0);
}
addEventListener('hashchange', route);
document.addEventListener('visibilitychange', () => { if (location.hash !== '#scan') return; if (document.hidden) { if (stream) { stopCam(); view.dataset.paused = 1; } } else if (view.dataset.paused) { delete view.dataset.paused; route(); } });
try { await refresh(); route(); } catch { view.innerHTML = '<div class="box" style="margin-top:24px"><h2>Não consigo abrir a garagem</h2><p>O Chrome está a bloquear o armazenamento deste site. Sai do modo anónimo ou liberta espaço, e volta a abrir a app.</p></div>'; }
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(() => setTimeout(() => warmUp().catch(() => {}), 1500)).catch(() => {});
