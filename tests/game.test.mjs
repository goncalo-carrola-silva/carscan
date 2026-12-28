import test from 'node:test';
import assert from 'node:assert/strict';
import { play, levelOf, levelAt, tierOf, colorOf, colorToEnglish, weekOf, missionsOf, daysLeft } from '../js/game.js';
const t = (d, h = 12) => new Date(2026, 11, d, h).getTime();
let n = 0; const f = (key, at, o = {}) => ({ id: 'i' + n++, key, make: key.split('|')[0], model: key.split('|')[1], at, yearTo: 2022, version: '', color: '', ...o });

test('níveis', () => {
  assert.equal(levelOf(0).level, 1); assert.equal(levelOf(99).level, 1); assert.equal(levelOf(100).level, 2); assert.equal(levelOf(levelAt(10)).level, 10); assert.equal(levelOf(0).title, 'Rookie');
  assert.deepEqual([1, 2, 3, 6, 12, 40].map((x) => tierOf(x).name), ['Bronze', 'Bronze', 'Silver', 'Gold', 'Diamond', 'Diamond']);
});
test('pontos por scan', () => {
  const a = f('renault|clio', t(28)), b = f('renault|clio', t(28, 13)), c = f('renault|clio', t(29)), d = f('lamborghini|huracan', t(29), { version: 'STO' }), e = f('renault|clio', t(30), { yearTo: 1992 });
  const p = play([a, b, c, d, e], t(30)), g = (x) => p.log.get(x.id).gain;
  assert.equal(g(a), 30); assert.equal(g(b), 0); assert.equal(g(c), 2); assert.equal(g(d), 185); assert.equal(g(e), 12 + 30);
});
test('semana e missões são estáveis', () => {
  assert.equal(weekOf(t(28)), '2026-12-28'); assert.equal(weekOf(new Date(2027, 0, 3, 23).getTime()), '2026-12-28'); assert.equal(weekOf(new Date(2027, 0, 4).getTime()), '2027-01-04');
  assert.equal(daysLeft(t(28)), 7); assert.equal(daysLeft(new Date(2027, 0, 3).getTime()), 1);
  assert.deepEqual(missionsOf('2026-12-28', []).map((m) => m.text), missionsOf('2026-12-28', []).map((m) => m.text));
  const seen = new Set(); let d = new Date(2026, 0, 5, 12); for (let i = 0; i < 60; i++) { missionsOf(weekOf(d), []).forEach((m) => seen.add(m.text)); d.setDate(d.getDate() + 7); }
  assert.ok(seen.size >= 19, 'variedade: ' + seen.size);
});
test('série de semanas aguenta a semana em curso', () => {
  const l = [f('fiat|uno', t(1)), f('fiat|uno', t(8)), f('fiat|uno', t(15))];
  assert.equal(play(l, t(16)).streak, 3); assert.equal(play(l, t(22)).streak, 3); assert.equal(play(l, t(29)).streak, 0);
});
test('conquistas e cores', () => {
  const p = play([f('audi|a3', t(28)), f('bmw|serie 3', t(28)), f('mercedes benz|classe a', t(28, 23))], t(28)), on = p.awards.filter((a) => a.done).map((a) => a.id);
  for (const x of ['s1', 'de', 'pm']) assert.ok(on.includes(x), x); assert.ok(!on.includes('fr'));
  assert.equal(new Set(p.awards.map((a) => a.id)).size, p.awards.length);
  assert.equal(colorOf('Vermelho e preto'), 'vermelho'); assert.equal(colorOf('verde acetinado'), 'verde'); assert.equal(colorOf('prateado'), 'cinzento'); assert.equal(colorOf(''), null);
  assert.equal(colorOf('matte red'), 'vermelho'); assert.equal(colorOf('dark grey'), 'cinzento'); assert.equal(colorToEnglish('azul escuro'), 'dark blue'); assert.equal(colorToEnglish('Vermelho e preto'), 'red and black'); assert.equal(colorToEnglish('dark blue'), 'dark blue');
  assert.equal(play([], t(28)).xp, 0);
});
