import type { Page } from '@/types/content';

export const contactPage: Page = {
  id: 'page-contact',
  slug: 'kontakt',
  title: 'Kontakt',
  seo: {
    description: 'Kontakta Johan Blomdahl om headless commerce, headless CMS och integrationer.',
  },
  sections: [
    {
      id: 'kontaktuppgifter',
      type: 'contact',
      title: 'Hör av dig',
      description:
        'Jag pratar gärna om teknik, produkter och problem som är värda att lösa. Berätta kort om ditt projekt eller din idé, så återkommer jag.',
    },
  ],
};
