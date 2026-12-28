// O jogo: pontos, níveis, missões e conquistas.
// Tudo é calculado a partir dos scans, por isso nada se perde numa cópia de segurança
// e corrigir um carro acerta também os pontos.
import { BRANDS, BY_KEY, norm } from './catalog.js';
import { rarityOf, isClassic } from './match.js';

export const BASE = [0, 10, 25, 60, 150, 400];
const NEW_BRAND = 20, CLASSIC = 30, VERSION = 15, FLOOR = 500, MISSION = 60, ALL_MISSIONS = 100;
const TITLES = [[1, 'Peão'], [3, 'Arrumador'], [5, 'Ajudante de oficina'], [8, 'Mecânico'], [12, 'Vendedor'], [16, 'Chefe de stand'], [20, 'Colecionador'], [30, 'Lenda da estrada']];
export const levelAt = (n) => 50 * n * (n - 1);
export function levelOf(xp) {
  let n = 1; while (xp >= levelAt(n + 1)) n++;
  return { level: n, from: levelAt(n), to: levelAt(n + 1), title: TITLES.findLast(([l]) => n >= l)[1] };
}
// Repetidos sobem o nível da carta
export const TIERS = [['Bronze', 1], ['Prata', 3], ['Ouro', 6], ['Diamante', 12]];
export const tierOf = (n) => { const i = TIERS.findLastIndex(([, k]) => n >= k); return { i, name: TIERS[i][0], at: TIERS[i][1], next: TIERS[i + 1] || null }; };

const COLORS = [['vermelho', /vermelh|bordo|grena|carmim/], ['laranja', /laranja/], ['amarelo', /amarel|dourad/], ['verde', /verde/], ['azul', /azul|turquesa|ciano/], ['roxo', /rox|violet|lilas|purpura/], ['rosa', /rosa|fucsia/], ['castanho', /castanh|bege|beije|bronze|cobre|creme/], ['branco', /branc|perola/], ['preto', /pret/], ['cinzento', /cinz|prat|grafite|antracite/]];
// A primeira cor referida é a principal: "vermelho e preto" conta como vermelho
export const colorOf = (t) => { const s = norm(t); let best = null, at = 1e9; for (const [n, r] of COLORS) { const i = s.search(r); if (i >= 0 && i < at) { at = i; best = n; } } return best; };

const pad = (n) => String(n).padStart(2, '0');
export const dayOf = (t) => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
export const weekOf = (t) => { const d = new Date(t); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return dayOf(d); };
const nextWeek = (w, k = 1) => { const [y, m, d] = w.split('-').map(Number); return dayOf(new Date(y, m - 1, d + 7 * k, 12)); };
export const daysLeft = (now) => 7 - (new Date(now).getDay() + 6) % 7;

const uniq = (l) => new Set(l.filter(Boolean)).size, count = (l, f) => l.filter(f).length;
const paint = (c, name) => ({ text: `Apanha 1 carro ${name || c}`, goal: 1, n: (w) => count(w, (x) => x.color === c) });
const brand = (id, name) => ({ text: `Apanha 2 ${name}`, goal: 2, n: (w) => count(w, (x) => x.brand === id) });
// Três graus de dificuldade; todas as semanas sai uma de cada.
// Não mudar a ordem nem apagar linhas: alteraria as missões de semanas passadas.
const POOL = [
  [{ text: 'Apanha 5 carros', goal: 5, n: (w) => w.length }, { text: 'Apanha carros de 3 marcas', goal: 3, n: (w) => uniq(w.map((x) => x.brand)) }, { text: 'Estaciona 3 modelos novos', goal: 3, n: (w) => count(w, (x) => x.isNew) }, { text: 'Faz scans em 2 dias diferentes', goal: 2, n: (w) => uniq(w.map((x) => x.day)) }, { text: 'Apanha 3 SUV', goal: 3, n: (w) => count(w, (x) => x.shape === 'u') }],
  [brand('renault', 'Renault'), brand('volkswagen', 'Volkswagen'), brand('peugeot', 'Peugeot'), brand('bmw', 'BMW'), brand('fiat', 'Fiat'), paint('vermelho'), paint('azul'), paint('verde'), { text: 'Apanha carros de 4 cores', goal: 4, n: (w) => uniq(w.map((x) => x.color)) }, { text: 'Apanha 2 carrinhas ou monovolumes', goal: 2, n: (w) => count(w, (x) => x.shape === 'v') }],
  [{ text: 'Apanha 1 raro ou melhor', goal: 1, n: (w) => count(w, (x) => x.rarity >= 3) }, { text: 'Apanha 1 clássico', goal: 1, n: (w) => count(w, (x) => x.classic) }, { text: 'Apanha 3 incomuns ou melhores', goal: 3, n: (w) => count(w, (x) => x.rarity >= 2) }, { text: 'Estreia 2 marcas', goal: 2, n: (w) => count(w, (x) => x.newBrand) }, { text: 'Apanha 1 desportivo ou coupé', goal: 1, n: (w) => count(w, (x) => x.shape === 'c') }, paint('amarelo'), paint('laranja', 'laranja')],
];
function hash(s) { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 1540483477); return (h ^ h >>> 15) >>> 0; }
export const missionsOf = (week, list) => POOL.map((p, i) => { const m = p[hash(week + '#' + i) % p.length]; const n = Math.min(m.goal, m.n(list)); return { text: m.text, goal: m.goal, n, done: n >= m.goal, xp: MISSION }; });

