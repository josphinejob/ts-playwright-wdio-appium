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
    const url = this.resolveURL(path);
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

    return this.parseResponse<T>(response, 'GET', url);
  }

  async post<T>(path: string, body: unknown): Promise<T> {
    const url = this.resolveURL(path);
    const headers = new Headers(this.defaultHeaders);
    headers.set('Content-Type', 'application/json');

    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    });

    return this.parseResponse<T>(response, 'POST', url);
  }

  private resolveURL(path: string): URL {
    const url = new URL(path, this.baseURL);
    if (url.origin !== this.baseURL.origin) {
      throw new Error('API request path must use the configured API base URL origin');
    }

    return url;
  }

  private async parseResponse<T>(response: Response, method: string, url: URL): Promise<T> {
    if (!response.ok) {
      throw new Error(`${method} ${url.pathname} failed with status ${response.status}`);
    }

    const body = await response.text();
    try {
      return JSON.parse(body) as T;
    } catch (error) {
      throw new Error(`${method} ${url.pathname} returned invalid JSON`, { cause: error });
    }
  }
}

export function createApiClient(options: { token?: string } = {}): ApiClient {
  const token = options.token ?? env.apiToken;

  return new ApiClient({
    baseURL: requiredEnv(env.apiBaseURL, 'API_BASE_URL'),
    ...(token ? { token } : {}),
  });
}
