import { sectionSchemas } from '@/content/schemas/sections';
import type { Button, MediaAsset, Page } from '@/types/content';
import type { PageSection } from '@/types/sections';
import type { WpPage } from '../schemas';
import { sanitizeCmsHtml, toSitePath } from './html';
import { decodeEntities, embeddedImage, optionalText, renderedText, repeaterRows, switcherToBoolean } from './shared';

/**
 * Maps a WordPress page with the JetEngine meta box "Sidinnehåll och SEO" to
 * the Page model. Sections come from the `page_sections` repeater; each row
 * has `section_type` plus generic fields that apply depending on the type:
 *
 *   eyebrow, title, description, body (WYSIWYG), items, buttons,
 *   selection, limit, variant, section_id
 *
 * `items` and `buttons` are textareas with one entry per line:
 *   items:   "Rubrik | Text" (features also "Rubrik | Text | Extra", e.g. a price;
 *            offers: one offer slug per line, optional)
 *   buttons: "Knapptext | /länk | primary|secondary" — any other third part
 *            is a note shown beside the link (hero variant "index")
 *
 * A hero uses the page's featured image (variant "split").
 *
 * A page without sections but with editor content becomes one rich-text
 * section, so simple pages (e.g. a privacy policy) need no sections.
 */

export interface PageMapContext {
  /** Full path ("tjanster/montering") per WordPress page id, built from the parent chain. */
  pathById: Map<number, string>;
  /** WordPress origin, for rewriting CMS links to site paths. */
  cmsOrigin: string;
  warn: (message: string) => void;
}

type Row = Record<string, unknown>;

export function mapWordPressPage(raw: WpPage, context: PageMapContext): Partial<Page> {
  const slug = context.pathById.get(raw.id) ?? raw.slug;
  const rows = repeaterRows(raw.meta.page_sections ?? '');
  const usedIds = new Set<string>();
  const featuredImage = raw.featured_media > 0 ? embeddedImage(raw._embedded) : undefined;

  let sections: unknown[] = rows.map((row, index) => mapSectionRow(row, index, usedIds, slug, { ...context, featuredImage }));

  const content = raw.content.protected ? '' : sanitizeCmsHtml(raw.content.rendered, context.cmsOrigin);
  if (sections.length === 0 && content !== '') {
    sections = [{ id: 'innehall', type: 'rich-text', variant: 'narrow', html: content }];
  }

  return {
    id: `wp-page-${raw.id}`,
    slug,
    title: renderedText(raw.title.rendered),
    seo: {
      title: optionalText(raw.meta.seo_title),
      description: optionalText(raw.meta.seo_description),
      noindex: switcherToBoolean(raw.meta.seo_noindex ?? '') || undefined,
    },
    sections: sections as PageSection[],
  };
}

type RowContext = PageMapContext & { featuredImage?: MediaAsset };