const ITALY = ['fiat', 'alfa romeo', 'lancia', 'abarth', 'ferrari', 'lamborghini', 'maserati', 'pagani'], JAPAN = ['toyota', 'nissan', 'honda', 'mazda', 'mitsubishi', 'subaru', 'suzuki', 'lexus', 'daihatsu'];
const from = (s, l) => l.filter((b) => s.brands.has(b)).length;
const A = (id, mark, name, text, goal, n, xp) => ({ id, mark, name, text, goal, n, xp });
const AWARDS = [
  A('s1', '1', 'Primeira chave', 'Faz o primeiro scan', 1, (s) => s.log.length, 50), A('s25', '25', 'Olho na rua', 'Faz 25 scans', 25, (s) => s.log.length, 100), A('s100', '100', 'Centena certa', 'Faz 100 scans', 100, (s) => s.log.length, 250), A('s500', '500', 'Sem travões', 'Faz 500 scans', 500, (s) => s.log.length, 500),
  A('m10', '10', 'Stand a compor-se', 'Junta 10 modelos', 10, (s) => s.models.size, 100), A('m50', '50', 'Falta espaço', 'Junta 50 modelos', 50, (s) => s.models.size, 250), A('m150', '150', 'Parque cheio', 'Junta 150 modelos', 150, (s) => s.models.size, 500),
  A('b5', '5', 'Cinco emblemas', 'Junta 5 marcas', 5, (s) => s.brands.size, 50), A('b20', '20', 'Salão automóvel', 'Junta 20 marcas', 20, (s) => s.brands.size, 250), A('b40', '40', 'Diplomata', 'Junta 40 marcas', 40, (s) => s.brands.size, 500),
  A('r3', 'R', 'Bom olho', 'Apanha um raro', 1, (s) => count(s.log, (x) => x.rarity >= 3), 50), A('r4', 'E', 'Dia de sorte', 'Apanha um épico', 1, (s) => count(s.log, (x) => x.rarity >= 4), 100), A('r5', 'L', 'Ninguém vai acreditar', 'Apanha um lendário', 1, (s) => count(s.log, (x) => x.rarity >= 5), 250),
  A('c1', '30+', 'Com história', 'Apanha um clássico', 1, (s) => count(s.log, (x) => x.classic), 50), A('c15', '15', 'Museu a céu aberto', 'Apanha 15 clássicos', 15, (s) => count(s.log, (x) => x.classic), 250), A('old', '60s', 'Avô das estradas', 'Apanha um carro de 1970 ou antes', 1, (s) => count(s.log, (x) => x.f.yearTo > 0 && x.f.yearTo <= 1970), 100),
  A('de', 'D', 'Autobahn', 'Junta Audi, BMW e Mercedes-Benz', 3, (s) => from(s, ['audi', 'bmw', 'mercedes benz']), 50), A('fr', 'F', 'Vive la France', 'Junta Renault, Peugeot e Citroën', 3, (s) => from(s, ['renault', 'peugeot', 'citroen']), 50), A('it', 'I', 'Dolce vita', 'Junta 4 marcas italianas', 4, (s) => from(s, ITALY), 100), A('jp', 'J', 'Sol nascente', 'Junta 5 marcas japonesas', 5, (s) => from(s, JAPAN), 100), A('pt', 'P', 'Português de gema', 'Apanha um UMM', 1, (s) => from(s, ['umm']), 250),
  A('col', '7', 'Arco-íris', 'Apanha carros de 7 cores', 7, (s) => uniq(s.log.map((x) => x.color)), 100), A('dup', '×6', 'Velho conhecido', 'Leva uma carta até Ouro', 6, (s) => Math.max(0, ...s.models.values()), 100), A('off', '?', 'Fora da lista', 'Apanha um carro que não está no catálogo', 1, (s) => count(s.log, (x) => !x.cat), 50),
  A('floor', '1/1', 'Piso completo', 'Junta todos os modelos de uma marca', 1, (s) => s.floors, 500), A('am', '8h', 'Madrugador', 'Faz um scan entre as 5h e as 8h', 1, (s) => count(s.log, (x) => x.hour >= 5 && x.hour < 8), 50), A('pm', '22h', 'Coruja', 'Faz um scan depois das 22h', 1, (s) => count(s.log, (x) => x.hour >= 22 || x.hour < 5), 50),
  A('w4', '4', 'Motor quente', 'Faz scans em 4 semanas seguidas', 4, (s) => s.bestStreak, 100), A('q10', '10', 'Missão cumprida', 'Completa 10 missões', 10, (s) => s.missionsDone, 250),
];

