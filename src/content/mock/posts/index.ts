import type { Post } from '@/types/content';

/** Example post. Blog routes are not built yet (features.blog = false). */
export const mockPosts: Post[] = [
  {
    id: 'post-1',
    slug: 'exempelinlagg',
    title: 'Exempelinlägg',
    excerpt: 'Ett platshållarinlägg som visar postmodellen.',
    html: '<p>Platshållartext för ett blogginlägg.</p>',
    publishedAt: '2026-01-15T09:00:00+01:00',
    seo: {},
  },
];
