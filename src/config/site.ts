/**
 * Static, code-level site configuration. Editable business information
 * (company name, contact details, default SEO) lives in SiteSettings and comes
 * from the content provider instead.
 */
export const siteConfig = {
  /** BCP 47 language tag for <html lang>. */
  language: 'sv',
  /** Open Graph locale. */
  locale: 'sv_SE',
  currency: 'SEK',
  /**
   * Booking page for "Boka ett samtal" buttons (Google Calendar appointment
   * schedule). Applied to every button with that label, whatever its CMS link.
   */
  bookingUrl: 'https://calendar.app.google/TPYLrLX4eby3sXqD9',
} as const;
