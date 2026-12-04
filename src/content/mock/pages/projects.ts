import type { Page } from '@/types/content';

export const projectsPage: Page = {
  id: 'page-projects',
  slug: 'projekt',
  title: 'Projekt',
  seo: {
    description: 'Tidigare projekt inom e-handel, plattformar, AI och mobilappar.',
  },
  sections: [
    {
      id: 'intro',
      type: 'rich-text',
      variant: 'narrow',
      html: '<p>Ett urval av e-handlar, plattformar, appar och AI-verktyg som jag har byggt, drivit eller vidareutvecklat.</p>',
    },
    {
      id: 'alla-projekt',
      type: 'project-grid',
      variant: 'grid',
      selection: 'all',
    },
  ],
};
