import { describe, expect, it } from 'vitest';
import { demoCatalog } from '@/features/configurator/catalog';
import { applyFactor, calculatePrice } from '@/features/configurator/engine/pricing';
import { addFeature, createConfiguration, moveFeature, removeFeature, setTier } from '@/features/configurator/engine/rules';
import { buildMailtoUrl, buildQuoteEmail } from '@/features/configurator/quote';
import { decodeConfiguration, encodeConfiguration, shareUrl } from '@/features/configurator/share';
import type { Catalog } from '@/features/configurator/types';

const catalog: Catalog = {
  pricingVersion: 'test-1',
  isDemo: true,
  tiers: [
    { id: 'bas', label: 'Bas', description: '', priceFactorBp: 10_000, weeksFactorBp: 10_000 },
    { id: 'pro', label: 'Pro', description: '', priceFactorBp: 15_000, weeksFactorBp: 20_000 },
    { id: 'enterprise', label: 'Enterprise', description: '', priceFactorBp: 20_000, weeksFactorBp: 30_000 },
  ],
  designLevels: [
    { id: 'standard', label: 'Standard', description: '', priceFactorBp: 10_000, weeksFactorBp: 10_000 },
    { id: 'custom', label: 'Anpassad', description: '', priceFactorBp: 12_000, weeksFactorBp: 10_000 },
    { id: 'premium', label: 'Premium', description: '', priceFactorBp: 15_000, weeksFactorBp: 10_000 },
  ],
  timelines: [
    { id: 'normal', label: 'Normal', description: '', priceFactorBp: 10_000, weeksFactorBp: 10_000 },
    { id: 'fast', label: 'Snabb', description: '', priceFactorBp: 12_500, weeksFactorBp: 5_000 },
  ],
  projectTypes: [
    {
      id: 'website',
      label: 'Hemsida',
      description: '',
      basePrice: 1_000_000,
      weeks: 2,
      features: [
        { id: 'cms', label: 'CMS', description: '', basePrice: 500_000, weeks: 1, color: 'blue' },
        { id: 'shop', label: 'Webbshop', description: '', basePrice: 2_000_000, weeks: 2, color: 'orange', requires: ['cms'] },
        { id: 'blog', label: 'Blogg', description: '', basePrice: 300_000, weeks: 1, color: 'beige', requires: ['cms'] },
      ],
    },
    { id: 'app', label: 'App', description: '', basePrice: 5_000_000, weeks: 4, features: [] },
    { id: 'system', label: 'System', description: '', basePrice: 8_000_000, weeks: 5, features: [] },
  ],
};

const ids = (config: { features: { id: string }[] }) => config.features.map((feature) => feature.id);

describe('configurator rules', () => {
  it('adds required features first, each in the next free slot', () => {
    const config = addFeature(catalog, createConfiguration('website'), 'shop');
    expect(ids(config)).toEqual(['cms', 'shop']);
    expect(config.features.map((f) => f.slot)).toEqual([0, 1]);
  });

  it('reuses a freed slot for the next module', () => {
    let config = addFeature(catalog, createConfiguration('website'), 'shop');
    config = addFeature(catalog, config, 'blog');
    config = removeFeature(catalog, config, 'shop');
    expect(addFeature(catalog, config, 'shop').features.find((f) => f.id === 'shop')?.slot).toBe(1);
  });

  it('removes features that depend on a removed one', () => {
    let config = addFeature(catalog, createConfiguration('website'), 'shop');
    config = addFeature(catalog, config, 'blog');
    expect(ids(removeFeature(catalog, config, 'cms'))).toEqual([]);
    expect(ids(removeFeature(catalog, config, 'shop'))).toEqual(['cms', 'blog']);
  });

  it('moves a module to a valid slot and swaps with the module already there', () => {
    const config = addFeature(catalog, createConfiguration('website'), 'shop');
    expect(moveFeature(config, 'shop', 10)).toBe(config);
    expect(moveFeature(config, 'shop', -1)).toBe(config);
    expect(moveFeature(config, 'shop', 7).features.map((f) => f.slot)).toEqual([0, 7]);
    expect(moveFeature(config, 'shop', 0).features.map((f) => f.slot)).toEqual([1, 0]);
  });
});

