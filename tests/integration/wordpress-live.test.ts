import { describe, expect, it } from 'vitest';
import { WordPressContentProvider } from '@/content/providers/wordpress.provider';
import { createWordPressClient } from '@/lib/wordpress/client';

/**
 * Reads the real WordPress installation (public, read-only requests).
 * Runs only when WORDPRESS_URL is set, e.g.:
 *
 *   WORDPRESS_URL=https://cms.example.com npx vitest run tests/integration
 */
const baseUrl = process.env.WORDPRESS_URL;

function liveProvider() {
  return new WordPressContentProvider(createWordPressClient({ baseUrl: baseUrl!, timeoutMs: 15_000 }), (message) => {
    throw new Error(`Unexpected validation warning: ${message}`);
  });
}

describe.skipIf(!baseUrl)('WordPress live API', () => {
  it('returns valid projects', async () => {
    const projects = await liveProvider().getProjects();
    expect(projects.length).toBeGreaterThan(0);
    for (const project of projects) {
      expect(project.category.label).not.toMatch(/&amp;/);
      for (const link of project.links) expect(link.href).not.toMatch(/&amp;/);
    }
  });

  it('returns valid services', async () => {
    expect((await liveProvider().getServices()).length).toBeGreaterThan(0);
  });

  it('returns valid offers', async () => {
    const offers = await liveProvider().getOffers();
    expect(offers.length).toBeGreaterThan(0);
    for (const offer of offers) expect(['dark', 'light']).toContain(offer.tone);
  });
});

describe.skipIf(!baseUrl)('WordPress live API: headless-integration plugin', () => {
  it('returns valid site settings (fails with 404 until the plugin is active)', async () => {
    const settings = await liveProvider().getSiteSettings();
    expect(settings.companyName).not.toBe('');
  });
});
