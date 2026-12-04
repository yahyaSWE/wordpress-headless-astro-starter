import type { Page } from '@/types/content';

export const privacyPage: Page = {
  id: 'page-privacy',
  slug: 'integritetspolicy',
  title: 'Integritetspolicy',
  seo: {
    title: 'Integritetspolicy',
    description: 'Platshållare för integritetspolicyn.',
  },
  sections: [
    {
      id: 'policy',
      type: 'rich-text',
      variant: 'narrow',
      html: '<p>Platshållare. Den faktiska integritetspolicyn tillhandahålls av kunden och granskas juridiskt innan publicering.</p>',
    },
  ],
};
