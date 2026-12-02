import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createMediaApp } from './media.mjs';

const uid = 'paQi4R2liKhkGCch2RbDNCDSXuA3';
const config = { IMAGEKIT_PRIVATE_KEY: 'server-secret', IMAGEKIT_PUBLIC_KEY: 'public-key', MEDIA_ALLOWED_ORIGINS: 'https://camp.example' };
async function fixture(t, overrides = {}, clientOverrides = {}) {
  const calls = [];
  const client = {
    helper: { getAuthenticationParameters: (token, expire) => ({ token, expire, signature: 'signed' }) },
    assets: { list: async query => { calls.push(query); return [
      { fileId: 'image1', name: 'Lake.jpg', fileType: 'image', url: 'https://ik.imagekit.io/5billionstars/lake.jpg', size: 100 },
      { fileId: 'video1', name: 'Camp.mp4', fileType: 'non-image', mime: 'video/mp4', url: 'https://ik.imagekit.io/5billionstars/camp.mp4', size: 1000 },
      { fileId: 'other', name: 'file.js', fileType: 'non-image', mime: 'text/javascript', url: 'https://ik.imagekit.io/5billionstars/file.js' },
      { fileId: 'private', fileType: 'image', isPrivateFile: true, url: 'https://ik.imagekit.io/5billionstars/private.jpg' }
    ]; } }, ...clientOverrides
  };
  const app = createMediaApp({ ...config, ...overrides }, { client, verifyToken: async token => {
    if (token === 'expired') throw new Error('expired');
    return { uid: token === 'admin' ? uid : 'another-user' };
  } });
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  t.after(() => new Promise(resolve => { server.close(resolve); server.closeAllConnections(); }));
  const base = `http://127.0.0.1:${server.address().port}/api/media`;
  const request = (path = '', options = {}) => fetch(base + path, { ...options, headers: { Authorization: 'Bearer admin', ...options.headers } });
  return { request, calls };
}
test('requires valid Firebase login and designated admin before issuing signatures', async t => {
  const { request } = await fixture(t);
  for (const token of ['', 'expired', 'other']) {
    const result = await request('/auth', { headers: { Authorization: token ? 'Bearer ' + token : '' } });
    assert.equal(result.status, token === 'other' ? 403 : 401);
  }
  const first = await request('/auth'), body = await first.json();
  assert.equal(first.status, 200); assert.equal(first.headers.get('cache-control'), 'no-store');
  assert.equal(body.publicKey, 'public-key'); assert.equal(body.signature, 'signed');
  assert.ok(body.expire > Date.now() / 1000 && body.expire <= Date.now() / 1000 + 301);
  assert.notEqual(body.token, (await (await request('/auth')).json()).token);
  assert.ok(!JSON.stringify(body).includes('server-secret'));
});
test('allows configured origins and authorization preflight, rejects other origins', async t => {
  const { request } = await fixture(t);
  const allowed = await request('/auth', { method: 'OPTIONS', headers: { Origin: 'https://camp.example', Authorization: '' } });
  assert.equal(allowed.status, 204); assert.equal(allowed.headers.get('access-control-allow-origin'), 'https://camp.example');
  assert.match(allowed.headers.get('access-control-allow-headers'), /Authorization/);
  assert.equal((await request('/auth', { headers: { Origin: 'https://evil.example' } })).status, 403);
});
test('lists public image and video assets, supports pagination and validates filters', async t => {
  const { request, calls } = await fixture(t);
  const all = await (await request()).json();
  assert.deepEqual(all.items.map(item => item.kind), ['image', 'video']);
  const videos = await (await request('?type=video&page=2')).json();
  assert.equal(videos.items.length, 1); assert.equal(videos.items[0].kind, 'video');
  assert.equal(calls[1].skip, 24); assert.equal(calls[1].fileType, 'non-image');
  for (const query of ['?page=0', '?page=1.5', '?type=folder']) assert.equal((await request(query)).status, 400);
});
test('returns safe setup/provider errors and rate limits upload credentials', async t => {
  const missing = await fixture(t, { IMAGEKIT_PRIVATE_KEY: '' });
  assert.equal((await missing.request('/auth')).status, 503);
  const broken = await fixture(t, {}, { assets: { list: async () => { throw new Error('server-secret'); } } });
  const failed = await broken.request(); assert.equal(failed.status, 502); assert.ok(!(await failed.text()).includes('server-secret'));
  const { request } = await fixture(t);
  for (let i = 0; i < 20; i++) assert.equal((await request('/auth')).status, 200);
  const limited = await request('/auth'); assert.equal(limited.status, 429); assert.ok(limited.headers.get('retry-after'));
});
