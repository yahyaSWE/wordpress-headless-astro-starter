import type { Service } from '@/types/content';
import type { WpService } from '../schemas';
import { optionalText, renderedText, repeaterTexts } from './shared';

/** Maps a WordPress `services` post to the internal Service model (validated by the provider). */
export function mapWordPressService(raw: WpService): Partial<Service> {
  return {
    id: `wp-service-${raw.id}`,
    slug: raw.slug,
    title: renderedText(raw.title.rendered),
    summary: optionalText(raw.meta.service_summary) ?? '',
    highlights: repeaterTexts(raw.meta.service_highlights, 'text'),
    technologies: repeaterTexts(raw.meta.service_technologies, 'text'),
    lead: optionalText(raw.meta.service_lead),
    description: optionalText(raw.meta.service_description),
  };
}
