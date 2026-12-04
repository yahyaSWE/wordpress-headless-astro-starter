import type { Page } from '@/types/content';

export const homePage: Page = {
  id: 'page-home',
  slug: 'home',
  title: 'Startsida',
  seo: {
    // The homepage uses the plain company name as title (see resolveSeo).
    description:
      'Konsult inom headless commerce och headless CMS. Snabba e-handlar, webbplatser och integrationer byggda för att växa.',
  },
  sections: [
    {
      id: 'hero',
      type: 'hero',
      variant: 'centered',
      eyebrow: 'Headless commerce & headless CMS',
      title: 'Snabba, flexibla e-handlar och webbplatser – byggda headless',
      description:
        'Jag hjälper företag att frikoppla webbplatsen från CMS och e-handelsplattform, så att den blir snabbare, enklare att vidareutveckla och smidig för redaktörerna att arbeta i.',
      actions: [
        { label: 'Se projekt', href: '/projekt/', variant: 'primary' },
        { label: 'Tjänster', href: '/tjanster/', variant: 'secondary' },
      ],
    },
    {
      id: 'tjanster',
      type: 'services',
      variant: 'cards',
      title: 'Det här kan jag hjälpa till med',
      action: { label: 'Läs mer om tjänsterna', href: '/tjanster/', variant: 'secondary' },
    },
    {
      id: 'utvalda-projekt',
      type: 'project-grid',
      variant: 'grid',
      title: 'Utvalda projekt',
      intro: 'Ett urval av e-handlar, plattformar och appar som jag har byggt eller drivit.',
      selection: 'featured',
      limit: 6,
      action: { label: 'Alla projekt', href: '/projekt/', variant: 'secondary' },
    },
    {
      id: 'arbetssatt',
      type: 'features',
      variant: 'grid',
      title: 'Så arbetar jag',
      items: [
        {
          title: 'Från idé till drift',
          description: 'Arkitektur, utveckling, integrationer och vidareutveckling efter lansering – i samma händer.',
        },
        {
          title: 'Teknik efter behov',
          description: 'Plattform och verktyg väljs efter vad verksamheten behöver, inte tvärtom.',
        },
        {
          title: 'Byggt för att växa',
          description: 'Modulära lösningar som går att bygga vidare på när behoven förändras.',
        },
      ],
    },
    {
      id: 'faq',
      type: 'faq',
      title: 'Vanliga frågor',
      items: [
        {
          question: 'Vad betyder headless?',
          answer:
            'Att presentationen – webbplatsen eller appen – är frikopplad från systemet där innehåll och produkter hanteras. Delarna pratar med varandra via API:er.',
        },
        {
          question: 'Kan vi behålla WordPress?',
          answer:
            'Ja. WordPress kan fungera som headless CMS där redaktörerna arbetar som vanligt, medan webbplatsen byggs som en snabb, fristående frontend.',
        },
        {
          question: 'Passar headless alla?',
          answer:
            'Nej. För en enkel webbplats kan en traditionell lösning räcka. Headless lönar sig när prestanda, flera kanaler, integrationer eller skräddarsydd funktionalitet är viktiga.',
        },
      ],
    },
    {
      id: 'cta',
      type: 'cta',
      variant: 'emphasis',
      title: 'Har du ett projekt på gång?',
      description: 'Berätta vad du vill bygga, så hör jag av mig.',
      actions: [{ label: 'Kontakta mig', href: '/kontakt/', variant: 'primary' }],
    },
  ],
};
