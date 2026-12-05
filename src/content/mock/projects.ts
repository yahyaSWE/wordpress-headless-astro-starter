import type { Project, ProjectCategory } from '@/types/content';

/**
 * Projects from the consultant's portfolio. Only facts stated there are used:
 * no invented years, clients or results.
 */

const ecommerce: ProjectCategory = { slug: 'e-handel', label: 'E-handel' };
const platforms: ProjectCategory = { slug: 'plattformar', label: 'Plattformar' };
const aiAutomation: ProjectCategory = { slug: 'ai-och-automation', label: 'AI & automation' };
const mobile: ProjectCategory = { slug: 'mobil', label: 'Mobil' };

export const mockProjects: Project[] = [
  {
    id: 'project-joart-commerce',
    slug: 'joart-commerce',
    title: 'Joart Commerce',
    summary:
      'Återanvändbar e-handelsgrund med Medusa.js som motor, butiksfront i Next.js och Payload som valfritt CMS – byggd för att snabbt anpassas till nya kunder.',
    category: ecommerce,
    tags: ['Medusa.js', 'Next.js', 'Payload'],
    excerpt: 'En återanvändbar grund med Medusa.js, Next.js och valfritt Payload CMS, installerad på kundens egen server.',
    highlights: [
      'Medusa.js som headless commerce-motor',
      'Butiksfront i Next.js',
      'Payload som valfritt CMS för redaktionellt innehåll',
      'Struktur som återanvänds och anpassas mellan kunder',
    ],
    outcome: 'nya butiker startar från en färdig, beprövad grund.',
    links: [],
    featured: true,
    order: 10,
    seo: {},
  },
  {
    id: 'project-garageexperten',
    slug: 'garageexperten',
    title: 'Garageexperten',
    summary:
      'Helhetsansvar för utveckling och drift av en e-handel för garageportar och tillbehör, med integrationer mot affärssystem och Klarna.',
    category: ecommerce,
    tags: ['React', 'ERP', 'Klarna'],
    industry: 'Garageportar och tillbehör',
    excerpt: 'Helhetsansvar för utveckling och drift av butiken, med koppling till affärssystem och Klarna.',
    role: 'Helhetsansvar, utveckling och drift',
    highlights: [
      'Utveckling och drift av e-handeln',
      'Integration mot affärssystem (ERP)',
      'Betalning med Klarna',
    ],
    outcome: 'runt 3 miljoner kronor i omsättning de första fyra månaderna.',
    links: [],
    featured: true,
    order: 20,
    seo: {},
  },
  {
    id: 'project-offertdirekt',
    slug: 'offertdirekt',
    title: 'Offertdirekt',
    summary:
      'App för iOS och Android, med webbversion, där hantverkare och tjänsteföretag skapar offerter med röst och AI och låter kunden signera med BankID.',
    category: aiAutomation,
    tags: ['AI', 'BankID', 'Webb & mobil'],
    industry: 'Hantverkare och tjänsteföretag',
    excerpt: 'Hantverkare skapar offerter med rösten och AI, och kunden signerar med BankID. iOS, Android och webb.',
    outcome: 'offert och signering i ett och samma flöde.',
    challenge: 'Offertarbetet ska inte ta tid från själva jobbet.',
    highlights: [
      'AI-stödd offertgenerering',
      'Röststyrd offertframtagning',
      'Signering med BankID',
      'App för iOS och Android samt webbversion',
      'Separat adminpanel',
    ],
    links: [
      { label: 'Offertdirekt i App Store', href: 'https://apps.apple.com/us/app/offertdirekt/id6762245944', external: true },
      {
        label: 'Offertdirekt på Google Play',
        href: 'https://play.google.com/store/apps/details?id=com.offertdirekt.app&hl=sv',
        external: true,
      },
    ],
    featured: true,
    order: 30,
    seo: {},
  },
  {
    id: 'project-devanor',
    slug: 'devanor',
    title: 'Devanor',
    summary:
      'Webbplats med kundinloggning, certifikat, dokumentation och support, direkt integrerad med open source-plattformen Chatwoot.',
    category: platforms,
    tags: ['Next.js', 'Prisma', 'Chatwoot'],
    industry: 'Elektrisk design',
    highlights: [
      'Kundinloggning med certifikat och dokumentation',
      'Support integrerad med Chatwoot',
      'Presentation av tjänsterna',
    ],
    links: [],
    featured: true,
    order: 40,
    seo: {},
  },
  {
    id: 'project-tibb',
    slug: 'tibb',
    title: 'Tibb.nu',
    summary:
      'Plattform som kombinerar ett AI-baserat diagnosverktyg, byggt med RAG och finjustering, med kurser, e-handel och bokningar.',
    category: aiAutomation,
    tags: ['Next.js', 'RAG', 'E-handel'],
    highlights: [
      'AI-baserat diagnosverktyg med RAG och finjustering',
      'Kurser och e-handel',
      'Bokning av behandlingar',
    ],
    links: [],
    featured: true,
    order: 50,
    seo: {},
  },
  {
    id: 'project-elscooter-sweden',
    slug: 'elscooter-sweden',
    title: 'Elscooter Sweden',
    summary:
      'Roll som e-handelsansvarig för en e-handel med elfordon: vidareutveckling av den befintliga plattformen och ansvar för marknadsföringen.',
    category: ecommerce,
    tags: ['E-handelsansvar', 'Plattformsutveckling', 'Marknadsföring'],
    industry: 'Elfordon',
    highlights: ['Vidareutveckling av befintlig e-handelsplattform', 'Ansvar för marknadsföring'],
    links: [{ label: 'elscootersweden.com', href: 'https://elscootersweden.com/', external: true }],
    featured: true,
    order: 60,
    seo: {},
  },
  {
    id: 'project-leadflow-crm',
    slug: 'leadflow-crm',
    title: 'LeadFlow CRM',
    summary:
      'Skräddarsytt CRM med automatisk prospektering, leads från Facebook, Instagram och webbformulär, e-post och MCP-koppling för AI-drivna arbetsflöden.',
    category: aiAutomation,
    tags: ['React', 'Express', 'MCP'],
    highlights: [
      'Automatisk prospektering',
      'Leads från Facebook, Instagram och webbformulär',
      'E-post direkt i systemet',
      'MCP-koppling för AI-drivna arbetsflöden',
    ],
    links: [],
    featured: false,
    order: 70,
    seo: {},
  },
  {
    id: 'project-bokforing',
    slug: 'bokforing',
    title: 'Bokföring & MCP',
    summary:
      'Egenutvecklat bokföringsprogram, byggt utifrån en analys av befintliga arbetsflöden, med en MCP-server som gör funktionerna tillgängliga från Claude.',
    category: platforms,
    tags: ['Bokföring', 'MCP', 'Claude'],
    highlights: [
      'Bokföringsprogram med resultat, fakturor, rapporter och huvudbok',
      'MCP-server som exponerar funktionerna för AI-assistenter',
    ],
    links: [],
    featured: false,
    order: 80,
    seo: {},
  },
  {
    id: 'project-dr-chat',
    slug: 'dr-chat',
    title: 'Dr Chat',
    summary:
      'Vårdplattform för Irak där patienter bokar tider och har digitala läkarbesök via ljud eller video, med separat backoffice för läkare och administratörer.',
    category: mobile,
    tags: ['Tidsbokning', 'Digitala läkarbesök', 'Backoffice'],
    industry: 'Vård',
    highlights: [
      'Tidsbokning för patienter',
      'Digitala läkarbesök via ljud eller video',
      'Backoffice för läkarnas tillgänglighet, bokningar och besök',
    ],
    links: [{ label: 'Dr Chat i App Store', href: 'https://apps.apple.com/iq/app/dr-chat/id6754442498', external: true }],
    featured: false,
    order: 90,
    seo: {},
  },
  {
    id: 'project-livkoll365',
    slug: 'livkoll365',
    title: 'Livkoll365',
    summary:
      'App som kopplar GPS-klockor för äldre i hemmet till ett backoffice. Användaren kan ringa direkt från klockan och hälsodata når behöriga administratörer och läkare.',
    category: mobile,
    tags: ['GPS-klockor', 'Samtal', 'Backoffice'],
    industry: 'Äldreomsorg och trygghet',
    highlights: [
      'Koppling mellan GPS-klockor och backoffice',
      'Samtal direkt från klockan',
      'Hälsodata till behöriga administratörer och läkare',
    ],
    links: [
      { label: 'Livkoll på Google Play', href: 'https://play.google.com/store/apps/details?id=com.livkoll.tracker', external: true },
      { label: 'livkoll.se', href: 'https://www.livkoll.se/', external: true },
    ],
    featured: false,
    order: 100,
    seo: {},
  },
  {
    id: 'project-safehelp',
    slug: 'safehelp',
    title: 'Safehelp',
    summary:
      'OCR och transkribering för socialt arbete med lokalt körda AI-modeller, så att känsliga uppgifter bearbetas på den egna enheten.',
    category: aiAutomation,
    tags: ['Next.js', 'Python', 'Lokal AI'],
    highlights: ['OCR av dokument', 'Transkribering', 'All bearbetning lokalt på enheten'],
    links: [],
    featured: false,
    order: 110,
    seo: {},
  },
  {
    id: 'project-podcast-studio',
    slug: 'podcast-studio',
    title: 'Podcast Studio',
    summary:
      'Lokalt verktyg som transkriberar långa inspelningar, föreslår delar som passar som korta klipp och exporterar video för sociala medier.',
    category: aiAutomation,
    tags: ['Lokal AI', 'Python', 'FFmpeg'],
    highlights: [
      'Transkribering av långa inspelningar',
      'Förslag på delar som passar som korta klipp',
      'Klippning, bildutsnitt och export med Python och FFmpeg',
    ],
    links: [],
    featured: false,
    order: 120,
    seo: {},
  },
  {
    id: 'project-natura',
    slug: 'natura',
    title: 'Natura',
    summary:
      'Mobilapp för att registrera och kvittera skulder offline. Kryptografiska signaturer, QR-utbyte och en lokal händelselogg låter två enheter komma överens utan uppkoppling.',
    category: mobile,
    tags: ['Expo', 'Kryptografi', 'Offline-first'],
    highlights: ['Kryptografiska signaturer', 'Utbyte via QR-kod', 'Lokal händelselogg som fungerar offline'],
    links: [],
    featured: false,
    order: 130,
    seo: {},
  },
  {
    id: 'project-slowlax',
    slug: 'slowlax',
    title: 'Slowlax',
    summary:
      'Webbplats som samlar kurser, medlemskap och relaterade tjänster inom aktiehandel i en sammanhållen digital upplevelse.',
    category: platforms,
    tags: ['Kurser', 'Medlemskap', 'Webbutveckling'],
    industry: 'Aktiehandel',
    highlights: ['Kurser och medlemskap', 'Samlad presentation av erbjudandet'],
    links: [],
    featured: false,
    order: 140,
    seo: {},
  },
];
