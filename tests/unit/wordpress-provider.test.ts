import { describe, expect, it, vi } from 'vitest';
import mediaFixture from '../fixtures/wordpress/media.json';
import offersFixture from '../fixtures/wordpress/offers.json';
import projectsFixture from '../fixtures/wordpress/projects.json';
import servicesFixture from '../fixtures/wordpress/services.json';
import { ContentSourceError } from '@/content/errors';
import { WordPressContentProvider } from '@/content/providers/wordpress.provider';
import { createWordPressClient } from '@/lib/wordpress/client';

/** Serves the saved fixtures like the real API, including pagination headers. */
function fixtureServer(overrides: Partial<Record<string, unknown[]>> = {}) {
  const routes: Record<string, unknown[]> = {
    '/wp-json/wp/v2/projects': projectsFixture,
    '/wp-json/wp/v2/services': servicesFixture,
    '/wp-json/wp/v2/offers': offersFixture,
    ...overrides,
  };
  return vi.fn(async (input: URL | RequestInfo) => {
    const url = new URL(String(input));
    const body = routes[url.pathname];
    if (!body) return new Response('{"code":"rest_no_route"}', { status: 404 });
    return new Response(JSON.stringify(body), {
      headers: { 'Content-Type': 'application/json', 'X-WP-Total': String(body.length), 'X-WP-TotalPages': '1' },
    });
  });
}

function provider(fetchMock: ReturnType<typeof fixtureServer>, warn = vi.fn()) {
  const client = createWordPressClient({ baseUrl: 'https://cms.example.test', fetch: fetchMock });
  return new WordPressContentProvider(client, warn);
}

describe('WordPressContentProvider', () => {
  it('loads offers from the real response, sorted by menu order', async () => {
    const warn = vi.fn();
    const offers = await provider(fixtureServer(), warn).getOffers();

    expect(warn).not.toHaveBeenCalled();
    expect(offers.map((offer) => [offer.slug, offer.tone, offer.showServices])).toEqual([
      ['som-cto', 'dark', false],
      ['som-utvecklare', 'light', true],
    ]);
    expect(offers[0]).toMatchObject({
      price: '850–1 200 kr/h',
      actionLabel: 'Prata om CTO-rollen',
      points: expect.arrayContaining(['Teknisk strategi och plattformsval']),
    });
    expect(offers[0]!.responsibilities[0]).toEqual({
      title: 'Teknisk strategi',
      description: 'Vart ni ska, vad som byggs först och vad som kan vänta.',
    });
  });

  it('loads projects sorted by order with embedded terms requested', async () => {
    const fetchMock = fixtureServer();
    const projects = await provider(fetchMock).getProjects();

    expect(projects.map((project) => project.slug)).toEqual(['joart-commerce', 'garageexperten', 'offertdirekt']);
    const requested = new URL(String(fetchMock.mock.calls[0]![0]));
    expect(requested.searchParams.get('_embed')).toBe('wp:term,wp:featuredmedia');
    expect(requested.searchParams.get('orderby')).toBe('menu_order');
  });

  it('fetches the collection once and serves getProject from it', async () => {
    const fetchMock = fixtureServer();
    const wp = provider(fetchMock);
    expect((await wp.getProject('offertdirekt'))?.title).toBe('Offertdirekt');
    expect(await wp.getProject('finns-inte')).toBeNull();
    await wp.getProjects();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('does not request media when no project has a gallery', async () => {
    const fetchMock = fixtureServer();
    await provider(fetchMock).getProjects();
    const paths = fetchMock.mock.calls.map(([input]) => new URL(String(input)).pathname);
    expect(paths).not.toContain('/wp-json/wp/v2/media');
  });

  it('resolves gallery IDs through the media endpoint', async () => {
    const withGallery = projectsFixture.map((item) =>
      item.slug === 'garageexperten' ? { ...item, meta: { ...item.meta, project_gallery: ['50', '77'] } } : item,
    );
    const fetchMock = fixtureServer({ '/wp-json/wp/v2/projects': withGallery, '/wp-json/wp/v2/media': mediaFixture });
    const warn = vi.fn();
    const project = (await provider(fetchMock, warn).getProjects()).find((item) => item.slug === 'garageexperten');

    expect(project?.gallery).toEqual([
      { url: 'https://cms.example.test/wp-content/uploads/2026/12/founder-johan-VPiyoI8O.jpg', alt: '', width: 800, height: 800 },
    ]);
    const mediaUrl = fetchMock.mock.calls.map(([input]) => new URL(String(input))).find((url) => url.pathname.endsWith('/media'));
    expect(mediaUrl?.searchParams.get('include')).toBe('50,77');
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('gallery image 77 was not found'));
  });

  it('loads services', async () => {
    const services = await provider(fixtureServer()).getServices();
    expect(services.map((service) => service.slug)).toEqual(['headless-commerce']);
  });

  it('skips invalid entries with a warning instead of failing the build', async () => {
    const [first, ...rest] = projectsFixture;
    const broken = { ...first, _embedded: { 'wp:term': [] } }; // no category
    const malformed = { id: 99, slug: 'trasig' }; // unexpected shape
    const warn = vi.fn();

    const projects = await provider(fixtureServer({ '/wp-json/wp/v2/projects': [broken, malformed, ...rest] }), warn).getProjects();

    expect(projects).toHaveLength(2);
    expect(warn).toHaveBeenCalledTimes(2);
    expect(warn.mock.calls.map((call) => call[0]).join('\n')).toMatch(/category[\s\S]*unexpected response shape|unexpected response shape[\s\S]*category/);
  });

  it('fails clearly for parts that are not implemented yet', async () => {
    await expect(provider(fixtureServer()).getPosts()).rejects.toThrow(ContentSourceError);
  });

  it('surfaces HTTP errors instead of returning empty data', async () => {
    const wp = provider(fixtureServer({ '/wp-json/wp/v2/projects': undefined }));
    await expect(wp.getProjects()).rejects.toMatchObject({ name: 'WordPressRequestError', status: 404 });
  });
});
