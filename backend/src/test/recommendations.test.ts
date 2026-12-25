/**
 * The core workflow. The IDs match docs/pa2/A-srs.md.
 * The first group needs the real ML Service at ML_SERVICE_URL. The failure cases use a
 * small stand-in server, because a healthy service cannot be asked to misbehave.
 */
import assert from 'node:assert/strict';
import { createServer, type RequestListener } from 'node:http';
import type { AddressInfo } from 'node:net';
import { after, before, beforeEach, test } from 'node:test';
import { ANSWERS, type Api, startApi } from './api.js';

let api: Api;
let realMl: string;
before(async () => {
  api = await startApi();
  realMl = api.ml.url;
  await fetch(`${realMl}/openapi.json`).catch(() => {
    throw new Error(`Start the ML Service at ${realMl} first, see backend/README.md`);
  });
});
beforeEach(async () => {
  api.ml.url = realMl;
  await api.prisma.user.deleteMany();
});
after(() => api?.close());

async function withMl(listener: RequestListener, run: () => Promise<void>) {
  const server = createServer(listener).listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  api.ml.url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  try {
    await run();
  } finally {
    server.closeAllConnections();
    server.close();
  }
}

test('FT-12: app data to ranked list through the real ML Service', async () => {
  const me = await api.student('me');
  await api.student('opposite', { bedtime: 28, wake: 12, cleanliness: 1, noise: 5, guests: 5, chores: 'split' });
  await api.student('twin');
  await api.student('close', { bedtime: 24.5, cleanliness: 3 });

  const first = await api.call('GET', '/recommendations', { token: me.token });
  assert.equal(first.status, 200);
  assert.equal(first.body.method, 'rules'); // no model has passed the gate (ADR-2)
  assert.deepEqual(first.body.candidates.map((c: any) => c.displayName), ['twin', 'close', 'opposite']);
  assert.equal(first.body.candidates[0].score, 1);
  assert.ok(!first.text.includes('@'), 'no email of another student (NFR-03)');
  assert.deepEqual((await api.call('GET', '/recommendations', { token: me.token })).body, first.body);

  const stored = await api.prisma.compatibilityPrediction.findMany({ where: { studentId: me.id } });
  assert.equal(stored.length, 6); // two requests, three candidates
  assert.ok(stored.every((p) => p.method === 'rules' && p.modelVersion === 'rules-1'));
});

test('FT-13: explanations equal the stored answers', async () => {
  const me = await api.student('me');
  await api.student('other', { bedtime: 26, cleanliness: 1, noise: 3, guests: 2 });
  const { body } = await api.call('GET', '/recommendations', { token: me.token });
  assert.deepEqual(body.candidates[0].differences, [
    { topic: 'Bedtime', you: '23:30', candidate: '02:00' },
    { topic: 'Cleanliness', you: '4 of 5', candidate: '1 of 5' },
  ]);
  assert.deepEqual(body.candidates[0].similarities.slice(0, 2), [
    { topic: 'Noise tolerance', you: '2 of 5', candidate: '3 of 5' },
    { topic: 'Guests', you: '2 of 5', candidate: '2 of 5' },
  ]);
});

test('FT-16: a changed answer is used by the next request', async () => {
  const me = await api.student('me');
  await api.student('early', { bedtime: 22 });
  await api.student('late', { bedtime: 27 });
  const names = async () => (await api.call('GET', '/recommendations', { token: me.token }))
    .body.candidates.map((c: any) => c.displayName);
  assert.deepEqual(await names(), ['early', 'late']);
  await api.call('PUT', '/me/answers', { token: me.token, body: { ...ANSWERS, bedtime: 27 } });
  assert.deepEqual(await names(), ['late', 'early']);
});

