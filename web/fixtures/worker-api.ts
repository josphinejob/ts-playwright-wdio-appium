import { randomUUID } from 'node:crypto';
import { createApiClient, type ApiClient } from '../../shared/api/api-client';
import { env, requiredEnv } from '../../shared/config/env';
import { authFixture } from './auth';
import { workerAuthFixture } from './worker-auth';

type Auth0TokenResponse = {
  access_token?: unknown;
};

type WorkerApiFixtures = {
  workerApi: WorkerApiFactory;
};

type EmptyFixtures = Record<never, never>;

async function requestAuth0AccessToken(): Promise<string> {
  const issuerURL = requiredEnv(env.auth0IssuerURL, 'AUTH0_ISSUER_URL');
  const clientId = requiredEnv(env.auth0ClientId, 'AUTH0_CLIENT_ID');
  const clientSecret = requiredEnv(env.auth0ClientSecret, 'AUTH0_CLIENT_SECRET');
  const audience = requiredEnv(env.auth0Audience, 'AUTH0_AUDIENCE');
  const tokenURL = new URL('/oauth/token', issuerURL);

  const response = await fetch(tokenURL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      grant_type: 'client_credentials',
      client_id: clientId,
      client_secret: clientSecret,
      audience,
    }),
  });

  if (!response.ok) {
    throw new Error(`Auth0 client-credentials request failed with status ${response.status}`);
  }

  const tokenResponse = (await response.json()) as Auth0TokenResponse;
  if (typeof tokenResponse.access_token !== 'string' || !tokenResponse.access_token) {
    throw new Error('Auth0 token response did not contain an access token');
  }

  return tokenResponse.access_token;
}

function safeIdPart(value: string): string {
  const safeValue = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  if (!safeValue) {
    throw new Error('Worker API identifier labels must contain letters or numbers');
  }

  return safeValue;
}

async function createWorkerApiFactory(workerIndex: number): Promise<WorkerApiFactory> {
  const accessToken = await requestAuth0AccessToken();
  const runId = safeIdPart(env.testRunId ?? randomUUID());
  const namespace = `${runId}-worker-${workerIndex}`;

  return new WorkerApiFactory(createApiClient({ token: accessToken }), namespace, workerIndex);
}

export class WorkerApiFactory {
  constructor(
    readonly api: ApiClient,
    readonly namespace: string,
    readonly workerIndex: number,
  ) {}

  createId(label: string): string {
    return `${this.namespace}-${safeIdPart(label)}-${randomUUID()}`;
  }

  create<T>(path: string, label: string, createPayload: (id: string) => unknown): Promise<T> {
    return this.api.post<T>(path, createPayload(this.createId(label)));
  }
}

export const workerApiFixture = authFixture.extend<EmptyFixtures, WorkerApiFixtures>({
  workerApi: [
    // Playwright requires the unused test-fixture argument to be destructured.
    // eslint-disable-next-line no-empty-pattern
    async ({}, use, workerInfo) => {
      await use(await createWorkerApiFactory(workerInfo.workerIndex));
    },
    { scope: 'worker' },
  ],
});

export const workerAuthApiFixture = workerAuthFixture.extend<EmptyFixtures, WorkerApiFixtures>({
  workerApi: [
    // Playwright requires the unused test-fixture argument to be destructured.
    // eslint-disable-next-line no-empty-pattern
    async ({}, use, workerInfo) => {
      await use(await createWorkerApiFactory(workerInfo.workerIndex));
    },
    { scope: 'worker' },
  ],
});
