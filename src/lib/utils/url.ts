/** Public path for a page slug, matching trailingSlash: 'always'. */
export function pagePath(slug: string): string {
  const trimmed = slug.replace(/^\/+|\/+$/g, '');
  return trimmed ? `/${trimmed}/` : '/';
}

/** Resolves a root-relative path or absolute URL against the site origin. */
export function absoluteUrl(pathOrUrl: string, site: URL): string {
  return new URL(pathOrUrl, site).toString();
}

export function isExternalHref(href: string): boolean {
  return /^https?:\/\//i.test(href);
}

/** Public path for a project detail page. */
export function projectPath(slug: string): string {
  return pagePath(`projekt/${slug}`);
}
