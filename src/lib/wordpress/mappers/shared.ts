import type { MediaAsset } from '@/types/content';
import { wpEmbeddedMediaSchema, type WpRepeater, type WpTerm } from '../schemas';

/**
 * Normalization helpers for verified WordPress/JetEngine value formats.
 * See docs/jetengine-integration.md ("Configured content model").
 */

const namedEntities: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  ndash: '–',
  mdash: '—',
  hellip: '…',
  lsquo: '‘',
  rsquo: '’',
  ldquo: '“',
  rdquo: '”',
};

/**
 * Decodes HTML entities in plain-text values. WordPress encodes `&` as `&amp;`
 * in titles, term names and JetEngine text stored in repeaters (verified), and
 * wptexturize produces numeric entities such as `&#8211;`.
 */
export function decodeEntities(value: string): string {
  return value.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, entity: string) => {
    if (entity[0] === '#') {
      const code = entity[1]?.toLowerCase() === 'x' ? Number.parseInt(entity.slice(2), 16) : Number.parseInt(entity.slice(1), 10);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : match;
    }
    return namedEntities[entity.toLowerCase()] ?? match;
  });
}

/** Plain text from a rendered title: strips tags, decodes entities, trims. */
export function renderedText(rendered: string): string {
  return decodeEntities(rendered.replace(/<[^>]*>/g, '')).trim();
}

/** Trimmed, decoded text; empty strings become undefined. */
export function optionalText(value: string | undefined): string | undefined {
  const text = value === undefined ? '' : decodeEntities(value).trim();
  return text === '' ? undefined : text;
}

/** JetEngine switcher values are the strings "true"/"false" (verified). */
export function switcherToBoolean(value: string): boolean {
  return value === 'true';
}

/**
 * JetEngine repeater rows in editor order. Filled repeaters are objects keyed
 * `item-0`, `item-1`, … and empty ones are "" (verified). Rows are sorted by
 * their numeric suffix rather than relying on object key order.
 */
export function repeaterRows(value: WpRepeater): Record<string, unknown>[] {
  if (Array.isArray(value)) return value.filter(isRecord);
  if (typeof value !== 'object' || value === null) return [];
  return Object.entries(value)
    .sort(([a], [b]) => rowIndex(a) - rowIndex(b))
    .map(([, row]) => row);
}

function rowIndex(key: string): number {
  const match = /(\d+)$/.exec(key);
  return match ? Number(match[1]) : Number.MAX_SAFE_INTEGER;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** One text column of a repeater as a string list, skipping empty rows. */
export function repeaterTexts(value: WpRepeater, column: string): string[] {
  return repeaterRows(value)
    .map((row) => (typeof row[column] === 'string' ? optionalText(row[column]) : undefined))
    .filter((text): text is string => text !== undefined);
}

/** Embedded terms of one taxonomy (`_embed=wp:term`), names decoded. */
export function embeddedTerms(
  embedded: { 'wp:term'?: WpTerm[][] } | undefined,
  taxonomy: string,
): { slug: string; name: string }[] {
  return (embedded?.['wp:term'] ?? [])
    .flat()
    .filter((term) => term.taxonomy === taxonomy)
    .map((term) => ({ slug: term.slug, name: decodeEntities(term.name) }));
}

/**
 * Featured image from `_embed=wp:featuredmedia`. Uses the core media format;
 * not yet verified on this installation, so anything unexpected yields undefined.
 */
export function embeddedImage(embedded: { 'wp:featuredmedia'?: unknown[] } | undefined): MediaAsset | undefined {
  const parsed = wpEmbeddedMediaSchema.safeParse(embedded?.['wp:featuredmedia']?.[0]);
  if (!parsed.success) return undefined;
  const { source_url, alt_text, media_details } = parsed.data;
  return {
    url: source_url,
    alt: decodeEntities(alt_text),
    width: media_details?.width,
    height: media_details?.height,
  };
}

/** Textarea with one entry per line (`\r\n` in REST, verified): decoded, trimmed, empty lines skipped. */
export function splitLines(value: string): string[] {
  return decodeEntities(value)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line !== '');
}

/** Media IDs from a JetEngine gallery field ("Media ID" format); invalid entries are dropped. */
export function galleryIds(value: (string | number)[] | ''): number[] {
  if (!Array.isArray(value)) return [];
  return value.map((id) => Number(id)).filter((id) => Number.isInteger(id) && id > 0);
}
