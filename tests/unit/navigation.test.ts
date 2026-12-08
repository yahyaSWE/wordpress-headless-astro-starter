import { describe, expect, it } from 'vitest';
import { withFeatureLinks } from '@/lib/utils/navigation';

const menu = [
  { label: 'Erbjudande', href: '/erbjudande/' },
  { label: 'Case', href: '/projekt/' },
  { label: 'Om mig', href: '/#om' },
];

describe('withFeatureLinks', () => {
  it('adds the configurator link before the first anchor link', () => {
    expect(withFeatureLinks(menu, true).map((item) => item.label)).toEqual(['Erbjudande', 'Case', 'Konfigurator', 'Om mig']);
  });

  it('adds it last when the menu has no anchor link', () => {
    expect(withFeatureLinks(menu.slice(0, 2), true).at(-1)?.href).toBe('/konfigurator/');
  });

  it('keeps a menu that already links the configurator', () => {
    const withLink = [...menu, { label: 'Bygg ditt projekt', href: '/konfigurator' }];
    expect(withFeatureLinks(withLink, true)).toBe(withLink);
  });

  it('leaves the menu alone when the feature is off', () => {
    expect(withFeatureLinks(menu, false)).toBe(menu);
  });
});
