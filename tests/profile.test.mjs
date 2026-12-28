import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanProfile, AVATARS } from '../js/profile.js';
test('profile: only a name and a known avatar or JPEG photo get through', () => {
  assert.equal(cleanProfile(null), null);
  assert.equal(cleanProfile({ name: '   ' }), null);
  assert.deepEqual(cleanProfile({ name: '  Ana   Sa ', avatar: 3 }), { name: 'Ana Sa', avatar: 3 });
  assert.equal(cleanProfile({ name: 'x'.repeat(90), avatar: 1 }).name.length, 24);
  for (const avatar of [AVATARS.length, -1, 1.5, 'https://a.b/c.jpg', 'data:image/jpeg;base64,"><script>', undefined]) assert.equal(cleanProfile({ name: 'A', avatar }).avatar, 0);
  const ok = 'data:image/jpeg;base64,' + 'A'.repeat(200);
  assert.equal(cleanProfile({ name: 'A', avatar: ok }).avatar, ok);
});
