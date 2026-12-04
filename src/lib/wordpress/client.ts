import { WP_MAX_PER_PAGE } from './endpoints';

/**
 * Minimal, server-side WordPress REST client. It returns raw JSON as `unknown`;
 * mapper functions (to be added in ./mappers during Phase 4) validate and
 * normalize it into internal models.
 *
 * Runs at build time only. Never import it from client-side code.
 */

export class WordPressRequestError extends Error {
  override name = 'WordPressRequestError';

  constructor(
    message: string,
    readonly url: string,
    readonly status?: number,
  ) {
    super(`${message} (${status ? `HTTP ${status}, ` : ''}${url})`);
  }
}

export interface WordPressClientOptions {
  /** Base URL of the WordPress site, e.g. https://cms.example.com */
  baseUrl: string;
  timeoutMs?: number;
  /** Injected in tests. */
  fetch?: typeof fetch;
}

export type QueryParams = Record<string, string | number | boolean | undefined>;

export interface WordPressResponse {
  data: unknown;
  /** From X-WP-Total / X-WP-TotalPages on collection routes; undefined otherwise. */
  total?: number;
  totalPages?: number;
}

export interface WordPressClient {
  /** Origin of the WordPress site, e.g. https://cms.example.com */
  readonly origin: string;
  get(route: string, params?: QueryParams): Promise<WordPressResponse>;
  /** Fetches every page of a collection route and concatenates the items. */
  getAll(route: string, params?: QueryParams): Promise<unknown[]>;
}

function parseHeaderInt(value: string | null): number | undefined {
  if (value === null) return undefined;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export function createWordPressClient(options: WordPressClientOptions): WordPressClient {
  const { timeoutMs = 10_000 } = options;
  const fetchImpl = options.fetch ?? fetch;
  const apiRoot = new URL('wp-json', options.baseUrl.endsWith('/') ? options.baseUrl : `${options.baseUrl}/`);

  function buildUrl(route: string, params: QueryParams = {}): URL {
    const url = new URL(`${apiRoot.pathname}${route}`, apiRoot);
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined) url.searchParams.set(key, String(value));
    }
    return url;
  }

  async function get(route: string, params?: QueryParams): Promise<WordPressResponse> {
    const url = buildUrl(route, params);
    let response: Response;
    try {
      response = await fetchImpl(url, {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (error) {
      const reason =
        error instanceof Error && (error.name === 'TimeoutError' || error.name === 'AbortError')
          ? `Request timed out after ${timeoutMs} ms`
          : `Request failed: ${error instanceof Error ? error.message : String(error)}`;
      throw new WordPressRequestError(reason, url.toString());
    }

    if (!response.ok) {
      throw new WordPressRequestError('Unexpected response', url.toString(), response.status);
    }

    let data: unknown;
    try {
      data = await response.json();
    } catch {
      throw new WordPressRequestError('Response was not valid JSON', url.toString(), response.status);
    }

    return {
      data,
      total: parseHeaderInt(response.headers.get('X-WP-Total')),
      totalPages: parseHeaderInt(response.headers.get('X-WP-TotalPages')),
    };
  }

  async function getAll(route: string, params: QueryParams = {}): Promise<unknown[]> {
    const items: unknown[] = [];
    let page = 1;
    let totalPages = 1;
    do {
      const response = await get(route, { per_page: WP_MAX_PER_PAGE, ...params, page });
      if (!Array.isArray(response.data)) {
        throw new WordPressRequestError('Expected a collection (JSON array)', buildUrl(route).toString());
      }
      items.push(...response.data);
      totalPages = response.totalPages ?? 1;
      page += 1;
    } while (page <= totalPages);
    return items;
  }

  return { origin: apiRoot.origin, get, getAll };
}
