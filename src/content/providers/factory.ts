import { createWordPressClient } from '@/lib/wordpress/client';
import { ContentSourceError } from '../errors';
import { MockContentProvider } from './mock.provider';
import type { ContentProvider, ContentSource } from './types';
import { WordPressContentProvider } from './wordpress.provider';

export interface ContentProviderConfig {
  source: ContentSource;
  wordpressUrl?: string;
}

/** Creates the provider for the configured source. Never falls back to another source. */
export function createContentProvider(config: ContentProviderConfig): ContentProvider {
  switch (config.source) {
    case 'mock':
      return new MockContentProvider();
    case 'wordpress': {
      if (!config.wordpressUrl) {
        throw new ContentSourceError('CONTENT_SOURCE=wordpress requires WORDPRESS_URL to be set.');
      }
      return new WordPressContentProvider(createWordPressClient({ baseUrl: config.wordpressUrl }));
    }
    default: {
      const unknownSource: never = config.source;
      throw new ContentSourceError(`Unknown CONTENT_SOURCE "${String(unknownSource)}"`);
    }
  }
}
