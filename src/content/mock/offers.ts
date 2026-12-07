import type { Offer } from '@/types/content';

/** Ways to engage the consultant. Copy and prices from the owner's design handoff. */
export const mockOffers: Offer[] = [
  {
    id: 'offer-cto',
    slug: 'cto',
    title: 'Som CTO',
    summary: 'Teknisk ledning på deltid, utan att anställa. Du kan ta in mig som CTO, projektledare eller rådgivare. Jag tar ansvar för riktningen så att du kan fokusera på affären.',
    lead: 'Teknisk ledning på deltid, utan att anställa. Jag kliver in i ledningsgruppen, tar ansvar för tekniken och ser till att rätt saker byggs i rätt ordning.',
    points: [
      'Teknisk strategi och plattformsval',
      'Arkitektur för e-handel och integrationer',
      'Kravställning och val av leverantörer',
      'Coachning av team och agila arbetssätt',
    ],
    price: '850–1 200 kr/h',
    priceNote: 'Lägre timpris ju längre uppdraget är.',
    responsibilities: [
      { title: 'Teknisk strategi', description: 'Vart ni ska, vad som byggs först och vad som kan vänta.' },
      { title: 'Plattform och arkitektur', description: 'Rätt e-handel, CMS och affärssystem, och hur de hänger ihop.' },
      { title: 'Leverantörer', description: 'Kravställning, upphandling och uppföljning av byråer och utvecklare.' },
      { title: 'Team och arbetssätt', description: 'Coachning av utvecklare och agila rutiner som fungerar i vardagen.' },
    ],
    fits: [
      'Ni behöver någon som äger tekniken men inte är redo för en heltidsanställd CTO.',
      'Ni står inför ett stort vägval, som byte av e-handelsplattform eller affärssystem.',
      'Ni köper utveckling av byråer och vill ha någon på er sida av bordet.',
    ],
    note: 'I dag är jag CTO på CFW Nordic. Bakgrund i IT-projektledning, Odoo ERP och agil coachning (PSM).',
    actionLabel: 'Prata om CTO-rollen',
    tone: 'dark',
    showServices: false,
    order: 10,
  },
  {
    id: 'offer-utvecklare',
    slug: 'utvecklare',
    title: 'Som utvecklare',
    summary: 'Jag bygger det vi har bestämt: snabbt, stabilt och så att det går att bygga vidare på.',
    lead: 'Jag bygger headless: e-handeln, innehållet och affärssystemen hålls isär och pratar via API:er. Det blir snabbare sajter och delar som kan bytas utan att allt rivs.',
    points: [
      'Headless e-handel med Medusa.js och Next.js',
      'WordPress som headless CMS, frontend i Astro',
      'ERP-, PIM- och betalintegrationer',
      'AI och automation som tar bort manuellt arbete',
    ],
    price: 'Från 150 000 kr',
    priceNote: 'För en ny e-handel med Next.js-frontend. Du får ett fast förslag innan vi börjar.',
    responsibilities: [],
    fits: [],
    actionLabel: 'Prata om ett bygge',
    tone: 'light',
    showServices: true,
    order: 20,
  },
];
