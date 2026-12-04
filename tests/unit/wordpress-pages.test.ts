import { describe, expect, it, vi } from 'vitest';
import { validatePage } from '@/content/validation';
import { sanitizeCmsHtml, toSitePath } from '@/lib/wordpress/mappers/html';
import { mapWordPressNavigation } from '@/lib/wordpress/mappers/navigation';
import { buildPagePaths, mapWordPressPage, parseButtons, parseLines } from '@/lib/wordpress/mappers/page';
import { wpNavigationSchema, wpPageSchema } from '@/lib/wordpress/schemas';

const cms = 'https://cms.example.test';

function rawPage(overrides: Record<string, unknown> = {}, meta: Record<string, unknown> = {}) {
  return wpPageSchema.parse({
    id: 10,
    slug: 'om-mig',
    status: 'publish',
    parent: 0,
    menu_order: 0,
    title: { rendered: 'Om mig &#8211; Johan' },
    content: { rendered: '', protected: false },
    meta: { page_sections: '', seo_title: '', seo_description: '', seo_noindex: 'false', ...meta },
    ...overrides,
  });
}

function map(raw: ReturnType<typeof rawPage>, warn = vi.fn()) {
  return validatePage(mapWordPressPage(raw, { pathById: buildPagePaths([raw]), cmsOrigin: cms, warn }), warn);
}

describe('parseLines / parseButtons', () => {
  it('splits lines on | and skips empty lines', () => {
    expect(parseLines(' A | B \n\n C ')).toEqual([['A', 'B'], ['C']]);
  });

  it('parses buttons and rewrites CMS links', () => {
    expect(parseButtons(`Se projekt | /projekt/\nKontakt | ${cms}/kontakt/ | secondary\nTrasig rad`, cms)).toEqual([
      { label: 'Se projekt', href: '/projekt/', variant: 'primary' },
      { label: 'Kontakt', href: '/kontakt/', variant: 'secondary' },
    ]);
  });
});

describe('mapWordPressPage', () => {
  it('maps title, SEO fields and sections of every type', () => {
    const page = map(
      rawPage(
        {},
        {
          seo_title: 'Om mig',
          seo_noindex: 'true',
          page_sections: {
            'item-0': { section_type: 'hero', title: 'Hej', description: 'Ingress', buttons: 'Kontakta mig | /kontakt/', variant: 'split' },
            'item-1': { section_type: 'rich-text', body: '<p>Text <script>alert(1)</script><a href="https://cms.example.test/tjanster/">länk</a></p>' },
            'item-2': { section_type: 'features', title: 'Fokus', items: 'Webb | Sajter\nAI | Automation' },
            'item-3': { section_type: 'faq', title: 'Frågor', items: 'Vad? | Svar.' },
            'item-4': { section_type: 'services', title: 'Tjänster', variant: 'detailed' },
            'item-5': { section_type: 'project-grid', selection: 'all', limit: '3', buttons: 'Alla | /projekt/' },
            'item-6': { section_type: 'contact', title: 'Hör av dig' },
            'item-7': { section_type: 'cta', title: 'Redo?', buttons: 'Kontakt | /kontakt/' },
          },
        },
      ),
    );

    expect(page.title).toBe('Om mig – Johan');
    expect(page.seo).toEqual({ title: 'Om mig', noindex: true });
    expect(page.sections.map((s) => s.type)).toEqual(['hero', 'rich-text', 'features', 'faq', 'services', 'project-grid', 'contact', 'cta']);
    expect(page.sections[0]).toMatchObject({ id: 'hero-1', variant: 'split', actions: [{ label: 'Kontakta mig', href: '/kontakt/' }] });
    expect(page.sections[1]).toMatchObject({ html: '<p>Text <a href="/tjanster/">länk</a></p>' });
    expect(page.sections[2]).toMatchObject({ items: [{ title: 'Webb', description: 'Sajter' }, { title: 'AI', description: 'Automation' }] });
    expect(page.sections[5]).toMatchObject({ selection: 'all', limit: 3, action: { label: 'Alla', href: '/projekt/' } });
  });

  it('keeps a section with an unknown variant, without the variant', () => {
    const warn = vi.fn();
    const page = map(rawPage({}, { page_sections: { 'item-0': { section_type: 'cta', title: 'Hej', buttons: 'A | /a/', variant: 'Fancy' } } }), warn);
    expect(page.sections[0]).not.toHaveProperty('variant');
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('unknown variant "fancy"'));
  });

  it('makes section ids unique and URL-safe', () => {
    const page = map(
      rawPage({}, {
        page_sections: {
          'item-0': { section_type: 'contact', title: 'A', section_id: 'Kontakt Oss' },
          'item-1': { section_type: 'contact', title: 'B', section_id: 'kontakt-oss' },
        },
      }),
    );
    expect(page.sections.map((s) => s.id)).toEqual(['kontakt-oss', 'kontakt-oss-2']);
  });

  it('drops invalid sections (validation) but keeps the page', () => {
    const warn = vi.fn();
    const page = map(rawPage({}, { page_sections: { 'item-0': { section_type: 'hero' }, 'item-1': { section_type: 'okänd' } } }), warn);
    expect(page.sections).toEqual([]);
    expect(warn).toHaveBeenCalledTimes(2);
  });

  it('falls back to sanitized editor content when there are no sections', () => {
    const page = map(rawPage({ content: { rendered: '<h1>Policy</h1><p style="color:red" onclick="x()">Text</p>' } }));
    expect(page.sections).toEqual([{ id: 'innehall', type: 'rich-text', variant: 'narrow', html: '<h2>Policy</h2><p>Text</p>' }]);
  });
});

