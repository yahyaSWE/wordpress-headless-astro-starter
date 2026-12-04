import { describe, expect, it, vi } from 'vitest';
import { ContentSourceError } from '@/content/errors';
import { createContentProvider } from '@/content/providers/factory';
import { MockContentProvider } from '@/content/providers/mock.provider';
import { WordPressContentProvider } from '@/content/providers/wordpress.provider';

describe('MockContentProvider', () => {
  const provider = new MockContentProvider();

  it('returns a validated homepage with sections', async () => {
    const page = await provider.getHomepage();
    expect(page.slug).toBe('home');
    expect(page.sections.length).toBeGreaterThan(0);
  });

  it('returns null for unknown slugs', async () => {
    expect(await provider.getPage('finns-inte')).toBeNull();
    expect(await provider.getPost('finns-inte')).toBeNull();
  });

  it('keeps every mock section (mock data must be valid)', async () => {
    const warn = vi.fn();
    await new MockContentProvider(undefined, warn).getPages();
    expect(warn).not.toHaveBeenCalled();
  });

  it('sorts posts newest first', async () => {
    const posts = await new MockContentProvider({
      homepageSlug: 'home',
      pages: [],
      navigation: { primary: [], footer: [] },
      settings: {},
      services: [],
      projects: [],
      posts: [
        { id: 'a', slug: 'aldre', title: 'Äldre', html: '', publishedAt: '2025-01-01T00:00:00Z', seo: {} },
        { id: 'b', slug: 'nyare', title: 'Nyare', html: '', publishedAt: '2026-01-01T00:00:00Z', seo: {} },
      ],
    }).getPosts();
    expect(posts.map((post) => post.slug)).toEqual(['nyare', 'aldre']);
  });

  it('fails clearly when the homepage is missing', async () => {
    const provider = new MockContentProvider({
      homepageSlug: 'home',
      pages: [],
      posts: [],
      navigation: { primary: [], footer: [] },
      settings: {},
      services: [],
      projects: [],
    });
    await expect(provider.getHomepage()).rejects.toThrow(ContentSourceError);
  });
});

describe('MockContentProvider projects and services', () => {
  const provider = new MockContentProvider();

  it('returns validated projects sorted by order', async () => {
    const projects = await provider.getProjects();
    expect(projects.length).toBeGreaterThan(0);
    const orders = projects.map((project) => project.order);
    expect(orders).toEqual([...orders].sort((a, b) => a - b));
  });

  it('finds a project by slug and returns null for unknown slugs', async () => {
    expect((await provider.getProject('offertdirekt'))?.title).toBe('Offertdirekt');
    expect(await provider.getProject('finns-inte')).toBeNull();
  });

  it('never links to private source repositories', async () => {
    const hrefs = (await provider.getProjects()).flatMap((project) => project.links.map((link) => link.href));
    expect(hrefs.some((href) => href.includes('github.com'))).toBe(false);
  });

  it('rejects duplicate project slugs', async () => {
    const project = (await provider.getProjects())[0];
    const duplicated = new MockContentProvider({
      homepageSlug: 'home',
      pages: [],
      posts: [],
      navigation: { primary: [], footer: [] },
      settings: {},
      services: [],
      projects: [project, { ...project, id: 'other' }],
    });
    await expect(duplicated.getProjects()).rejects.toThrow(/Duplicate project slugs/);
  });

  it('returns services', async () => {
    expect((await provider.getServices()).map((service) => service.slug)).toContain('headless-commerce');
  });
});

describe('createContentProvider', () => {
  it('creates the mock provider', () => {
    expect(createContentProvider({ source: 'mock' })).toBeInstanceOf(MockContentProvider);
  });

  it('requires WORDPRESS_URL for the wordpress source', () => {
    expect(() => createContentProvider({ source: 'wordpress' })).toThrow(/WORDPRESS_URL/);
  });

  it('never falls back to mock data: the unimplemented WordPress provider throws', async () => {
    const provider = createContentProvider({ source: 'wordpress', wordpressUrl: 'https://cms.example.test' });
    expect(provider).toBeInstanceOf(WordPressContentProvider);
    // Posts are not implemented for WordPress yet; they must fail, not return mock data.
    await expect(provider.getPosts()).rejects.toThrow(ContentSourceError);
  });
});
