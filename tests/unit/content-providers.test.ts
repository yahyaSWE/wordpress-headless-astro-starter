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
    });
    await expect(provider.getHomepage()).rejects.toThrow(ContentSourceError);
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
    await expect(provider.getHomepage()).rejects.toThrow(ContentSourceError);
  });
});
