import { describe, expect, it, vi } from 'vitest';
import contract from '../fixtures/wordpress/site-settings.contract.json';
import live from '../fixtures/wordpress/site-settings.json';
import { ContentValidationError } from '@/content/errors';
import { WordPressContentProvider } from '@/content/providers/wordpress.provider';
import { validateSiteSettings } from '@/content/validation';
import { createWordPressClient } from '@/lib/wordpress/client';
import { mapWordPressSiteSettings } from '@/lib/wordpress/mappers/site-settings';
import { wpSiteSettingsSchema } from '@/lib/wordpress/schemas';

/**
 * site-settings.json is a real response from the installed plugin (host
 * replaced). site-settings.contract.json is hand-written from the plugin source
 * to cover fields the live options page doesn't fill yet (image, CTA, …).
 */
const map = (input: unknown) => validateSiteSettings(mapWordPressSiteSettings(wpSiteSettingsSchema.parse(input)));

function providerReturning(body: unknown, status = 200) {
  const fetchMock = vi.fn(async () => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } }));
  return { fetchMock, wp: new WordPressContentProvider(createWordPressClient({ baseUrl: 'https://cms.example.test', fetch: fetchMock }), vi.fn()) };
}

describe('mapWordPressSiteSettings', () => {
  it('maps the real plugin response (partly filled options page)', () => {
    const settings = map(live);
    expect(settings.companyName).toBe('Johan Blomdahl');
    expect(settings.defaultSeo.titleTemplate).toBe('%s | Johan Blomdahl');
    expect(settings.socialLinks).toEqual([{ platform: 'linkedin', url: live.social_links[0]!.url }]);
    expect(settings.globalCta).toBeUndefined();
  });

  it('maps the plugin contract to valid SiteSettings', () => {
    const settings = map(contract);
    expect(settings).toMatchObject({
      companyName: 'Exempel AB',
      tagline: 'Konsult inom headless commerce',
      structuredDataType: 'Person',
      contact: { email: 'info@example.com', phone: '+46 00 000 00 00' },
      defaultSeo: { titleTemplate: '%s | Exempel AB', description: 'Beskrivning med & tecken.' },
      globalCta: { label: 'Kontakta mig', href: '/kontakt/', variant: 'primary' },
      addresses: [],
      openingHours: [],
      legalLinks: [],
    });
    expect(settings.defaultSeo.image).toEqual({ url: 'https://cms.example.test/wp-content/uploads/og.jpg', alt: 'Bild', width: 1200, height: 630 });
  });

  it('maps unknown social platforms to "other" with the name as label', () => {
    expect(map(contract).socialLinks).toEqual([
      { platform: 'linkedin', url: 'https://www.linkedin.com/in/example/' },
      { platform: 'other', url: 'https://mastodon.example/@example', label: 'mastodon' },
    ]);
  });

  it('recognizes GitHub, also when typed with capitals', () => {
    const settings = map({ ...live, social_links: [{ platform: 'GitHub', url: 'https://github.com/example' }] });
    expect(settings.socialLinks).toEqual([{ platform: 'github', url: 'https://github.com/example' }]);
  });

  it('handles an unfilled options page: empty strings, null image and CTA', () => {
    const settings = map({
      ...contract,
      tagline: '',
      contact_email: '',
      contact_phone: '',
      seo_title_template: '',
      seo_default_description: '',
      seo_default_image: null,
      global_cta: null,
      social_links: [],
    });
    expect(settings.defaultSeo.titleTemplate).toBe('%s | Exempel AB');
    expect(settings.contact).toEqual({ email: undefined, phone: undefined });
    expect(settings.globalCta).toBeUndefined();
    expect(settings.defaultSeo.image).toBeUndefined();
  });

  it('rejects a missing company name and a template without %s', () => {
    expect(() => map({ ...contract, company_name: '' })).toThrow(ContentValidationError);
    expect(() => map({ ...contract, seo_title_template: 'Utan platshållare' })).toThrow(ContentValidationError);
  });
});

describe('WordPressContentProvider.getSiteSettings', () => {
  it('reads the plugin endpoint once per build', async () => {
    const { fetchMock, wp } = providerReturning(contract);
    expect((await wp.getSiteSettings()).companyName).toBe('Exempel AB');
    await wp.getSiteSettings();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(String((fetchMock.mock.calls[0] as unknown as [URL])[0])).toBe('https://cms.example.test/wp-json/headless/v1/site-settings');
  });

  it('fails the build when the plugin is missing (404)', async () => {
    const { wp } = providerReturning({ code: 'rest_no_route' }, 404);
    await expect(wp.getSiteSettings()).rejects.toMatchObject({ name: 'WordPressRequestError', status: 404 });
  });

  it('fails with a clear message on an unexpected shape or schema version', async () => {
    const { wp } = providerReturning({ ...contract, schema_version: 4 });
    await expect(wp.getSiteSettings()).rejects.toThrow(/headless-integration plugin/);
  });
});
