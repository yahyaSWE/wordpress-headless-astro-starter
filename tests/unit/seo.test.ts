import { describe, expect, it } from 'vitest';
import { mockSiteSettings } from '@/content/mock/settings';
import { breadcrumbJsonLd, serializeJsonLd } from '@/lib/seo/jsonld';
import { resolveCanonical, resolveSeo } from '@/lib/seo/resolve';
import { pagePath } from '@/lib/utils/url';

const site = new URL('https://www.example.se');

describe('resolveCanonical', () => {
  it('defaults to the current path on the public site', () => {
    expect(resolveCanonical(undefined, '/om-oss/', site)).toBe('https://www.example.se/om-oss/');
  });

  it('accepts relative and same-origin canonicals', () => {
    expect(resolveCanonical('/annan/', '/om-oss/', site)).toBe('https://www.example.se/annan/');
    expect(resolveCanonical('https://www.example.se/x/', '/om-oss/', site)).toBe('https://www.example.se/x/');
  });

  it('ignores canonicals pointing at another origin, such as the CMS', () => {
    expect(resolveCanonical('https://cms.example.se/om-oss/', '/om-oss/', site)).toBe(
      'https://www.example.se/om-oss/',
    );
  });
});

describe('resolveSeo', () => {
  const base = { settings: mockSiteSettings, pathname: '/om-oss/', site };

  it('applies the title template and falls back to site defaults', () => {
    const seo = resolveSeo({ ...base, seo: {}, fallbackTitle: 'Om oss' });
    expect(seo.title).toBe('Om oss | Exempelföretaget AB');
    expect(seo.description).toBe(mockSiteSettings.defaultSeo.description);
    expect(seo.noindex).toBe(false);
  });

  it('uses the company name on the homepage', () => {
    const seo = resolveSeo({ ...base, pathname: '/', seo: {}, fallbackTitle: 'Startsida', isHomepage: true });
    expect(seo.title).toBe('Exempelföretaget AB');
  });

  it('makes social images absolute', () => {
    const seo = resolveSeo({ ...base, seo: { image: { url: '/images/og.jpg', alt: '' } } });
    expect(seo.image?.absoluteUrl).toBe('https://www.example.se/images/og.jpg');
  });
});

describe('JSON-LD', () => {
  it('escapes "<" so content cannot close the script tag', () => {
    expect(serializeJsonLd({ name: '</script><script>alert(1)</script>' })).not.toContain('<');
  });

  it('builds breadcrumb positions and absolute URLs', () => {
    const data = breadcrumbJsonLd(
      [
        { label: 'Start', href: '/' },
        { label: 'Om oss', href: '/om-oss/' },
      ],
      site,
    );
    expect(data.itemListElement).toEqual([
      { '@type': 'ListItem', position: 1, name: 'Start', item: 'https://www.example.se/' },
      { '@type': 'ListItem', position: 2, name: 'Om oss', item: 'https://www.example.se/om-oss/' },
    ]);
  });
});

describe('pagePath', () => {
  it('produces trailing-slash paths', () => {
    expect(pagePath('om-oss')).toBe('/om-oss/');
    expect(pagePath('/tjanster/montering/')).toBe('/tjanster/montering/');
    expect(pagePath('')).toBe('/');
  });
});
