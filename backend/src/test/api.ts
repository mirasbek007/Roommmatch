import { Test } from '@nestjs/testing';
import type { AddressInfo } from 'node:net';
import { AppModule, configure } from '../app.module.js';
import { PrismaService } from '../database/prisma.service.js';
import { MlClient } from '../recommendation/ml-client.js';

export const ANSWERS = {
  bedtime: 23.5, wake: 7.5, cleanliness: 4, noise: 2, quietStudy: 4, guests: 2,
  smokes: false, chores: 'rota', conflict: 'talk',
};
export const PREFERENCES = {
  city: 'Astana', budgetMin: 60000, budgetMax: 100000, acceptsSmoker: true,
  cityMandatory: false, budgetMandatory: false, smokingMandatory: false,
};
const PASSWORD = 'correct horse';

/** Starts the whole Backend API on a free port, with a real database that is emptied first. */
export async function startApi() {
  // The tests delete all rows, so they only accept a database made for them.
  if (!new URL(process.env.DATABASE_URL ?? 'x:').pathname.endsWith('_test')) {
    throw new Error('Set DATABASE_URL to a database whose name ends with _test');
  }
  const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
  const app = configure(module.createNestApplication({ logger: false }));
  await app.listen(0, '127.0.0.1');
  const url = `http://127.0.0.1:${(app.getHttpServer().address() as AddressInfo).port}`;
  const prisma = app.get(PrismaService);
  await prisma.user.deleteMany();

  async function call(method: string, path: string, options: { token?: string; body?: unknown } = {}) {
    const response = await fetch(url + path, {
      method,
      headers: {
        'content-type': 'application/json',
        ...(options.token && { authorization: `Bearer ${options.token}` }),
      },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });
    const text = await response.text();
    return { status: response.status, text, body: text ? JSON.parse(text) : undefined };
  }

  async function account(email: string): Promise<{ id: string; token: string }> {
    const { body: { id } } = await call('POST', '/auth/register', { body: { email, password: PASSWORD } });
    const { body: { token } } = await call('POST', '/auth/login', { body: { email, password: PASSWORD } });
    return { id, token };
  }

  /** A student who has completed every step before Matches. */
  async function student(name: string, answers = {}, preferences = {}) {
    const created = await account(`${name}@example.test`);
    const { token } = created;
    await call('POST', '/me/consent', { token, body: { textVersion: 'draft-1' } });
    for (const [path, body] of [
      ['/me/profile', { displayName: name, university: 'Test University' }],
      ['/me/answers', { ...ANSWERS, ...answers }],
      ['/me/preferences', { ...PREFERENCES, ...preferences }],
    ] as const) {
      const saved = await call('PUT', path, { token, body });
      if (saved.status !== 200) throw new Error(`${path}: ${saved.text}`);
    }
    return created;
  }

  return { call, account, student, prisma, ml: app.get(MlClient), password: PASSWORD, close: () => app.close() };
}

export type Api = Awaited<ReturnType<typeof startApi>>;