describe('buildPagePaths', () => {
  it('builds nested paths from the parent chain', () => {
    const paths = buildPagePaths([
      { id: 1, slug: 'tjanster', parent: 0 },
      { id: 2, slug: 'montering', parent: 1 },
      { id: 3, slug: 'foraldralos', parent: 99 },
    ]);
    expect(paths.get(2)).toBe('tjanster/montering');
    expect(paths.get(3)).toBe('foraldralos');
  });
});

describe('sanitizeCmsHtml', () => {
  it('removes unsafe markup and keeps external links safe', () => {
    expect(sanitizeCmsHtml('<img src=x onerror=alert(1)><a href="javascript:alert(1)">x</a><a href="https://a.example/" target="_blank">y</a>', cms)).toBe(
      '<a>x</a><a href="https://a.example/" target="_blank" rel="noopener noreferrer">y</a>',
    );
  });

  it('rewrites CMS URLs to site paths', () => {
    expect(toSitePath(`${cms}/om-mig/?a=1#b`, cms)).toBe('/om-mig/?a=1#b');
    expect(toSitePath('https://other.example/x', cms)).toBe('https://other.example/x');
  });
});

describe('mapWordPressNavigation', () => {
  const raw = wpNavigationSchema.parse({
    schema_version: 1,
    primary: [
      { id: 1, label: 'Start', type: 'post_type', object: 'page', object_id: 5, object_slug: 'startsida', url: `${cms}/`, new_tab: false, children: [] },
      {
        id: 2, label: 'Tjänster &amp; mer', type: 'post_type', object: 'page', object_id: 6, object_slug: 'tjanster', url: `${cms}/tjanster/`, new_tab: false,
        children: [{ id: 3, label: 'Garageexperten', type: 'post_type', object: 'projects', object_id: 8, object_slug: 'garageexperten', url: `${cms}/projects/garageexperten/`, new_tab: false, children: [] }],
      },
      { id: 4, label: 'Kontakt', type: 'custom', object: 'custom', object_id: 4, object_slug: '', url: `${cms}/kontakt/`, new_tab: false, children: [] },
      { id: 5, label: 'LinkedIn', type: 'custom', object: 'custom', object_id: 5, object_slug: '', url: 'https://www.linkedin.com/', new_tab: true, children: [] },
      { id: 6, label: 'Kategori', type: 'taxonomy', object: 'project_category', object_id: 2, object_slug: '', url: `${cms}/x/`, new_tab: false, children: [] },
    ],
    footer: [],
  });

  it('builds frontend routes instead of WordPress permalinks', () => {
    const warn = vi.fn();
    const nav = mapWordPressNavigation(raw, { pathById: new Map([[5, 'startsida'], [6, 'tjanster']]), frontPageId: 5, cmsOrigin: cms, warn });
    expect(nav.primary).toEqual([
      { label: 'Start', href: '/' },
      { label: 'Tjänster & mer', href: '/tjanster/', children: [{ label: 'Garageexperten', href: '/projekt/garageexperten/' }] },
      { label: 'Kontakt', href: '/kontakt/' },
      { label: 'LinkedIn', href: 'https://www.linkedin.com/', external: true },
    ]);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('Kategori'));
  });
});

describe('real WordPress pages (tests/fixtures/wordpress/pages.json)', async () => {
  const pagesFixture = (await import('../fixtures/wordpress/pages.json')).default;
  const raws = pagesFixture.map((item: unknown) => wpPageSchema.parse(item));
  const pathById = buildPagePaths(raws);
  const mapAll = (warn = vi.fn()) =>
    raws.map((raw) => validatePage(mapWordPressPage(raw, { pathById, cmsOrigin: cms, warn }), warn));

  it('maps every page without warnings', () => {
    const warn = vi.fn();
    mapAll(warn);
    expect(warn).not.toHaveBeenCalled();
  });

  it('maps the start page sections in editor order', () => {
    const start = mapAll().find((page) => page.slug === 'startsida')!;
    expect(start.sections.map((s) => s.type)).toEqual(['hero', 'services', 'project-grid', 'faq', 'cta']);
    expect(start.sections[0]).toMatchObject({
      eyebrow: 'Headless commerce & headless CMS',
      actions: [
        { label: 'Se projekt', href: '/projekt/', variant: 'primary' },
        { label: 'Tjänster', href: '/tjanster/', variant: 'secondary' },
      ],
    });
    expect(start.sections[2]).toMatchObject({ selection: 'featured', limit: 6 });
    expect(start.sections[3]).toMatchObject({ items: expect.arrayContaining([expect.objectContaining({ question: 'Kan vi behålla WordPress?' })]) });
    expect(start.sections[4]).toMatchObject({ variant: 'emphasis' });
  });

  it('uses editor content for a page without sections', () => {
    const policy = mapAll().find((page) => page.slug === 'integritetspolicy')!;
    expect(policy.sections).toHaveLength(1);
    expect(policy.sections[0]).toMatchObject({ type: 'rich-text' });
  });
});
