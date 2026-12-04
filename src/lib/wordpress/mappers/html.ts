import sanitize from 'sanitize-html';

/**
 * Sanitizes editor HTML from WordPress (WYSIWYG fields, page content) before
 * it enters the model and is rendered with set:html.
 *
 * - Allows basic typographic markup only; no scripts, styles, iframes or
 *   inline event handlers.
 * - Rewrites links pointing at the CMS origin to root-relative paths, so
 *   content never sends visitors to the WordPress domain.
 */
export function sanitizeCmsHtml(html: string, cmsOrigin: string): string {
  return sanitize(html, {
    allowedTags: [
      'p', 'br', 'h2', 'h3', 'h4', 'strong', 'b', 'em', 'i', 'u', 's',
      'ul', 'ol', 'li', 'a', 'blockquote', 'code', 'pre', 'hr', 'span',
    ],
    allowedAttributes: {
      a: ['href', 'target', 'rel'],
    },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
    allowProtocolRelative: false,
    transformTags: {
      a: (tagName, attribs) => {
        const href = toSitePath(attribs.href ?? '', cmsOrigin);
        const external = /^https?:\/\//i.test(href);
        return {
          tagName,
          attribs: {
            href,
            ...(external && attribs.target === '_blank' && { target: '_blank', rel: 'noopener noreferrer' }),
          },
        };
      },
      // Headings below the page <h1>: an editor's h1 becomes h2.
      h1: 'h2',
    },
    exclusiveFilter: (frame) => frame.tag === 'p' && frame.text.trim() === '' && !frame.mediaChildren.length,
  }).trim();
}

/** Turns an absolute URL on the CMS origin into a root-relative path. */
export function toSitePath(href: string, cmsOrigin: string): string {
  if (!cmsOrigin) return href;
  try {
    const url = new URL(href);
    const cms = new URL(cmsOrigin);
    if (url.origin === cms.origin) return `${url.pathname}${url.search}${url.hash}` || '/';
  } catch {
    // Relative or invalid: leave as is.
  }
  return href;
}
