import type { Page } from '@/types/content';
import { mockSiteSettings } from '../settings';

const contactHref = `mailto:${mockSiteSettings.contact.email}`;

/** Copy from the owner's design handoff ("Förslag 1", startsida). */
export const homePage: Page = {
  id: 'page-home',
  slug: 'home',
  title: 'Startsida',
  seo: {
    // The homepage uses the plain company name as title (see resolveSeo).
    description:
      'Inhyrd CTO och utvecklare inom headless commerce. Jag hjälper e-handlare och växande företag med tekniken – som CTO eller som den som bygger lösningen.',
  },
  sections: [
    {
      id: 'hero',
      type: 'hero',
      variant: 'split',
      eyebrow: 'Johan Blomdahl, Jönköping',
      title: 'CTO när du behöver riktning. Utvecklare när det ska byggas.',
      description:
        'Jag hjälper e-handlare och växande företag med tekniken – som inhyrd CTO eller som den som bygger den headless-lösningen. Ofta både och.',
      actions: [
        { label: 'Boka ett samtal', href: '#kontakt', variant: 'primary' },
        { label: 'Se hur jag kan hjälpa', href: '/erbjudande/', variant: 'secondary' },
      ],
      image: {
        url: '/images/johan.jpg',
        alt: 'Johan Blomdahl i ljusblå skjorta med armarna i kors',
        width: 800,
        height: 800,
      },
    },
    {
      id: 'erbjudande',
      type: 'offers',
      variant: 'panels',
      title: 'Två sätt att anlita mig',
      action: { label: 'Se hela erbjudandet och priser', href: '/erbjudande/', variant: 'secondary' },
    },
    {
      id: 'fakta',
      type: 'features',
      variant: 'facts',
      title: 'Specialiteter',
      items: [
        { title: 'Headless Commerce', description: 'Medusa.js och Next.js, kopplat till ERP och betalning' },
        { title: 'Headless CMS', description: 'WordPress och Payload som innehållskälla för snabba sajter' },
        { title: 'AI-drivna plattformar', description: 'RAG och lokala modeller i riktiga produktflöden' },
        { title: 'IT-projektledning', description: 'PSM-certifierad, agil coach och projektledare' },
        { title: 'CTO och strategi', description: 'teknisk riktning och plattformsval, i dag CTO på CFW Nordic' },
        { title: 'MCP', description: 'kopplar egna system till AI-assistenter som Claude' },
      ],
    },
    {
      id: 'case',
      type: 'project-grid',
      variant: 'rows',
      title: 'Case',
      selection: 'featured',
      limit: 3,
      action: { label: 'Alla case', href: '/projekt/', variant: 'secondary' },
    },
    {
      id: 'om',
      type: 'features',
      variant: 'split',
      title: 'Partner och rådgivare, inte en byrå',
      intro:
        'Jag har jobbat med IT-projektledning, ERP, agil coachning och fullstack-utveckling. Det gör att jag kan prata affär med ledningen och arkitektur med utvecklarna – och sedan själv bygga det som behövs.\n\nDu får en person som tar ansvar och säger det rakt, även när svaret är att ni inte behöver något nytt.',
      items: [
        { title: 'Teknisk ledning', description: 'CTO, CFW Nordic' },
        { title: 'Affärssystem', description: 'Odoo ERP' },
        { title: 'Arbetssätt', description: 'Agil coach, PSM' },
        { title: 'Utveckling', description: 'React, TypeScript, Python' },
        { title: 'Specialitet', description: 'Headless commerce och CMS' },
      ],
    },
    {
      id: 'samarbete',
      type: 'features',
      variant: 'columns',
      title: 'Så kan vi jobba ihop',
      items: [
        {
          title: 'CTO på deltid',
          description: 'Ett fast antal dagar i månaden med ansvar för teknik, leverantörer och vägval.',
          meta: '850–1 200 kr/h beroende på uppdragets längd',
        },
        {
          title: 'Avgränsat bygge',
          description: 'Ny e-handel eller sajt med ett tydligt förslag innan vi börjar.',
          meta: 'E-handel med Next.js från 150 000 kr',
        },
        {
          // Price per hour to be provided by the owner.
          title: 'Rådgivning',
          description: 'Plattformsval, arkitektur eller en second opinion innan ni bestämmer er.',
        },
      ],
    },
    {
      id: 'kontakt',
      type: 'cta',
      variant: 'emphasis',
      title: 'Behöver du riktning, händer – eller båda?',
      description: 'Berätta var ni står i dag. Du får ett ärligt svar på hur jag skulle gå vidare.',
      actions: [{ label: 'Boka ett samtal', href: contactHref, variant: 'primary' }],
    },
  ],
};
