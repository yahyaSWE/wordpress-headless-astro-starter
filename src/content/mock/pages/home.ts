import type { Page } from '@/types/content';

export const homePage: Page = {
  id: 'page-home',
  slug: 'home',
  title: 'Startsida',
  seo: {
    // The homepage uses the plain company name as title (see resolveSeo).
    description: 'Exempelföretaget AB – platshållarinnehåll för den tekniska grunden.',
  },
  sections: [
    {
      id: 'hero',
      type: 'hero',
      variant: 'centered',
      eyebrow: 'Teknisk grund',
      title: 'En snabb, modulär webbplats byggd för att växa',
      description:
        'Det här är platshållarinnehåll från den lokala mockdatan. Sektionerna renderas av samma komponenter som senare får innehåll från WordPress.',
      actions: [
        { label: 'Om oss', href: '/om-oss/', variant: 'primary' },
        { label: 'Vanliga frågor', href: '#faq', variant: 'secondary' },
      ],
    },
    {
      id: 'features',
      type: 'features',
      variant: 'grid',
      title: 'Byggd på tydliga principer',
      intro: 'Exempel på en sektion med återanvändbara kort.',
      items: [
        {
          title: 'Statiskt först',
          description: 'Sidorna genereras som färdig HTML och kräver ingen server för att visas.',
        },
        {
          title: 'Oberoende av CMS',
          description: 'Komponenterna läser normaliserade modeller, inte rå data från WordPress.',
        },
        {
          title: 'Tillgängligt som standard',
          description: 'Semantisk HTML, synligt tangentbordsfokus och respekt för reducerad rörelse.',
        },
      ],
    },
    {
      id: 'faq',
      type: 'faq',
      title: 'Vanliga frågor',
      items: [
        {
          question: 'Varifrån kommer innehållet?',
          answer:
            'Just nu från lokal mockdata i projektet. Senare hämtas samma struktur från WordPress och JetEngine.',
        },
        {
          question: 'Behövs JavaScript för att läsa sidan?',
          answer: 'Nej. Innehållssidor fungerar helt utan JavaScript i webbläsaren.',
        },
      ],
    },
    {
      id: 'cta',
      type: 'cta',
      variant: 'emphasis',
      title: 'Redo för nästa steg?',
      description: 'Här kan en global uppmaning till handling placeras.',
      actions: [{ label: 'Läs mer om oss', href: '/om-oss/', variant: 'secondary' }],
    },
  ],
};