export function play(finds, now = Date.now()) {
  const year = new Date(now).getFullYear(), s = { log: [], models: new Map(), brands: new Set(), floors: 0, missionsDone: 0, bestStreak: 0 };
  const versions = new Map(), lastDay = new Map(), weeks = new Map(); let xp = 0;
  for (const f of [...finds].sort((a, b) => a.at - b.at)) {
    const cat = BY_KEY.get(f.key), brandId = f.key.split('|')[0], day = dayOf(f.at), rarity = rarityOf(f, year), classic = isClassic(f.yearTo, year);
    const isNew = !s.models.has(f.key), newBrand = !s.brands.has(brandId), seen = versions.get(f.key) || new Set(), v = norm(f.version), lines = [];
    if (isNew) lines.push([cat ? 'Modelo novo' : 'Descoberta especial', BASE[rarity]]);
    // O mesmo modelo no mesmo dia não dá pontos, para não valer fotografar sempre o mesmo carro
    else if (lastDay.get(f.key) !== day) lines.push(['Repetido', Math.max(2, Math.round(BASE[rarity] / 5))]);
    if (newBrand) lines.push(['Marca nova', NEW_BRAND]);
    if (classic && lastDay.get(f.key) !== day) lines.push(['Clássico', CLASSIC]);
    if (v && !seen.has(v)) lines.push(['Versão nova', VERSION]);
    s.models.set(f.key, (s.models.get(f.key) || 0) + 1); s.brands.add(brandId); if (v) seen.add(v); versions.set(f.key, seen); lastDay.set(f.key, day);
    if (isNew && cat && BRANDS.find((b) => b.make === cat.make).models.every((m) => s.models.has(m.key))) { s.floors++; lines.push(['Piso completo', FLOOR]); }
    const gain = lines.reduce((n, l) => n + l[1], 0); xp += gain;
    const x = { f, cat, brand: brandId, day, rarity, classic, isNew, newBrand, shape: cat?.shape, color: colorOf(f.color), hour: new Date(f.at).getHours(), lines, gain }, w = weekOf(f.at);
    s.log.push(x); weeks.has(w) ? weeks.get(w).push(x) : weeks.set(w, [x]);
  }
  for (const [w, list] of weeks) { const m = missionsOf(w, list), d = count(m, (q) => q.done); s.missionsDone += d; xp += d * MISSION + (d === m.length ? ALL_MISSIONS : 0); }
  // Semanas seguidas. A semana atual só quebra a série quando acabar
  let run = 0, prev = null; for (const w of [...weeks.keys()].sort()) { run = prev && nextWeek(prev) === w ? run + 1 : 1; prev = w; s.bestStreak = Math.max(s.bestStreak, run); }
  const week = weekOf(now), streak = prev === week || (prev && nextWeek(prev) === week) ? run : 0;
  const awards = AWARDS.map((a) => { const n = Math.min(a.goal, a.n(s)); return { ...a, n, done: n >= a.goal }; });
  xp += awards.reduce((n, a) => n + (a.done ? a.xp : 0), 0);
  return { xp, ...levelOf(xp), streak, thisWeek: weeks.has(week), missions: missionsOf(week, weeks.get(week) || []), bonus: ALL_MISSIONS, awards, log: new Map(s.log.map((x) => [x.f.id, x])), missionsDone: s.missionsDone };
}
