import { env, requiredEnv } from '../config/env';

type ApiClientOptions = {
  baseURL: string;
  token?: string;
};

type GetOptions = {
  headers?: HeadersInit;
  query?: Record<string, string | number | boolean>;
  signal?: AbortSignal;
};

export class ApiClient {
  private readonly baseURL: URL;
  private readonly defaultHeaders: Headers;

  constructor({ baseURL, token }: ApiClientOptions) {
    this.baseURL = new URL(baseURL);
    if (!this.baseURL.pathname.endsWith('/')) {
      this.baseURL.pathname += '/';
    }
    if (!['http:', 'https:'].includes(this.baseURL.protocol)) {
      throw new Error('API base URL must use http or https');
    }
    if (this.baseURL.username || this.baseURL.password) {
      throw new Error('API base URL must not include embedded credentials');
    }

    this.defaultHeaders = new Headers({ Accept: 'application/json' });
    if (token) {
      this.defaultHeaders.set('Authorization', `Bearer ${token}`);
    }
  }

  async get<T>(path: string, options: GetOptions = {}): Promise<T> {
    const url = new URL(path, this.baseURL);
    if (url.origin !== this.baseURL.origin) {
      throw new Error('API request path must use the configured API base URL origin');
    }

    for (const [key, value] of Object.entries(options.query ?? {})) {
      url.searchParams.set(key, String(value));
    }

    const headers = new Headers(this.defaultHeaders);
    new Headers(options.headers).forEach((value, key) => headers.set(key, value));

    const response = await fetch(url, {
      method: 'GET',
      headers,
      ...(options.signal ? { signal: options.signal } : {}),
    });

    if (!response.ok) {
      throw new Error(`GET ${url.pathname} failed with status ${response.status}`);
    }

    const body = await response.text();
    try {
      return JSON.parse(body) as T;
    } catch (error) {
      throw new Error(`GET ${url.pathname} returned invalid JSON`, { cause: error });
    }
  }
}

export function createApiClient(): ApiClient {
  return new ApiClient({
    baseURL: requiredEnv(env.apiBaseURL, 'API_BASE_URL'),
    ...(env.apiToken ? { token: env.apiToken } : {}),
  });
}
