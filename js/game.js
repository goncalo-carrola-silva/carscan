// O jogo: pontos, níveis, missões e conquistas.
// Tudo é calculado a partir dos scans, por isso nada se perde numa cópia de segurança
// e corrigir um carro acerta também os pontos.
import { BRANDS, BY_KEY, norm } from './catalog.js';
import { rarityOf, isClassic } from './match.js';

export const BASE = [0, 10, 25, 60, 150, 400];
const NEW_BRAND = 20, CLASSIC = 30, VERSION = 15, FLOOR = 500, MISSION = 60, ALL_MISSIONS = 100;
const TITLES = [[1, 'Rookie'], [3, 'Valet'], [5, 'Pit crew'], [8, 'Mechanic'], [12, 'Dealer'], [16, 'Showroom boss'], [20, 'Collector'], [30, 'Road legend']];
export const levelAt = (n) => 50 * n * (n - 1);
export function levelOf(xp) {
  let n = 1; while (xp >= levelAt(n + 1)) n++;
  return { level: n, from: levelAt(n), to: levelAt(n + 1), title: TITLES.findLast(([l]) => n >= l)[1] };
}
// Repetidos sobem o nível da carta
export const TIERS = [['Bronze', 1], ['Silver', 3], ['Gold', 6], ['Diamond', 12]];
export const tierOf = (n) => { const i = TIERS.findLastIndex(([, k]) => n >= k); return { i, name: TIERS[i][0], at: TIERS[i][1], next: TIERS[i + 1] || null }; };

const COLORS = [['vermelho', /vermelh|bordo|grena|carmim|\bred\b|burgundy|maroon|crimson/], ['laranja', /laranja|orange/], ['amarelo', /amarel|dourad|yellow|gold/], ['verde', /verde|green|olive/], ['azul', /azul|turquesa|ciano|blue|turquoise|teal|cyan|navy/], ['roxo', /rox|violet|lilas|purpura|purple|lilac/], ['rosa', /rosa|fucsia|pink|magenta/], ['castanho', /castanh|bege|beije|bronze|cobre|creme|brown|beige|cream|copper|\btan\b/], ['branco', /branc|perola|white|pearl/], ['preto', /pret|black/], ['cinzento', /cinz|prat|grafite|antracite|gr[ea]y|silver|graphite|anthracite/]];
// A primeira cor referida é a principal: "vermelho e preto" conta como vermelho
export const colorOf = (t) => { const s = norm(t); let best = null, at = 1e9; for (const [n, r] of COLORS) { const i = s.search(r); if (i >= 0 && i < at) { at = i; best = n; } } return best; };

const WORDS = { vermelho: 'red', azul: 'blue', verde: 'green', branco: 'white', preto: 'black', cinzento: 'grey', cinza: 'grey', prateado: 'silver', prata: 'silver', amarelo: 'yellow', dourado: 'gold', laranja: 'orange', roxo: 'purple', violeta: 'violet', rosa: 'pink', castanho: 'brown', bege: 'beige', beije: 'beige', creme: 'cream', bordo: 'burgundy', turquesa: 'turquoise', bronze: 'bronze', e: 'and' };
const TONES = { escuro: 'dark', claro: 'light', mate: 'matte', acetinado: 'satin', metalizado: 'metallic' };
export const colorToEnglish = (t) => { const w = norm(t).split(' ').filter(Boolean); if (!w.some((x) => WORDS[x] && x !== 'e')) return t || ''; return [...w.filter((x) => TONES[x]).map((x) => TONES[x]), ...w.filter((x) => !TONES[x]).map((x) => WORDS[x] || x)].join(' '); };

const pad = (n) => String(n).padStart(2, '0');
export const dayOf = (t) => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
export const weekOf = (t) => { const d = new Date(t); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return dayOf(d); };
const nextWeek = (w, k = 1) => { const [y, m, d] = w.split('-').map(Number); return dayOf(new Date(y, m - 1, d + 7 * k, 12)); };
export const daysLeft = (now) => 7 - (new Date(now).getDay() + 6) % 7;

