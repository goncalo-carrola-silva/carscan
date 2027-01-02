import test from 'node:test';
import assert from 'node:assert/strict';
import { MODELS } from '../js/catalog.js';
import { PICTURES, pictureUrl, sourceUrl } from '../js/pictures.js';
import { spares } from '../js/match.js';

test('cada modelo do catálogo tem uma imagem fixa, só dele e com licença', () => {
  assert.deepEqual(MODELS.filter((m) => !PICTURES.has(m.key)).map((m) => m.key), []); assert.equal(PICTURES.size, MODELS.length);
  assert.equal(new Set([...PICTURES.values()].map((p) => p.file)).size, MODELS.length);
  for (const [k, p] of PICTURES) { assert.match(p.file, /^[0-9a-f]\/[0-9a-f]{2}\/\S+\.(jpe?g|png)$/i, k); assert.ok(p.license, k); }
  assert.match(pictureUrl('renault|clio'), /^https:\/\/upload\.wikimedia\.org\/.+\/250px-/); assert.equal(pictureUrl('x|y'), ''); assert.match(sourceUrl('renault|clio'), /File:/);
});
test('só a foto mais recente de cada modelo fica guardada', () => {
  const f = (id, key, at, photo = {}) => ({ id, key, at, photo }), l = [f(1, 'a', 1), f(2, 'a', 3), f(3, 'a', 2), f(4, 'b', 1), f(5, 'b', 9, null)];
  assert.deepEqual(spares(l).map((x) => x.id), [1, 3]);
  assert.deepEqual(spares([f(1, 'a', 5), f(2, 'a', 5)]).length, 1); assert.deepEqual(spares([]), []);
});
