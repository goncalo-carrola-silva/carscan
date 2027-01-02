// Regras do jogo, sem acesso ao ecrã: ligar respostas da IA ao catálogo, dúvida e raridade.
import { BRANDS, BY_KEY, norm } from './catalog.js';

const MAKE = { vw: 'volkswagen', mercedes: 'mercedes benz', 'mercedes amg': 'mercedes benz', 'mercedes maybach': 'mercedes benz',
  vauxhall: 'opel', austin: 'mini', morris: 'mini', 'british leyland': 'mini', 'ds automobiles': 'ds', 'range rover': 'land rover',
  alfa: 'alfa romeo', 'rolls royce motor cars': 'rolls royce', kgm: 'ssangyong', 'kg mobility': 'ssangyong', corvette: 'chevrolet', datsun: 'nissan', 'bmw i': 'bmw' };
const CLASSIC_AGE = 30;

function cleanModel(make, raw) {
  let m = norm(raw);
  const mk = norm(make);
  if (m.startsWith(mk + ' ') && !['mini', 'renault', 'polestar'].includes(mk)) m = m.slice(mk.length + 1);
  if (mk === 'bmw') {
    m = m.replace(/^(\d) ?(series|er)\b/, 'serie $1').replace(/^series (\d)\b/, 'serie $1');
    const d = m.match(/^m?([1-8])\d{2}[a-z]*\b/);
    if (d && !/^(1502|1602|2002|2800)/.test(m)) m = 'serie ' + d[1];
  }
  if (mk === 'mercedes benz') {
    m = m.replace(/^(amg|maybach) (?!gt)/, '').replace(/^([abcegrstvx]) (class|klasse)\b/, 'classe $1').replace(/^class ([abcegrstvx])\b/, 'classe $1');
    const d = m.match(/^([abcegs]) ?\d{2,3}\b/);
    if (d) m = 'classe ' + d[1];
    m = m.replace(/^classe (cla|cls|clk|cle|gl[abces]|sl[ck]?|eq[abces])\b/, '$1');
  }
  return m;
}

// Devolve o modelo do catálogo, ou null quando não existe.
export function findModel(make, model, yearTo) {
  const id = norm(make) === 'rover' && /^mini\b/.test(norm(model)) ? 'mini' : MAKE[norm(make)] || norm(make);
  const brand = BRANDS.find((b) => b.id === id);
  if (!brand) return null;
  let m = cleanModel(brand.make, model);
  // Nomes que mudam de carta conforme a época
  if (id === 'mini' && !/^(clubman|countryman|paceman|aceman)/.test(m) && (yearTo && yearTo <= 2001 || norm(make) !== 'mini')) return BY_KEY.get('mini|mini classico');
  if (id === 'volkswagen' && /^(type 1 )?beetle|^volkswagen beetle/.test(m) && yearTo && yearTo <= 2003) return BY_KEY.get('volkswagen|carocha');
  if (id === 'volkswagen' && /^transporter/.test(m) && yearTo && yearTo <= 1992) return BY_KEY.get('volkswagen|pao de forma');
  if (id === 'renault' && /^megane e tech/.test(m)) return BY_KEY.get('renault|megane e tech');
  if (id === 'ds' && /^\d/.test(m)) m = 'ds ' + m;
  if (id === 'citroen' && /^ds ?[3457]\b/.test(m)) return findModel('DS', m.replace(/^ds ?/, 'ds '), yearTo);
  if (id === 'seat' && /^cupra /.test(m)) return findModel('Cupra', m.slice(6), yearTo);
  if (id === 'fiat' && /^abarth /.test(m)) return findModel('Abarth', m.slice(7), yearTo);
  // O nome mais comprido que seja igual, ou início da resposta ("Huracán STO" -> Huracán)
  const search = (text) => {
    let best = null, len = 0;
    for (const x of brand.models) for (const n of x.names)
      if (n.length > len && (text === n || text.startsWith(n + ' '))) { best = x; len = n.length; }
    return best;
  };
  const tries = [m, m.replace(/^e (?=\S)/, ''), m.replace(/^grand (?=\S)/, ''), m.replace(/ (e|ev)$/, '')];
  for (const t of tries) { const r = search(t); if (r) return r; }
  return null;
}

export const keyOf = (make, model, yearTo) => {
  const c = findModel(make, model, yearTo);
  if (c) return c.key;
  const mk = MAKE[norm(make)] || norm(make);
  return mk + '|' + (cleanModel(make, model) || '?');
};

// Junta palpites que são a mesma carta e ordena-os.
export function guesses(list, limit = 3) {
  const seen = new Map();
  for (const c of list) {
    if (!c?.make || !c?.model) continue;
    const key = keyOf(c.make, c.model, c.year_to);
    if (!seen.has(key)) seen.set(key, { ...c, key, cat: BY_KEY.get(key) || null });
  }
  return [...seen.values()].slice(0, limit);
}

// Só há dúvida abaixo dos 90% de certeza.
export const SURE = 90;
export function doubt(list) {
  const a = list?.[0];
  if (!a) return 'The AI didn’t recognise any car.';
  return a.confidence >= SURE ? '' : `The AI is only ${+a.confidence || 0}% sure.`;
}

// Clássico: 30 anos ou mais, a contar do ano mais recente possível.
export const isClassic = (yearTo, now = new Date().getFullYear()) => !!yearTo && now - yearTo >= CLASSIC_AGE;

export function rarityOf(find, now) {
  const base = BY_KEY.get(find.key)?.rarity ?? Math.min(5, Math.max(2, find.aiRarity || 3));
  return isClassic(find.yearTo, now) ? Math.max(3, base) : base;
}

// Transforma a lista de scans em cartas. O mesmo modelo é sempre uma só carta.
export function toCards(finds, now) {
  const map = new Map();
  for (const f of [...finds].sort((a, b) => a.at - b.at)) {
    let c = map.get(f.key);
    if (!c) map.set(f.key, c = { key: f.key, cat: BY_KEY.get(f.key) || null, make: f.make, model: f.model, finds: [], versions: [], rarity: 0, classic: false, first: f.at });
    c.finds.push(f);
    c.rarity = Math.max(c.rarity, rarityOf(f, now));
    c.classic ||= isClassic(f.yearTo, now);
    c.last = f.at;
    if (f.version && !c.versions.some((v) => norm(v) === norm(f.version))) c.versions.push(f.version);
  }
  return [...map.values()];
}

// Só se guarda uma foto por modelo: devolve os scans cuja foto já foi substituída por uma mais recente.
// O scan fica sempre, porque conta para os pontos e para o nível da carta.
export function spares(finds) {
  const best = new Map();
  for (const f of finds) if (f.photo && !(best.get(f.key)?.at >= f.at)) best.set(f.key, f);
  return finds.filter((f) => f.photo && best.get(f.key) !== f);
}

// Percentagem completa: nunca mostra 0% com carros apanhados nem 100% antes de estar cheio
export const share = (n, total) => { if (!n || !total) return '0%'; if (n >= total) return '100%'; const v = n / total * 100; return (v < 10 ? Math.max(0.1, Math.floor(v * 10 + 1e-9) / 10) : Math.floor(v + 1e-9)) + '%'; };
