import test from 'node:test';
import assert from 'node:assert/strict';
import { MODELS, BRANDS, norm } from '../js/catalog.js';
import { findModel, guesses, doubt, isClassic, rarityOf, toCards, keyOf } from '../js/match.js';

test('catálogo sem repetidos nem nomes ambíguos', () => {
  assert.equal(new Set(MODELS.map((m) => m.key)).size, MODELS.length);
  for (const b of BRANDS) {
    const all = b.models.flatMap((m) => m.names.map((n) => [n, m.name]));
    const dup = all.filter(([n, o]) => all.some(([n2, o2]) => n === n2 && o !== o2));
    assert.deepEqual(dup, [], b.make);
  }
  for (const m of MODELS) assert.equal(findModel(m.make, m.name)?.key, m.key, m.key);
});

const CASES = [
  ['Lamborghini', 'Huracán STO', 2024, 'Huracán'], ['Ferrari', 'Roma Spider', 2024, 'Roma'], ['Ford', 'GT', 2022, 'GT'],
  ['Porsche', 'Cayman S', 2012, 'Cayman'], ['Porsche', '718 Cayman GT4', 2022, 'Cayman'], ['Porsche', '911 Turbo S', 2020, '911'],
  ['BMW', '320d', 2018, 'Série 3'], ['BMW', '3 Series', 2018, 'Série 3'], ['BMW', 'M3', 2018, 'Série 3'], ['Volkswagen', 'Classic Beetle', 0, 'Carocha'], ['Mercedes-Benz', 'E-Class', 2020, 'Classe E'], ['BMW', 'Série 5 Touring', 2018, 'Série 5'], ['BMW', '2002 tii', 1974, '2002'],
  ['Mercedes', 'C 220 d', 2018, 'Classe C'], ['Mercedes-Benz', 'A-Class', 2020, 'Classe A'], ['Mercedes-Benz', 'Classe A Sedan', 2020, 'Classe A'], ['Mercedes-Benz', 'Classe CLA', 2020, 'CLA'], ['Mercedes-AMG', 'GT', 2020, 'AMG GT'], ['Mercedes-Benz', 'GLC Coupé', 2021, 'GLC'],
  ['Volkswagen', 'Beetle', 1975, 'Carocha'], ['Volkswagen', 'Beetle', 2015, 'New Beetle'], ['Volkswagen', 'Fusca', 1970, 'Carocha'], ['Volkswagen', 'Transporter T2', 1975, 'Pão de Forma'], ['Volkswagen', 'Transporter', 2015, 'Transporter'],
  ['VW', 'e-Golf', 2019, 'Golf'], ['Austin', 'Mini', 1978, 'Mini clássico'], ['Mini', 'Cooper S', 2018, 'Mini'], ['Mini', 'Countryman', 2018, 'Countryman'], ['Rover', 'Mini', 1995, 'Mini clássico'],
  ['Renault', 'Megane E-Tech', 2023, 'Mégane E-Tech'], ['Renault', 'Mégane R.S.', 2020, 'Mégane'], ['Renault', '4L', 1980, 'Renault 4'], ['Renault', 'Renault 5', 1985, 'Renault 5'],
  ['Citroën', 'C3 Aircross', 2020, 'C3 Aircross'], ['Citroën', 'C3', 2020, 'C3'], ['Citroën', 'Grand C4 Picasso', 2015, 'C4 Picasso'], ['Citroën', 'ID 19', 1965, 'DS'], ['Citroën', 'DS3', 2014, 'DS 3'],
  ['Kia', "Cee'd", 2014, 'Ceed'], ['Toyota', 'Yaris Cross', 2022, 'Yaris Cross'], ['Audi', 'RS3', 2020, 'A3'], ['Audi', 'SQ5', 2020, 'Q5'], ['Audi', 'Q8 e-tron', 2023, 'Q8 e-tron'],
  ['Peugeot', 'e-208', 2022, '208'], ['Vauxhall', 'Corsa-e', 2022, 'Corsa'], ['Opel', 'Mokka-e', 2022, 'Mokka'], ['Tesla', 'Model 3', 2022, 'Model 3'], ['Land Rover', 'Range Rover Sport', 2020, 'Range Rover Sport'],
  ['Mazda', '3', 2020, 'Mazda3'], ['Mazda', 'Mazda3', 2020, 'Mazda3'], ['Hyundai', 'Ioniq 5', 2022, 'Ioniq 5'], ['Skoda', 'Octavia Combi', 2020, 'Octavia'], ['SEAT', 'Leon', 2020, 'León'],
  ['Fiat', '500X', 2020, '500X'], ['Fiat', '500e', 2022, '500'], ['Mercedes-Benz', 'Stuttgart', 1930, null], ['Renault', 'TreZor', 2016, null], ['Hyundai', 'N Vision 74', 2023, null], ['Citroën', 'C3-XR', 2020, 'C3'],
];
test('respostas da IA caem na carta certa', () => {
  for (const [make, model, y, want] of CASES) assert.equal(findModel(make, model, y)?.key.split('|')[1] ?? null, want && norm(want), `${make} ${model}`);
});

test('regra da segunda opinião', () => {
  const g = (make, model, confidence) => guesses([{ make, model, confidence }]);
  assert.equal(doubt(g('Renault', 'Clio', 90)), '');
  assert.equal(doubt(g('Renault', 'TreZor', 95)), '');
  assert.match(doubt(g('Renault', 'Clio', 89)), /89%/);
  assert.match(doubt([]), /any car/);
  assert.equal(guesses([{ make: 'VW', model: 'Golf' }, { make: 'Volkswagen', model: 'Golf GTI' }, { make: 'VW', model: 'Polo' }]).length, 2);
});

test('clássicos são pelo menos raros e a carta fica com a raridade mais alta', () => {
  assert.equal(isClassic(1996, 2026), true); assert.equal(isClassic(1997, 2026), false); assert.equal(isClassic(0, 2026), false);
  const golf = keyOf('VW', 'Golf');
  const a = { key: golf, make: 'Volkswagen', model: 'Golf', yearTo: 2020, at: 1 }, b = { ...a, yearTo: 1985, at: 2, version: 'GTI' };
  assert.equal(rarityOf(a, 2026), 1); assert.equal(rarityOf(b, 2026), 3);
  const cards = toCards([a, b], 2026);
  assert.equal(cards.length, 1); assert.equal(cards[0].rarity, 3); assert.equal(cards[0].classic, true); assert.deepEqual(cards[0].versions, ['GTI']);
  assert.equal(rarityOf({ key: 'x|y', yearTo: 2020, aiRarity: 1 }, 2026), 2);
});

import { share } from '../js/match.js';
test('completion: never 0% with cars nor 100% before it is full', () => {
  assert.deepEqual([[0, 10], [6, 902], [1, 1500], [1, 10], [2, 29], [901, 902], [10, 10], [0, 0], [29, 100]].map(([a, b]) => share(a, b)), ['0%', '0.6%', '0.1%', '10%', '6.8%', '99%', '100%', '0%', '29%']);
});