test('FT-09: of 20 students exactly the eligible ones are returned', async () => {
  // I need Astana, 60-100 thousand KZT and a non-smoker. I do not smoke.
  const strict = { cityMandatory: true, budgetMandatory: true, smokingMandatory: true, acceptsSmoker: false };
  const me = await api.student('me', {}, strict);
  const expected: string[] = [];
  const add = async (name: string, eligible: boolean, answers = {}, preferences = {}) => {
    const created = await api.student(name, answers, preferences);
    if (eligible) expected.push(name);
    return created;
  };
  for (let i = 1; i <= 8; i++) await add(`fits${i}`, true);
  await add('same-city-other-case', true, {}, { city: 'astana' });
  await add('budget-touches-top', true, {}, { budgetMin: 100000, budgetMax: 150000 });
  await add('budget-touches-bottom', true, {}, { budgetMin: 10000, budgetMax: 60000 });
  await add('budget-above', false, {}, { budgetMin: 100001, budgetMax: 150000 });
  await add('budget-below', false, {}, { budgetMin: 10000, budgetMax: 59999 });
  await add('other-city', false, {}, { city: 'Almaty' });
  await add('smoker', false, { smokes: true });
  const hidden = await add('hidden', false);
  await api.prisma.studentProfile.update({ where: { userId: hidden.id }, data: { visible: false } });
  const blocked = await add('blocked', false);
  await api.prisma.user.update({ where: { id: blocked.id }, data: { blockedAt: new Date() } });
  await api.account('registered-only@example.test');
  await add('strict-but-fits', true, {}, strict);
  assert.equal(await api.prisma.user.count(), 20);

  const { body } = await api.call('GET', '/recommendations', { token: me.token });
  assert.deepEqual(body.candidates.map((c: any) => c.displayName).sort(), expected.sort());
});

test('FT-09: mandatory constraints of the candidate also count', async () => {
  const me = await api.student('me', { smokes: true }); // nothing is mandatory for me
  await api.student('needs-other-city', {}, { city: 'Almaty', cityMandatory: true });
  await api.student('needs-other-budget', {}, { budgetMin: 200000, budgetMax: 300000, budgetMandatory: true });
  await api.student('needs-non-smoker', {}, { acceptsSmoker: false, smokingMandatory: true });
  await api.student('only-prefers', {}, {
    city: 'Almaty', budgetMin: 200000, budgetMax: 300000, acceptsSmoker: false,
  });
  const { body } = await api.call('GET', '/recommendations', { token: me.token });
  assert.deepEqual(body.candidates.map((c: any) => c.displayName), ['only-prefers']);
});

test('FT-19: no eligible candidates gives 200 and an empty list', async () => {
  const me = await api.student('me');
  const answer = await api.call('GET', '/recommendations', { token: me.token });
  assert.deepEqual([answer.status, answer.body.candidates], [200, []]);
});

test('a student without answers is asked to complete them', async () => {
  const me = await api.account('empty@example.test');
  assert.equal((await api.call('GET', '/recommendations', { token: me.token })).status, 409);
});

test('SEC-06: the ML Service receives answers without id, name or email', async () => {
  const me = await api.student('my-name');
  const other = await api.student('other-name');
  let received = '';
  await withMl((request, response) => {
    request.on('data', (chunk) => { received += chunk; });
    request.on('end', () => response.writeHead(500).end());
  }, async () => { await api.call('GET', '/recommendations', { token: me.token }); });
  assert.match(received, /"candidate_ref"/);
  for (const secret of [me.id, other.id, 'my-name', 'other-name', '@']) assert.ok(!received.includes(secret));
});

test('FT-18: a stopped, failing, silent or wrong ML Service gives 503 and no score', async () => {
  const me = await api.student('me');
  await api.student('other');
  const refused = async () => {
    const answer = await api.call('GET', '/recommendations', { token: me.token });
    assert.equal(answer.status, 503);
    assert.ok(!answer.text.includes('"score"'));
  };
  api.ml.url = 'http://127.0.0.1:1'; // nothing listens here
  await refused();
  await withMl((_, response) => response.writeHead(503).end(), refused);
  await withMl(() => { /* never answers */ }, async () => {
    const start = Date.now();
    await refused();
    assert.ok(Date.now() - start < 5000, 'within the limit of NFR-01');
  });
  for (const results of [[], [{ candidate_ref: 'x', compatibility_score: 1 }]]) {
    await withMl((_, response) => response.setHeader('content-type', 'application/json')
      .end(JSON.stringify({ method: 'rules', model_version: '1', results })), refused);
  }
  await withMl((request, response) => {
    let text = '';
    request.on('data', (chunk) => { text += chunk; });
    request.on('end', () => {
      const [{ candidate_ref }] = JSON.parse(text).candidates;
      const results = [{ candidate_ref, compatibility_score: 1.7 }];
      response.setHeader('content-type', 'application/json')
        .end(JSON.stringify({ method: 'rules', model_version: '1', results }));
    });
  }, refused);
  assert.equal(await api.prisma.compatibilityPrediction.count(), 0);
});
