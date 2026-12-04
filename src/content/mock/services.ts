import type { Service } from '@/types/content';

export const mockServices: Service[] = [
  {
    id: 'service-headless-commerce',
    slug: 'headless-commerce',
    title: 'Headless commerce',
    summary:
      'E-handel där handelsplattform och butiksfront är frikopplade, så att köpupplevelsen kan vara snabb och skräddarsydd och delarna kan bytas utan att börja om.',
    highlights: [
      'Arkitektur och val av plattform, till exempel Medusa.js',
      'Snabba butiksfronter i Next.js eller Astro',
      'Integrationer mot betalning och affärssystem',
      'Drift och vidareutveckling av befintliga e-handlar',
    ],
    technologies: ['Medusa.js', 'Next.js', 'Astro', 'Klarna', 'ERP-integrationer'],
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
    technologies: ['WordPress', 'JetEngine', 'Payload', 'Astro', 'Next.js'],
  },
  {
    id: 'service-integrations',
    slug: 'integrationer',
    title: 'Integrationer och plattformar',
    summary:
      'System som pratar med varandra – från affärssystem och CRM till inloggning, signering och support – så att data flödar utan dubbelarbete.',
    highlights: [
      'API-integrationer mot affärssystem, CRM och betalning',
      'Signering med BankID',
      'Kundportaler med inloggning, dokument och support',
      'Skräddarsydda backoffice- och adminpaneler',
    ],
    technologies: ['React', 'Node.js', 'Prisma', 'BankID', 'Chatwoot'],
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
    technologies: ['MCP', 'Claude', 'Python', 'RAG'],
  },
];
