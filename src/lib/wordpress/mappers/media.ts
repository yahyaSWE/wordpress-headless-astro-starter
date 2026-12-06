import type { MediaAsset } from '@/types/content';
import type { WpMedia } from '../schemas';
import { decodeEntities, optionalText, renderedText } from './shared';

/** Maps a core media item to MediaAsset; the caption HTML becomes plain text. */
export function mapWordPressMedia(raw: WpMedia): MediaAsset {
  const caption = raw.caption ? optionalText(renderedText(raw.caption.rendered)) : undefined;
  return {
    url: raw.source_url,
    alt: decodeEntities(raw.alt_text),
    width: raw.media_details?.width,
    height: raw.media_details?.height,
    ...(caption && { caption }),
  };
}
