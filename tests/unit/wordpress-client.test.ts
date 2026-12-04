import { describe, expect, it, vi } from 'vitest';
import { createWordPressClient, WordPressRequestError } from '@/lib/wordpress/client';

function jsonResponse(body: unknown, init: { status?: number; headers?: Record<string, string> } = {}) {
  return new Response(JSON.stringify(body), {
    status: init.status ?? 200,
    headers: { 'Content-Type': 'application/json', ...init.headers },
  });
}

describe('createWordPressClient', () => {
  it('builds /wp-json URLs, including for WordPress installed in a subdirectory', async () => {
    const fetchMock = vi.fn(async () => jsonResponse([]));
    const client = createWordPressClient({ baseUrl: 'https://example.test/cms', fetch: fetchMock });
    await client.get('/wp/v2/pages', { slug: 'om-oss', skip: undefined });
    const url = (fetchMock.mock.calls[0] as unknown as [URL])[0];
    expect(url.toString()).toBe('https://example.test/cms/wp-json/wp/v2/pages?slug=om-oss');
  });

  it('follows X-WP-TotalPages when fetching a whole collection', async () => {
    const fetchMock = vi.fn(async (input: URL | RequestInfo) => {
      const page = new URL(String(input)).searchParams.get('page');
      return jsonResponse([{ id: Number(page) }], { headers: { 'X-WP-Total': '2', 'X-WP-TotalPages': '2' } });
    });
    const client = createWordPressClient({ baseUrl: 'https://example.test', fetch: fetchMock });
    expect(await client.getAll('/wp/v2/posts')).toEqual([{ id: 1 }, { id: 2 }]);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('throws a WordPressRequestError with status for non-OK responses', async () => {
    const client = createWordPressClient({
      baseUrl: 'https://example.test',
      fetch: vi.fn(async () => jsonResponse({ code: 'rest_no_route' }, { status: 404 })),
    });
    await expect(client.get('/wp/v2/unknown')).rejects.toMatchObject({
      name: 'WordPressRequestError',
      status: 404,
    });
  });

  it('reports timeouts clearly', async () => {
    const client = createWordPressClient({
      baseUrl: 'https://example.test',
      timeoutMs: 5,
      fetch: vi.fn(
        (_input: URL | RequestInfo, init?: RequestInit) =>
          new Promise<Response>((_resolve, reject) => {
            init?.signal?.addEventListener('abort', () => reject(init.signal?.reason));
          }),
      ),
    });
    const error = await client.get('/wp/v2/pages').catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(WordPressRequestError);
    expect((error as Error).message).toContain('timed out');
  });
});
