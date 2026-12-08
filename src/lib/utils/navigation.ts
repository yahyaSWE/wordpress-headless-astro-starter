import type { NavigationItem } from '@/types/content';

/** Menu links owned by code features rather than by the CMS menu. */
const CONFIGURATOR_LINK: NavigationItem = { label: 'Konfigurator', href: '/konfigurator/' };

/**
 * Adds the configurator link to the primary menu when the feature is on, so
 * the link does not depend on the WordPress menu. It goes before the first
 * anchor link ("Om mig" → /#om), or last. A menu that already has it is kept.
 */
export function withFeatureLinks(items: NavigationItem[], configuratorEnabled: boolean): NavigationItem[] {
  if (!configuratorEnabled) return items;
  const normalize = (href: string) => href.replace(/\/+$/, '');
  if (items.some((item) => normalize(item.href) === normalize(CONFIGURATOR_LINK.href))) return items;
  const anchorIndex = items.findIndex((item) => item.href.includes('#'));
  const index = anchorIndex === -1 ? items.length : anchorIndex;
  return [...items.slice(0, index), CONFIGURATOR_LINK, ...items.slice(index)];
}