function mapSectionRow(row: Row, index: number, usedIds: Set<string>, pageSlug: string, context: RowContext): unknown {
  const type = text(row.section_type) ?? '';
  const id = uniqueId(text(row.section_id) ?? `${type || 'sektion'}-${index + 1}`, usedIds);
  const title = text(row.title);
  const description = text(row.description);
  const buttons = parseButtons(text(row.buttons) ?? '', context.cmsOrigin);
  const variant = text(row.variant)?.toLowerCase();

  const fields: Record<string, unknown> = (() => {
    switch (type) {
      case 'hero':
        return {
          eyebrow: text(row.eyebrow),
          title,
          description,
          actions: buttons.length ? buttons : undefined,
          image: context.featuredImage,
        };
      case 'rich-text':
        return { title, html: sanitizeCmsHtml(typeof row.body === 'string' ? row.body : '', context.cmsOrigin) };
      case 'features':
        return {
          title,
          intro: description,
          items: parseLines(text(row.items) ?? '').map(([t, d, meta]) => withoutUndefined({ title: t, description: d ?? '', meta: meta || undefined })),
        };
      case 'faq':
        return { title, items: parseLines(text(row.items) ?? '').map(([q, a]) => ({ question: q, answer: a })) };
      case 'cta':
        return { title, description, actions: buttons };
      case 'services':
        return { title, intro: description, action: buttons[0] };
      case 'offers': {
        const slugs = parseLines(text(row.items) ?? '').map(([slug]) => slug?.toLowerCase() ?? '');
        return { title, intro: description, offerSlugs: slugs.length ? slugs : undefined, action: buttons[0] };
      }
      case 'project-grid':
        return {
          title,
          intro: description,
          selection: text(row.selection)?.toLowerCase() === 'all' ? 'all' : 'featured',
          limit: positiveInt(row.limit),
          action: buttons[0],
        };
      case 'contact':
        return { title, description };
      default:
        return {};
    }
  })();

  const section = withoutUndefined({ id, type, ...fields });
  if (!variant || !(type in sectionSchemas)) return section;

  // An unknown variant should not drop the whole section: keep the section
  // with its default variant and report the typo.
  const schema = sectionSchemas[type as PageSection['type']];
  const withVariant = { ...section, variant };
  if (schema.safeParse(withVariant).success || !schema.safeParse(section).success) return withVariant;
  context.warn(`page "${pageSlug}" section ${index}: unknown variant "${variant}" for "${type}", using the default`);
  return section;
}

/** Splits "A | B | C" lines into trimmed parts, skipping empty lines. */
export function parseLines(value: string): string[][] {
  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line !== '')
    .map((line) => line.split('|').map((part) => part.trim()));
}

/** "Text | /länk | secondary" per line → Button[]; lines without text or link are skipped. */
export function parseButtons(value: string, cmsOrigin: string): Button[] {
  return parseLines(value).flatMap(([label, href, style]) => {
    if (!label || !href) return [];
    const path = toSitePath(href, cmsOrigin);
    const styleKey = style?.toLowerCase() ?? '';
    const isStyle = styleKey === 'primary' || styleKey === 'secondary' || styleKey === '';
    return [
      {
        label,
        href: path,
        variant: styleKey === 'secondary' ? 'secondary' : 'primary',
        ...(!isStyle && style && { note: style }),
        ...(/^https?:\/\//i.test(path) && { external: true }),
      },
    ];
  });
}

function text(value: unknown): string | undefined {
  return typeof value === 'string' ? optionalText(decodeEntities(value)) : undefined;
}

function positiveInt(value: unknown): number | undefined {
  const number = typeof value === 'number' ? value : Number.parseInt(String(value ?? ''), 10);
  return Number.isInteger(number) && number > 0 ? number : undefined;
}

function uniqueId(candidate: string, used: Set<string>): string {
  const base =
    candidate
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .replace(/^(\d)/, 's-$1') || 'sektion';
  let id = base;
  for (let n = 2; used.has(id); n += 1) id = `${base}-${n}`;
  used.add(id);
  return id;
}

function withoutUndefined<T extends Record<string, unknown>>(record: T): T {
  return Object.fromEntries(Object.entries(record).filter(([, value]) => value !== undefined)) as T;
}

/**
 * Full slug paths for pages from their parent chain, e.g. a page "montering"
 * under "tjanster" becomes "tjanster/montering". Parents that are not
 * published (missing from the list) end the chain.
 */
export function buildPagePaths(pages: Pick<WpPage, 'id' | 'slug' | 'parent'>[]): Map<number, string> {
  const byId = new Map(pages.map((page) => [page.id, page]));
  const paths = new Map<number, string>();
  for (const page of pages) {
    const segments: string[] = [];
    const seen = new Set<number>();
    let current: (typeof pages)[number] | undefined = page;
    while (current && !seen.has(current.id)) {
      seen.add(current.id);
      segments.unshift(current.slug);
      current = current.parent ? byId.get(current.parent) : undefined;
    }
    paths.set(page.id, segments.join('/'));
  }
  return paths;
}
