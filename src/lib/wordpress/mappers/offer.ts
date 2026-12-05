import type { Offer } from '@/types/content';
import type { WpOffer } from '../schemas';
import { optionalText, renderedText, splitLines, switcherToBoolean } from './shared';

/**
 * Maps a WordPress `offers` post to the Offer model (validated by the
 * provider). List fields are textareas with one entry per line;
 * `offer_responsibilities` uses "Rubrik | Text" per line.
 */
export function mapWordPressOffer(raw: WpOffer): Partial<Offer> {
  const { meta } = raw;
  return {
    id: `wp-offer-${raw.id}`,
    slug: raw.slug,
    title: renderedText(raw.title.rendered),
    summary: optionalText(meta.offer_summary) ?? '',
    lead: optionalText(meta.offer_lead),
    points: splitLines(meta.offer_points),
    price: optionalText(meta.offer_price),
    priceNote: optionalText(meta.offer_price_note),
    responsibilities: splitLines(meta.offer_responsibilities).map((line) => {
      const [title = '', ...rest] = line.split('|').map((part) => part.trim());
      return { title, description: rest.join(' | ') };
    }),
    fits: splitLines(meta.offer_fits),
    note: optionalText(meta.offer_note),
    actionLabel: optionalText(meta.offer_action_label),
    tone: meta.offer_tone.trim().toLowerCase() === 'dark' ? 'dark' : 'light',
    showServices: switcherToBoolean(meta.offer_show_services),
    order: raw.menu_order,
  };
}
