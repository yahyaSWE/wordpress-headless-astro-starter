import type { Navigation, NavigationItem } from '@/types/content';
import { isExternalHref, pagePath, projectPath } from '@/lib/utils/url';
import type { WpMenuItem, WpNavigation } from '../schemas';
import { toSitePath } from './html';
import { decodeEntities } from './shared';

export interface NavigationMapContext {
  /** Full page path per WordPress page id (see buildPagePaths). */
  pathById: Map<number, string>;
  frontPageId?: number;
  cmsOrigin: string;
  warn: (message: string) => void;
}

/**
 * Maps the plugin's menu trees to Navigation. Links to WordPress content are
 * rebuilt as frontend routes; WordPress permalinks are never used, since they
 * point at the CMS domain and use the CMS URL structure.
 */
export function mapWordPressNavigation(raw: WpNavigation, context: NavigationMapContext): Navigation {
  return {
    primary: mapItems(raw.primary, context),
    footer: mapItems(raw.footer, context),
  };
}

function mapItems(items: WpMenuItem[], context: NavigationMapContext): NavigationItem[] {
  return items.flatMap((item) => {
    const href = resolveHref(item, context);
    const label = decodeEntities(item.label).trim();
    if (!href || !label) {
      context.warn(`skipped menu item "${label || item.id}" (${item.type}/${item.object}): no frontend route`);
      return [];
    }
    const children = mapItems(item.children, context);
    return [
      {
        label,
        href,
        ...((item.new_tab || isExternalHref(href)) && { external: true }),
        ...(children.length > 0 && { children }),
      },
    ];
  });
}

function resolveHref(item: WpMenuItem, context: NavigationMapContext): string | undefined {
  if (item.type === 'post_type') {
    switch (item.object) {
      case 'page': {
        if (item.object_id === context.frontPageId) return '/';
        const path = context.pathById.get(item.object_id);
        return path ? pagePath(path) : undefined;
      }
      case 'projects':
        return item.object_slug ? projectPath(item.object_slug) : undefined;
      default:
        return undefined;
    }
  }
  if (item.type === 'custom') {
    const href = toSitePath(decodeEntities(item.url).trim(), context.cmsOrigin);
    return href === '' ? undefined : href;
  }
  // Taxonomy archives etc. have no frontend route yet.
  return undefined;
}
