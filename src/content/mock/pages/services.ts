import type { Page } from '@/types/content';

export const servicesPage: Page = {
  id: 'page-services',
  slug: 'tjanster',
  title: 'Tjänster',
  seo: {
    description:
      'Konsulttjänster inom headless commerce, headless CMS, integrationer och AI-automation.',
  },
  sections: [
    {
      id: 'intro',
      type: 'rich-text',
      variant: 'narrow',
      html: '<p>Jag hjälper företag att bygga och vidareutveckla e-handlar, webbplatser och plattformar där frontend, innehåll och affärssystem är frikopplade och kopplas ihop via API:er.</p>',
    },
    {
      id: 'omraden',
      type: 'services',
      variant: 'detailed',
      title: 'Områden',
    },
    {
      id: 'cta',
      type: 'cta',
      variant: 'emphasis',
      title: 'Osäker på vad som passar er?',
      description: 'Berätta om nuläget och målet, så resonerar vi kring vilken lösning som är rimlig.',
      actions: [{ label: 'Kontakta mig', href: '/kontakt/', variant: 'primary' }],
    },
  ],
};