const uniq = (l) => new Set(l.filter(Boolean)).size, count = (l, f) => l.filter(f).length;
const paint = (c, name) => ({ text: `Catch 1 ${name} car`, goal: 1, n: (w) => count(w, (x) => x.color === c) });
const brand = (id, name) => ({ text: `Catch 2 ${name}s`, goal: 2, n: (w) => count(w, (x) => x.brand === id) });
// Três graus de dificuldade; todas as semanas sai uma de cada.
// Não mudar a ordem nem apagar linhas: alteraria as missões de semanas passadas.
const POOL = [
  [{ text: 'Catch 5 cars', goal: 5, n: (w) => w.length }, { text: 'Catch cars from 3 brands', goal: 3, n: (w) => uniq(w.map((x) => x.brand)) }, { text: 'Park 3 new models', goal: 3, n: (w) => count(w, (x) => x.isNew) }, { text: 'Scan on 2 different days', goal: 2, n: (w) => uniq(w.map((x) => x.day)) }, { text: 'Catch 3 SUVs', goal: 3, n: (w) => count(w, (x) => x.shape === 'u') }],
  [brand('renault', 'Renault'), brand('volkswagen', 'Volkswagen'), brand('peugeot', 'Peugeot'), brand('bmw', 'BMW'), brand('fiat', 'Fiat'), paint('vermelho', 'red'), paint('azul', 'blue'), paint('verde', 'green'), { text: 'Catch cars in 4 colours', goal: 4, n: (w) => uniq(w.map((x) => x.color)) }, { text: 'Catch 2 vans or people carriers', goal: 2, n: (w) => count(w, (x) => x.shape === 'v') }],
  [{ text: 'Catch 1 rare or better', goal: 1, n: (w) => count(w, (x) => x.rarity >= 3) }, { text: 'Catch 1 classic', goal: 1, n: (w) => count(w, (x) => x.classic) }, { text: 'Catch 3 uncommon or better', goal: 3, n: (w) => count(w, (x) => x.rarity >= 2) }, { text: 'Discover 2 new brands', goal: 2, n: (w) => count(w, (x) => x.newBrand) }, { text: 'Catch 1 sports car or coupé', goal: 1, n: (w) => count(w, (x) => x.shape === 'c') }, paint('amarelo', 'yellow'), paint('laranja', 'orange')],
];
function hash(s) { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 1540483477); return (h ^ h >>> 15) >>> 0; }
export const missionsOf = (week, list) => POOL.map((p, i) => { const m = p[hash(week + '#' + i) % p.length]; const n = Math.min(m.goal, m.n(list)); return { text: m.text, goal: m.goal, n, done: n >= m.goal, xp: MISSION }; });

