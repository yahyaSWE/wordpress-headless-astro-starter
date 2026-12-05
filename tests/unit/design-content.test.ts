import { describe, expect, it, vi } from 'vitest';
import { MockContentProvider } from '@/content/providers/mock.provider';
import { getSectionData, selectOffers } from '@/content/section-data';
import { validateOffer, validatePage } from '@/content/validation';
import { mapWordPressOffer } from '@/lib/wordpress/mappers/offer';
import { buildPagePaths, mapWordPressPage, parseButtons } from '@/lib/wordpress/mappers/page';
import { wpOfferSchema, wpPageSchema } from '@/lib/wordpress/schemas';
import type { Offer } from '@/types/content';
import type { OffersSection } from '@/types/sections';

/**
 * Content added for the 2026-12 design handoff: offers, hero jump links with
 * notes, feature meta columns and the hero image from the page's featured image.
 */

const cms = 'https://cms.example.test';

describe('parseButtons notes', () => {
  it('treats a third part that is not a style as a note', () => {
    expect(parseButtons('Som CTO | #cto | 850–1 200 kr/h\nKontakt | #kontakt | secondary', cms)).toEqual([
      { label: 'Som CTO', href: '#cto', variant: 'primary', note: '850–1 200 kr/h' },
      { label: 'Kontakt', href: '#kontakt', variant: 'secondary' },
    ]);
  });

  it('keeps mailto links internal (no new tab)', () => {
    expect(parseButtons('Boka ett samtal | mailto:hej@example.test', cms)).toEqual([
      { label: 'Boka ett samtal', href: 'mailto:hej@example.test', variant: 'primary' },
    ]);
  });
});

describe('mapWordPressPage (design sections)', () => {
  const raw = wpPageSchema.parse({
    id: 14,
    slug: 'startsida',
    status: 'publish',
    parent: 0,
    menu_order: 0,
    title: { rendered: 'Startsida' },
    content: { rendered: '' },
    featured_media: 50,
    _embedded: {
      'wp:featuredmedia': [
        { source_url: `${cms}/wp-content/uploads/johan.jpg`, alt_text: 'Johan', media_details: { width: 800, height: 800 } },
      ],
    },
    meta: {
      page_sections: {
        'item-0': { section_type: 'hero', variant: 'split', title: 'CTO när du behöver riktning.' },
        'item-1': { section_type: 'offers', variant: 'panels', title: 'Två sätt', items: 'cto\r\nutvecklare', buttons: 'Se hela erbjudandet | /erbjudande/ | secondary' },
        'item-2': { section_type: 'features', variant: 'columns', items: 'CTO på deltid | Text | 850 kr/h\r\nRådgivning | Text' },
        'item-3': { section_type: 'features', variant: 'steps', items: 'Första samtalet | Vi går igenom läget.' },
      },
    },
  });
  const warn = vi.fn();
  const page = validatePage(mapWordPressPage(raw, { pathById: buildPagePaths([raw]), cmsOrigin: cms, warn }), warn);

  it('uses the featured image as the hero image', () => {
    expect(page.sections[0]).toMatchObject({
      type: 'hero',
      variant: 'split',
      image: { url: `${cms}/wp-content/uploads/johan.jpg`, alt: 'Johan', width: 800, height: 800 },
    });
  });

  it('maps an offers section with slugs and action', () => {
    expect(page.sections[1]).toEqual({
      id: 'offers-2',
      type: 'offers',
      variant: 'panels',
      title: 'Två sätt',
      offerSlugs: ['cto', 'utvecklare'],
      action: { label: 'Se hela erbjudandet', href: '/erbjudande/', variant: 'secondary' },
    });
  });

  it('maps an optional third feature column and new variants', () => {
    expect(page.sections[2]).toMatchObject({
      variant: 'columns',
      items: [
        { title: 'CTO på deltid', description: 'Text', meta: '850 kr/h' },
        { title: 'Rådgivning', description: 'Text' },
      ],
    });
    expect(page.sections[3]).toMatchObject({ variant: 'steps' });
    expect(warn).not.toHaveBeenCalled();
  });
});

describe('mapWordPressOffer', () => {
  const raw = wpOfferSchema.parse({
    id: 60,
    slug: 'cto',
    status: 'publish',
    menu_order: 10,
    title: { rendered: 'Som CTO' },
    meta: {
      offer_summary: 'Teknisk ledning på deltid.',
      offer_lead: '',
      offer_points: 'Teknisk strategi\r\n\r\nArkitektur &amp; integrationer',
      offer_price: '850–1 200 kr/h',
      offer_price_note: '',
      offer_responsibilities: 'Teknisk strategi | Vart ni ska.\r\nLeverantörer | Kravställning | uppföljning',
      offer_fits: 'Ni saknar en CTO.',
      offer_note: '',
      offer_action_label: 'Prata om CTO-rollen',
      offer_tone: 'dark',
      offer_show_services: 'false',
    },
  });

  it('maps lines, rows, tone and switcher', () => {
    expect(validateOffer(mapWordPressOffer(raw))).toEqual({
      id: 'wp-offer-60',
      slug: 'cto',
      title: 'Som CTO',
      summary: 'Teknisk ledning på deltid.',
      points: ['Teknisk strategi', 'Arkitektur & integrationer'],
      price: '850–1 200 kr/h',
      responsibilities: [
        { title: 'Teknisk strategi', description: 'Vart ni ska.' },
        { title: 'Leverantörer', description: 'Kravställning | uppföljning' },
      ],
      fits: ['Ni saknar en CTO.'],
      actionLabel: 'Prata om CTO-rollen',
      tone: 'dark',
      showServices: false,
      order: 10,
    });
  });

  it('defaults to the light tone', () => {
    const light = wpOfferSchema.parse({ ...raw, meta: { ...raw.meta, offer_tone: '' } });
    expect(mapWordPressOffer(light).tone).toBe('light');
  });
});

describe('offers in section data', () => {
  const offer = (slug: string): Offer => ({
    id: slug,
    slug,
    title: slug,
    summary: 's',
    points: [],
    responsibilities: [],
    fits: [],
    tone: 'light',
    showServices: false,
    order: 0,
  });

  it('selects listed offers in order and skips unknown slugs', () => {
    const section: OffersSection = { id: 'o', type: 'offers', offerSlugs: ['b', 'x', 'a'] };
    expect(selectOffers(section, [offer('a'), offer('b')]).map((o) => o.slug)).toEqual(['b', 'a']);
    expect(selectOffers({ id: 'o', type: 'offers' }, [offer('a')])).toHaveLength(1);
  });

  it('loads services when an offer shows them', async () => {
    const provider = new MockContentProvider();
    const data = await getSectionData(provider, [{ id: 'o', type: 'offers', variant: 'detailed' }]);
    expect(data.offers.map((o) => o.slug)).toEqual(['cto', 'utvecklare']);
    expect(data.services.length).toBeGreaterThan(0);
  });
});