describe('configurator pricing', () => {
  it('rounds basis-point factors half up to whole öre', () => {
    expect(applyFactor(333, 15_000)).toBe(500);
    expect(applyFactor(1, 5_000)).toBe(1);
  });

  it('sums lines, then applies design and timeline in order', () => {
    let config = addFeature(catalog, createConfiguration('website'), 'shop');
    config = setTier(config, 'shop', 'pro');
    config = { ...config, design: 'custom', timeline: 'fast' };
    const price = calculatePrice(catalog, config);

    expect(price.lines.map((line) => line.amount)).toEqual([1_000_000, 500_000, 3_000_000]);
    expect(price.subtotal).toBe(4_500_000);
    expect(price.adjustments).toEqual([
      { id: 'design', label: 'Design: Anpassad', amount: 900_000 },
      { id: 'timeline', label: 'Snabb', amount: 1_350_000 },
    ]);
    expect(price.total).toBe(6_750_000);
    expect(price.range).toEqual({ min: 6_000_000, max: 7_800_000 });
    // (2 + 1 + 2 × 2) weeks × 0.5 = 3.5 → 3–5 weeks.
    expect(price.weeks).toEqual({ min: 3, max: 5 });
    expect(price.pricingVersion).toBe('test-1');
  });

  it('prices every demo project type without errors', () => {
    for (const type of demoCatalog.projectTypes) {
      let config = createConfiguration(type.id);
      for (const feature of type.features) config = addFeature(demoCatalog, config, feature.id);
      const price = calculatePrice(demoCatalog, config);
      expect(price.lines).toHaveLength(type.features.length + 1);
      expect(Number.isInteger(price.total)).toBe(true);
      expect(price.range.min).toBeLessThan(price.range.max);
    }
  });
});

describe('configurator sharing', () => {
  it('round-trips a configuration through the share code', () => {
    let config = addFeature(catalog, createConfiguration('website'), 'shop');
    config = setTier(config, 'shop', 'enterprise');
    config = moveFeature(config, 'shop', 6);
    config = { ...config, design: 'premium' };
    expect(decodeConfiguration(catalog, encodeConfiguration(config))).toEqual(config);
  });

  it('adds missing requirements and drops unknown features from untrusted links', () => {
    const config = decodeConfiguration(catalog, 'website.standard.normal.shop*p4_hack*e3_bad');
    expect(ids(config!)).toEqual(['cms', 'shop']);
    expect(config!.features[1]).toEqual({ id: 'shop', tier: 'pro', slot: 4 });
  });

  it('places modules with taken slots in free slots', () => {
    const config = decodeConfiguration(catalog, 'website.standard.normal.cms*b5_shop*b5_blog*b0');
    expect(config!.features.map((f) => f.slot)).toEqual([5, 1, 0]);
  });

  it('rejects unreadable values', () => {
    expect(decodeConfiguration(catalog, 'nonsense')).toBeUndefined();
    expect(decodeConfiguration(catalog, 'website.gold.normal.')).toBeUndefined();
  });

  it('produces a share code that needs no URL escaping', () => {
    let config = addFeature(catalog, createConfiguration('website'), 'shop');
    config = moveFeature(config, 'shop', 9);
    const code = encodeConfiguration(config);
    expect(code).toMatch(/^website\.standard\.normal\.cms\*b0_shop\*b9$/);
    expect(new URLSearchParams({ k: code }).toString()).toBe(`k=${code}`);
  });

  it('builds a share URL on the given page', () => {
    const config = addFeature(catalog, createConfiguration('website'), 'cms');
    const url = new URL(shareUrl('https://example.test/konfigurator/?x=1#top', config));
    expect(url.pathname).toBe('/konfigurator/');
    expect(url.hash).toBe('');
    expect(url.searchParams.get('k')).toBe(encodeConfiguration(config));
  });
});

describe('configurator quote e-mail', () => {
  it('summarizes the configuration, price and link', () => {
    const configuration = addFeature(catalog, createConfiguration('website'), 'shop');
    const price = calculatePrice(catalog, configuration);
    const { subject, body } = buildQuoteEmail(catalog, {
      name: 'Anna Test',
      email: 'anna@example.test',
      configuration,
      price,
      shareUrl: 'https://example.test/konfigurator/?k=abc',
    });
    expect(subject).toBe('Projektförfrågan: Hemsida – Anna Test');
    expect(body).toContain('- Webbshop (Bas)');
    expect(body).toContain('https://example.test/konfigurator/?k=abc');
    expect(body).toContain('(exempelpriser)');
  });

  it('encodes subject and body for mailto links', () => {
    expect(buildMailtoUrl('info@example.test', 'Hej & välkommen', 'Rad 1\nRad 2')).toBe(
      'mailto:info@example.test?subject=Hej%20%26%20v%C3%A4lkommen&body=Rad%201%0ARad%202',
    );
  });
});
