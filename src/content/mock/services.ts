import type { Service } from '@/types/content';

export const mockServices: Service[] = [
  {
    id: 'service-headless-commerce',
    slug: 'headless-commerce',
    title: 'Headless e-handel',
    summary:
      'E-handel där handelsplattform och butiksfront är frikopplade, så att köpupplevelsen kan vara snabb och skräddarsydd och delarna kan bytas utan att börja om.',
    highlights: [
      'Arkitektur och val av plattform, till exempel Medusa.js',
      'Snabba butiksfronter i Next.js eller Astro',
      'Integrationer mot betalning och affärssystem',
      'Drift och vidareutveckling av befintliga e-handlar',
    ],
    technologies: ['Medusa.js', 'Next.js', 'Astro', 'Klarna'],
    lead: 'Butik och storefront frikopplade, så köpupplevelsen blir snabb och kan formas fritt.',
    description:
      'Plattformsval och arkitektur, storefront i Next.js eller Astro, betalning och frakt, samt drift och vidareutveckling av befintliga butiker.',
  },
  {
    id: 'service-headless-cms',
    slug: 'headless-cms',
    title: 'Headless CMS',
    summary:
      'Redaktörerna arbetar i ett välbekant CMS medan webbplatsen byggs som en snabb frontend med fokus på prestanda, SEO och tillgänglighet.',
    highlights: [
      'Innehållsmodeller med återanvändbara sektioner',
      'WordPress som headless CMS med Crocoblock JetEngine',
      'Payload CMS för nya plattformar',
      'Statiskt genererade webbplatser som är snabba och säkra',
    ],
    technologies: ['WordPress', 'Payload', 'Astro'],
    lead: 'Behåll WordPress som redaktörerna kan, med en snabb och säker frontend.',
    description:
      'Innehållsmodell för projekt, tjänster och andra sidtyper, frontend i Astro med fokus på hastighet och SEO. Den här sajten är byggd så.',
  },
  {
    id: 'service-integrations',
    slug: 'integrationer',
    title: 'Integrationer och MCP',
    summary:
      'System som pratar med varandra – från affärssystem och CRM till inloggning, signering och support – så att data flödar utan dubbelarbete.',
    highlights: [
      'API-integrationer mot affärssystem, CRM och betalning',
      'Signering med BankID',
      'Kundportaler med inloggning, dokument och support',
      'Skräddarsydda backoffice- och adminpaneler',
    ],
    technologies: ['ERP', 'PIM', 'DAM', 'CRM', 'sök'],
    lead: 'System som pratar med varandra tar bort dubbelarbete.',
    description:
      'Koppling mellan e-handel, affärssystem och produktdata, och MCP-servrar som gör era system tillgängliga för AI-assistenter.',
  },
  {
    id: 'service-ai-automation',
    slug: 'ai-och-automation',
    title: 'AI och automation',
    summary:
      'Praktisk AI som sparar tid: MCP-kopplingar som gör egna system tillgängliga för AI-assistenter och lokala modeller när datan är känslig.',
    highlights: [
      'MCP-servrar för befintliga system',
      'Lokalt körda AI-modeller för känsliga uppgifter',
      'AI-stöd byggt på egen kunskapsbas (RAG)',
      'Automatiserade flöden för leads och administration',
    ],
    technologies: ['Lokala modeller vid känslig data'],
    lead: 'Praktiska verktyg som tar bort manuellt arbete.',
    description:
      'Kartläggning av manuella flöden, AI-verktyg anpassade efter er process och koppling till befintliga system.',
  },
];
