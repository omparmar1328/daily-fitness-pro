import test from 'node:test';
import assert from 'node:assert/strict';
import avatar from '../avatar-studio.js';

test('portrait options normalize independently and reject unknown values', () => {
  const result = avatar.normalize({skin:avatar.options.skin[4],style:'Long',face:'Angular',outfit:'bad',accessory:'Glasses'});
  assert.equal(result.skin, avatar.options.skin[4]);
  assert.equal(result.style, 'Long');
  assert.equal(result.face, 'Angular');
  assert.equal(result.outfit, avatar.defaults.outfit);
  assert.match(avatar.art(result), /<svg/);
  assert.notEqual(avatar.art(result), avatar.art(result));
});
test('profile photos accept only bounded JPEG data URLs', () => {
  assert.equal(avatar.validPhoto('data:image/jpeg;base64,YWJj'), true);
  assert.equal(avatar.validPhoto('https://example.com/image.jpg'), false);
  assert.equal(avatar.validPhoto('data:image/png;base64,YWJj'), false);
  assert.equal(avatar.validPhoto('data:image/jpeg;base64,'+'A'.repeat(250001)), false);
});
