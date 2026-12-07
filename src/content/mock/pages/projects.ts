import type { Page } from '@/types/content';
import { mockSiteSettings } from '../settings';

/** Copy from the owner's design handoff ("Förslag 1", case). */
export const projectsPage: Page = {
  id: 'page-projects',
  slug: 'projekt',
  title: 'Case',
  seo: {
    description: 'E-handlar, plattformar och appar där Johan Blomdahl har haft ansvar för tekniken, byggt lösningen eller båda.',
  },
  sections: [
    {
      id: 'intro',
      type: 'hero',
      variant: 'centered',
      title: 'Case – och vad de ledde till.',
      description: 'E-handlar, plattformar och appar där jag har haft ansvar för tekniken, byggt lösningen eller båda.',
    },
    {
      id: 'siffror',
      type: 'features',
      variant: 'facts',
      title: 'I siffror',
      items: [
        { title: '20+ webbplatser', description: 'företagssajter, e-handlar och kundportaler' },
        { title: '14 appar och system', description: 'varav 8 mobilappar' },
      ],
    },
    {
      id: 'alla-case',
      type: 'project-grid',
      variant: 'rows',
      selection: 'all',
    },
    {
      // Also shown on every case page (src/pages/projekt/[slug].astro).
      id: 'kontakt',
      type: 'cta',
      variant: 'emphasis',
      title: 'Nästa case kan vara ert.',
      description: 'Jag tar in ett fåtal nya uppdrag från januari 2027.',
      actions: [{ label: 'Boka ett samtal', href: `mailto:${mockSiteSettings.contact.email}`, variant: 'primary' }],
    },
  ],
};