const ITALY = ['fiat', 'alfa romeo', 'lancia', 'abarth', 'ferrari', 'lamborghini', 'maserati', 'pagani'], JAPAN = ['toyota', 'nissan', 'honda', 'mazda', 'mitsubishi', 'subaru', 'suzuki', 'lexus', 'daihatsu'];
const from = (s, l) => l.filter((b) => s.brands.has(b)).length;
const A = (id, mark, name, text, goal, n, xp) => ({ id, mark, name, text, goal, n, xp });
const AWARDS = [
  A('s1', '1', 'First key', 'Make your first scan', 1, (s) => s.log.length, 50), A('s25', '25', 'Street eyes', 'Make 25 scans', 25, (s) => s.log.length, 100), A('s100', '100', 'Triple digits', 'Make 100 scans', 100, (s) => s.log.length, 250), A('s500', '500', 'No brakes', 'Make 500 scans', 500, (s) => s.log.length, 500),
  A('m10', '10', 'Taking shape', 'Collect 10 models', 10, (s) => s.models.size, 100), A('m50', '50', 'Running out of room', 'Collect 50 models', 50, (s) => s.models.size, 250), A('m150', '150', 'Packed car park', 'Collect 150 models', 150, (s) => s.models.size, 500),
  A('b5', '5', 'Five badges', 'Collect 5 brands', 5, (s) => s.brands.size, 50), A('b20', '20', 'Motor show', 'Collect 20 brands', 20, (s) => s.brands.size, 250), A('b40', '40', 'Diplomat', 'Collect 40 brands', 40, (s) => s.brands.size, 500),
  A('r3', 'R', 'Good eye', 'Catch a rare car', 1, (s) => count(s.log, (x) => x.rarity >= 3), 50), A('r4', 'E', 'Lucky day', 'Catch an epic car', 1, (s) => count(s.log, (x) => x.rarity >= 4), 100), A('r5', 'L', 'Nobody will believe you', 'Catch a legendary car', 1, (s) => count(s.log, (x) => x.rarity >= 5), 250),
  A('c1', '30+', 'Got history', 'Catch a classic', 1, (s) => count(s.log, (x) => x.classic), 50), A('c15', '15', 'Open-air museum', 'Catch 15 classics', 15, (s) => count(s.log, (x) => x.classic), 250), A('old', '60s', 'Grandad of the road', 'Catch a car from 1970 or earlier', 1, (s) => count(s.log, (x) => x.f.yearTo > 0 && x.f.yearTo <= 1970), 100),
  A('de', 'D', 'Autobahn', 'Collect Audi, BMW and Mercedes-Benz', 3, (s) => from(s, ['audi', 'bmw', 'mercedes benz']), 50), A('fr', 'F', 'Vive la France', 'Collect Renault, Peugeot and Citroën', 3, (s) => from(s, ['renault', 'peugeot', 'citroen']), 50), A('it', 'I', 'Dolce vita', 'Collect 4 Italian brands', 4, (s) => from(s, ITALY), 100), A('jp', 'J', 'Rising sun', 'Collect 5 Japanese brands', 5, (s) => from(s, JAPAN), 100), A('pt', 'P', 'Proudly Portuguese', 'Catch a UMM', 1, (s) => from(s, ['umm']), 250),
  A('col', '7', 'Rainbow', 'Catch cars in 7 colours', 7, (s) => uniq(s.log.map((x) => x.color)), 100), A('dup', '×6', 'Old friend', 'Take a card to Gold', 6, (s) => Math.max(0, ...s.models.values()), 100), A('off', '?', 'Off the list', 'Catch a car that isn’t on the list', 1, (s) => count(s.log, (x) => !x.cat), 50),
  A('floor', '1/1', 'Full floor', 'Collect every model of a brand', 1, (s) => s.floors, 500), A('am', '8am', 'Early bird', 'Scan between 5 and 8 am', 1, (s) => count(s.log, (x) => x.hour >= 5 && x.hour < 8), 50), A('pm', '10pm', 'Night owl', 'Scan after 10 pm', 1, (s) => count(s.log, (x) => x.hour >= 22 || x.hour < 5), 50),
  A('w4', '4', 'Warm engine', 'Scan 4 weeks in a row', 4, (s) => s.bestStreak, 100), A('q10', '10', 'Mission accomplished', 'Complete 10 missions', 10, (s) => s.missionsDone, 250),
];

export function play(finds, now = Date.now()) {
  const year = new Date(now).getFullYear(), s = { log: [], models: new Map(), brands: new Set(), floors: 0, missionsDone: 0, bestStreak: 0 };
  const versions = new Map(), lastDay = new Map(), weeks = new Map(); let xp = 0;
  for (const f of [...finds].sort((a, b) => a.at - b.at)) {
    const cat = BY_KEY.get(f.key), brandId = f.key.split('|')[0], day = dayOf(f.at), rarity = rarityOf(f, year), classic = isClassic(f.yearTo, year);
    const isNew = !s.models.has(f.key), newBrand = !s.brands.has(brandId), seen = versions.get(f.key) || new Set(), v = norm(f.version), lines = [];
    if (isNew) lines.push([cat ? 'New model' : 'Special find', BASE[rarity]]);
    // O mesmo modelo no mesmo dia não dá pontos, para não valer fotografar sempre o mesmo carro
    else if (lastDay.get(f.key) !== day) lines.push(['Repeat', Math.max(2, Math.round(BASE[rarity] / 5))]);
    if (newBrand) lines.push(['New brand', NEW_BRAND]);
    if (classic && lastDay.get(f.key) !== day) lines.push(['Classic', CLASSIC]);
    if (v && !seen.has(v)) lines.push(['New version', VERSION]);
    s.models.set(f.key, (s.models.get(f.key) || 0) + 1); s.brands.add(brandId); if (v) seen.add(v); versions.set(f.key, seen); lastDay.set(f.key, day);
    if (isNew && cat && BRANDS.find((b) => b.make === cat.make).models.every((m) => s.models.has(m.key))) { s.floors++; lines.push(['Full floor', FLOOR]); }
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
