/** Button labels that mean "book a meeting" ("Boka ett samtal", "Boka samtal"). */
const BOOKING_LABEL = /^boka\s+(ett\s+)?samtal$/i;

export function isBookingLabel(text: string): boolean {
  return BOOKING_LABEL.test(text.replace(/\s+/g, ' ').trim());
}

/**
 * Link for a button: booking buttons go to the booking page (in a new tab),
 * every other button keeps its own link.
 */
export function resolveButtonLink(
  text: string,
  link: { href: string; external: boolean },
  bookingUrl: string,
): { href: string; external: boolean } {
  return isBookingLabel(text) ? { href: bookingUrl, external: true } : link;
}
