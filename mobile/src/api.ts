/** The only place that talks to the Backend API. */

export interface Answers {
  bedtime: number; // hour, 26 means 02:00
  wake: number;
  cleanliness: number;
  noise: number;
  quietStudy: number;
  guests: number;
  smokes: boolean;
  chores: 'rota' | 'split' | 'each_own';
  conflict: 'talk' | 'message' | 'mediator';
}

export interface Preferences {
  city: string;
  budgetMin: number;
  budgetMax: number;
  acceptsSmoker: boolean;
  cityMandatory: boolean;
  budgetMandatory: boolean;
  smokingMandatory: boolean;
}

export interface Profile {
  displayName: string;
  university: string;
}

export interface Fact {
  topic: string;
  you: string;
  candidate: string;
}

export interface Candidate extends Profile {
  id: string;
  city: string;
  score: number;
  similarities: Fact[];
  differences: Fact[];
}

export interface Matches {
  method: 'model' | 'rules' | null; // null when there are no candidates
  candidates: Candidate[];
}

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';
const TIMEOUT_MS = 10_000;

export class ApiError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

export const messageOf = (error: unknown) =>
  error instanceof ApiError ? error.message : 'Something went wrong. Try again.';

async function call<T>(method: string, path: string, token?: string, body?: unknown): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(API_URL + path, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
    const text = await response.text();
    const data = text ? JSON.parse(text) : undefined;
    if (!response.ok) throw new ApiError(response.status, [data?.message ?? 'Request failed'].flat().join('\n'));
    return data;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(0, 'The server cannot be reached. Check the connection and try again.');
  } finally {
    clearTimeout(timer);
  }
}

/** A step that the student has not completed yet is null. */
async function orNull<T>(request: Promise<T>): Promise<T | null> {
  try {
    return await request;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export const register = (email: string, password: string) =>
  call<{ id: string }>('POST', '/auth/register', undefined, { email, password });

export const signIn = async (email: string, password: string) =>
  (await call<{ token: string }>('POST', '/auth/login', undefined, { email, password })).token;

export const signOut = (token: string) => call<void>('POST', '/auth/logout', token);

export async function readSetup(token: string) {
  const [profile, answers, preferences] = await Promise.all([
    orNull(call<Profile>('GET', '/me/profile', token)),
    orNull(call<Answers>('GET', '/me/answers', token)),
    orNull(call<Preferences>('GET', '/me/preferences', token)),
  ]);
  return { profile, answers, preferences };
}

export type Setup = Awaited<ReturnType<typeof readSetup>>;

export const isComplete = (setup: Setup) => Boolean(setup.profile && setup.answers && setup.preferences);

/** The consent goes first: the server refuses everything else without it (FR-13). */
export async function saveSetup(token: string, profile: Profile, answers: Answers, preferences: Preferences) {
  await call('POST', '/me/consent', token, { textVersion: 'draft-1' });
  await call('PUT', '/me/profile', token, profile);
  await call('PUT', '/me/answers', token, answers);
  await call('PUT', '/me/preferences', token, preferences);
}

export const readMatches = (token: string) => call<Matches>('GET', '/recommendations', token);
