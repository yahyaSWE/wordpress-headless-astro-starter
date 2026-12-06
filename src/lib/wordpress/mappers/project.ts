import { projectAccents, type Link, type MediaAsset, type Project, type ProjectAccent } from '@/types/content';
import type { WpProject } from '../schemas';
import { isExternalHref } from '@/lib/utils/url';
import {
  embeddedImage,
  embeddedTerms,
  galleryIds,
  optionalText,
  renderedText,
  repeaterRows,
  repeaterTexts,
  switcherToBoolean,
} from './shared';

/**
 * Maps a WordPress `projects` post (requested with
 * `_embed=wp:term,wp:featuredmedia`) to the internal Project model. Gallery
 * images are looked up in `mediaById` (loaded by the provider in one request).
 *
 * The result is not trusted yet: the provider validates it with
 * projectSchema. A missing category, for example, fails validation there.
 */
export function mapWordPressProject(raw: WpProject, mediaById: ReadonlyMap<number, MediaAsset> = new Map()): Partial<Project> {
  const category = embeddedTerms(raw._embedded, 'project_category')[0];

  return {
    id: `wp-project-${raw.id}`,
    slug: raw.slug,
    title: renderedText(raw.title.rendered),
    summary: optionalText(raw.meta.project_summary) ?? '',
    category: category ? { slug: category.slug, label: category.name } : undefined,
    tags: embeddedTerms(raw._embedded, 'project_tag').map((term) => term.name),
    industry: optionalText(raw.meta.project_industry),
    excerpt: optionalText(raw.meta.project_excerpt),
    role: optionalText(raw.meta.project_role),
    challenge: optionalText(raw.meta.project_challenge),
    solution: optionalText(raw.meta.project_solution),
    highlights: repeaterTexts(raw.meta.project_highlights, 'text'),
    outcome: optionalText(raw.meta.project_outcome),
    links: mapLinks(raw.meta.project_links),
    image: raw.featured_media > 0 ? embeddedImage(raw._embedded) : undefined,
    // Gallery images in editor order; IDs without a published media item are skipped.
    gallery: galleryIds(raw.meta.project_gallery).flatMap((id) => {
      const media = mediaById.get(id);
      return media ? [media] : [];
    }),
    showImageInList: switcherToBoolean(raw.meta.project_list_image),
    accent: toAccent(raw.meta.project_color),
    featured: switcherToBoolean(raw.meta.project_featured),
    order: raw.menu_order,
    seo: {},
  };
}

function mapLinks(value: WpProject['meta']['project_links']): Link[] {
  return repeaterRows(value).flatMap((row) => {
    const label = typeof row.label === 'string' ? optionalText(row.label) : undefined;
    // URLs are stored HTML-encoded (`&amp;`, verified); optionalText decodes them.
    const href = typeof row.url === 'string' ? optionalText(row.url) : undefined;
    if (!label || !href) return [];
    return [{ label, href, external: isExternalHref(href) }];
  });
}

/** Select field "Färg"; unknown or empty values mean no colored corner. */
function toAccent(value: string): ProjectAccent | undefined {
  const key = value.trim().toLowerCase();
  return (projectAccents as readonly string[]).includes(key) ? (key as ProjectAccent) : undefined;
}
