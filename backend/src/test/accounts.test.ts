/** Accounts, consent and saved data. The IDs match docs/pa2/A-srs.md. */
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { ANSWERS, type Api, PREFERENCES, startApi } from './api.js';

let api: Api;
before(async () => { api = await startApi(); });
after(() => api?.close());

const CONSENT = { textVersion: 'draft-1' };

test('FT-01, FT-02, REL-01: ten equal registrations create one account', async () => {
  const body = { email: 'same@example.test', password: api.password };
  const all = await Promise.all(Array.from({ length: 10 }, () => api.call('POST', '/auth/register', { body })));
  assert.deepEqual(all.map((r) => r.status).sort(), [201, ...Array(9).fill(409)]);
  const upperCase = await api.call('POST', '/auth/register', { body: { ...body, email: 'SAME@example.test' } });
  assert.equal(upperCase.status, 409);
  assert.equal(await api.prisma.user.count({ where: { email: body.email } }), 1);
});

test('FT-01: a short password or a wrong email creates no account', async () => {
  for (const body of [{ email: 'x@example.test', password: '1234567' }, { email: 'x', password: api.password }]) {
    assert.equal((await api.call('POST', '/auth/register', { body })).status, 400);
  }
  assert.equal(await api.prisma.user.count({ where: { email: { startsWith: 'x' } } }), 0);
});

test('FT-03, FT-04, FT-20: sign-in, wrong credentials, sign-out', async () => {
  const { token } = await api.account('signin@example.test');
  assert.equal((await api.call('GET', '/me/profile', { token })).status, 404); // signed in, nothing saved
  for (const email of ['signin@example.test', 'unknown@example.test']) {
    const wrong = await api.call('POST', '/auth/login', { body: { email, password: 'wrong password' } });
    assert.equal(wrong.status, 401);
  }
  assert.equal((await api.call('POST', '/auth/logout', { token })).status, 204);
  assert.equal((await api.call('GET', '/me/profile', { token })).status, 401);
});

test('SEC-07: an expired session is refused', async () => {
  const { id, token } = await api.account('expired@example.test');
  await api.prisma.session.updateMany({ where: { userId: id }, data: { expiresAt: new Date(0) } });
  assert.equal((await api.call('GET', '/me/profile', { token })).status, 401);
});

test('SEC-04: only hashes of passwords and tokens are stored', async () => {
  const { id, token } = await api.account('hash@example.test');
  const user = await api.prisma.user.findUniqueOrThrow({ where: { id }, include: { sessions: true } });
  assert.match(user.passwordHash, /^\$2[ab]\$12\$/);
  assert.ok(!JSON.stringify(user).includes(token));
});

test('SEC-01: every other endpoint returns 401 without a token', async () => {
  for (const [method, path] of [
    ['POST', '/auth/logout'], ['POST', '/me/consent'], ['GET', '/me/profile'], ['PUT', '/me/profile'],
    ['GET', '/me/answers'], ['PUT', '/me/answers'], ['GET', '/me/preferences'], ['PUT', '/me/preferences'],
    ['GET', '/recommendations'],
  ]) assert.equal((await api.call(method, path)).status, 401, `${method} ${path}`);
});

test('FT-17: nothing is saved without consent', async () => {
  const { id, token } = await api.account('noconsent@example.test');
  for (const [path, body] of [
    ['/me/answers', ANSWERS], ['/me/preferences', PREFERENCES],
    ['/me/profile', { displayName: 'A', university: 'B' }],
  ] as const) assert.equal((await api.call('PUT', path, { token, body })).status, 403, path);
  const user = await api.prisma.user.findUniqueOrThrow({
    where: { id }, include: { answers: true, preference: true, profile: true },
  });
  assert.deepEqual([user.answers, user.preference, user.profile], [null, null, null]);
});

test('FT-05: a profile is returned unchanged and belongs to the signed-in student', async () => {
  const [me, other] = [await api.student('profile-me'), await api.student('profile-other')];
  const body = { displayName: 'Aruzhan', university: 'Test University' };
  assert.equal((await api.call('PUT', '/me/profile', { token: me.token, body })).status, 200);
  assert.deepEqual((await api.call('GET', '/me/profile', { token: me.token })).body, body);
  const withId = { ...body, userId: other.id };
  assert.equal((await api.call('PUT', '/me/profile', { token: me.token, body: withId })).status, 400);
  const unchanged = await api.call('GET', '/me/profile', { token: other.token });
  assert.equal(unchanged.body.displayName, 'profile-other');
});

test('FT-06, REL-01: answers are returned unchanged, ten equal requests leave one row', async () => {
  const { id, token } = await api.account('answers@example.test');
  await api.call('POST', '/me/consent', { token, body: CONSENT });
  const all = await Promise.all(Array.from({ length: 10 },
    () => api.call('PUT', '/me/answers', { token, body: ANSWERS })));
  assert.deepEqual(all.map((r) => r.status), Array(10).fill(200));
  assert.deepEqual((await api.call('GET', '/me/answers', { token })).body, ANSWERS);
  assert.equal(await api.prisma.questionnaireResponse.count({ where: { userId: id } }), 1);
});

test('FT-07: a missing or out-of-range answer names the field and saves nothing', async () => {
  const { token } = await api.account('invalid@example.test');
  await api.call('POST', '/me/consent', { token, body: CONSENT });
  for (const [field, value] of [
    ['noise', undefined], ['cleanliness', 6], ['bedtime', 30], ['chores', 'robot'], ['email', 'a@b.kz'],
  ] as const) {
    const answer = await api.call('PUT', '/me/answers', { token, body: { ...ANSWERS, [field]: value } });
    assert.equal(answer.status, 400);
    assert.match(answer.text, new RegExp(field));
  }
  assert.equal((await api.call('GET', '/me/answers', { token })).status, 404);
});

test('FT-08: preferences are returned unchanged, a reversed budget is refused', async () => {
  const { token } = await api.student('budget');
  const body = { ...PREFERENCES, cityMandatory: true, budgetMandatory: true };
  assert.equal((await api.call('PUT', '/me/preferences', { token, body })).status, 200);
  const reversed = { ...body, budgetMin: 200000 };
  assert.equal((await api.call('PUT', '/me/preferences', { token, body: reversed })).status, 400);
  assert.deepEqual((await api.call('GET', '/me/preferences', { token })).body, body);
});

test('DI-01: the database refuses inconsistent rows', async () => {
  const { id } = await api.student('integrity');
  const row = { ...ANSWERS, chores: 'rota', conflict: 'talk' } as const;
  const create = (data: object) => api.prisma.questionnaireResponse.create({ data: { ...row, ...data } as any });
  await assert.rejects(create({ userId: '00000000-0000-4000-8000-000000000000' }), { code: 'P2003' });
  await assert.rejects(create({ userId: id }), { code: 'P2002' });
  await assert.rejects(
    api.prisma.questionnaireResponse.update({ where: { userId: id }, data: { noise: 6 } }), /answers_in_range/);
});
