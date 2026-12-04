import type { Page } from '@/types/content';

export const aboutPage: Page = {
  id: 'page-about',
  slug: 'om-mig',
  title: 'Om mig',
  seo: {
    title: 'Om mig',
    description: 'Johan Blomdahl – utvecklare och konsult inom headless commerce och headless CMS.',
  },
  sections: [
    {
      id: 'intro',
      type: 'rich-text',
      variant: 'narrow',
      html: `<p>Jag är nyfiken på tekniken men mest intresserad av vad den gör möjligt. Det roligaste jag vet är när en idé möter ett verkligt problem och blir något som faktiskt används.</p>
<p>Som konsult arbetar jag med headless commerce och headless CMS: e-handlar och webbplatser där frontend, innehåll och affärssystem är frikopplade, och där integrationer och automation tar bort manuellt arbete.</p>`,
    },
    {
      id: 'fokusomraden',
      type: 'features',
      variant: 'list',
      title: 'Fokusområden',
      items: [
        { title: 'Webb och produkt', description: 'Webbplatser, plattformar och appar från idé till lansering.' },
        { title: 'E-handel och plattformar', description: 'Headless commerce, butiksfronter och vidareutveckling av befintliga e-handlar.' },
        { title: 'Integrationer och MCP', description: 'Koppla ihop system – och gör dem tillgängliga för AI-assistenter.' },
        { title: 'AI och automation', description: 'Praktiska AI-verktyg, även lokalt körda när datan är känslig.' },
      ],
    },
    {
      id: 'cta',
      type: 'cta',
      variant: 'default',
      title: 'Vill du veta mer?',
      actions: [
        { label: 'Se projekt', href: '/projekt/', variant: 'secondary' },
        { label: 'Kontakta mig', href: '/kontakt/', variant: 'primary' },
      ],
    },
  ],
};
