import type { z } from 'zod';
import type { Navigation, Offer, Page, Post, Project, Service, SiteSettings } from '@/types/content';
import type { PageSection } from '@/types/sections';
import { ContentValidationError } from './errors';
import {
  navigationSchema,
  offerSchema,
  pageShellSchema,
  postSchema,
  projectSchema,
  serviceSchema,
  siteSettingsSchema,
} from './schemas/content';
import { sectionSchemas } from './schemas/sections';

/**
 * Validation is the last step inside every provider: whatever the source,
 * pages and UI components only ever receive data that passed these checks.
 */

export type ValidationWarning = (message: string) => void;

const defaultWarn: ValidationWarning = (message) => console.warn(`[content] ${message}`);

function formatIssues(error: z.ZodError): string[] {
  return error.issues.map((issue) => {
    const path = issue.path.length > 0 ? issue.path.join('.') : '(root)';
    return `${path}: ${issue.message}`;
  });
}

function parseOrThrow<T>(schema: z.ZodType<T>, input: unknown, label: string): T {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw new ContentValidationError(`Invalid ${label}`, formatIssues(result.error));
  }
  return result.data;
}

function isSectionType(value: unknown): value is PageSection['type'] {
  return typeof value === 'string' && Object.hasOwn(sectionSchemas, value);
}

/**
 * Validates a single section. Returns null (and reports a warning) for unknown
 * types or invalid content, so editors' mistakes degrade a page instead of
 * breaking the build.
 */
export function validateSection(
  input: unknown,
  context: string,
  warn: ValidationWarning = defaultWarn,
): PageSection | null {
  const type = (input as { type?: unknown } | null)?.type;
  if (!isSectionType(type)) {
    warn(`${context}: skipped section with unknown type ${JSON.stringify(type)}`);
    return null;
  }

  const result = sectionSchemas[type].safeParse(input);
  if (!result.success) {
    warn(`${context}: skipped invalid "${type}" section\n  - ${formatIssues(result.error).join('\n  - ')}`);
    return null;
  }
  return result.data;
}

/** Validates a page. The page shell must be valid; invalid sections are dropped. */
export function validatePage(input: unknown, warn: ValidationWarning = defaultWarn): Page {
  const shell = parseOrThrow(pageShellSchema, input, 'page');
  const context = `page "${shell.slug}"`;

  const sections: PageSection[] = [];
  const seenIds = new Set<string>();
  shell.sections.forEach((raw, index) => {
    const section = validateSection(raw, `${context} section ${index}`, warn);
    if (!section) return;
    if (seenIds.has(section.id)) {
      warn(`${context}: skipped section with duplicate id "${section.id}"`);
      return;
    }
    seenIds.add(section.id);
    sections.push(section);
  });

  return { ...shell, sections };
}

export function validatePost(input: unknown): Post {
  return parseOrThrow(postSchema, input, 'post');
}

export function validateNavigation(input: unknown): Navigation {
  return parseOrThrow(navigationSchema, input, 'navigation');
}

export function validateSiteSettings(input: unknown): SiteSettings {
  return parseOrThrow(siteSettingsSchema, input, 'site settings');
}

export function validateService(input: unknown): Service {
  return parseOrThrow(serviceSchema, input, 'service');
}

export function validateOffer(input: unknown): Offer {
  return parseOrThrow(offerSchema, input, 'offer');
}

export function validateProject(input: unknown): Project {
  return parseOrThrow(projectSchema, input, 'project');
}

/** Throws if two entries share a slug (they would collide as routes). */
export function assertUniqueSlugs(entries: { slug: string }[], label: string): void {
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  for (const { slug } of entries) {
    if (seen.has(slug)) duplicates.add(slug);
    seen.add(slug);
  }
  if (duplicates.size > 0) {
    throw new ContentValidationError(`Duplicate ${label} slugs`, [...duplicates]);
  }
}
