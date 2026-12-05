import type { Page } from '@/types/content';
import { mockSiteSettings } from '../settings';

/** Copy from the owner's design handoff ("Förslag 1", erbjudande). Replaces /tjanster/. */
export const offersPage: Page = {
  id: 'page-offers',
  slug: 'erbjudande',
  title: 'Erbjudande',
  seo: {
    description:
      'Anlita Johan Blomdahl som inhyrd CTO eller som utvecklare för headless e-handel, headless CMS, integrationer och AI. Priser och upplägg.',
  },
  sections: [
    {
      id: 'intro',
      type: 'hero',
      variant: 'index',
      title: 'Två sätt att anlita mig. Eller båda.',
      description:
        'Som inhyrd CTO tar jag ansvar för riktningen. Som utvecklare bygger jag lösningen. Många kunder börjar med det ena och fortsätter med det andra.',
      actions: [
        { label: 'Som CTO', href: '#cto', note: '850–1 200 kr/h' },
        { label: 'Som utvecklare', href: '#utvecklare', note: 'från 150 000 kr' },
        { label: 'Vanliga frågor', href: '#fragor' },
      ],
    },
    {
      id: 'erbjudanden',
      type: 'offers',
      variant: 'detailed',
    },
    {
      id: 'sa-gar-det-till',
      type: 'features',
      variant: 'steps',
      title: 'Så går det till',
      items: [
        { title: 'Första samtalet', description: 'Vi går igenom läget, målet och om ni behöver en CTO, ett bygge eller båda.' },
        { title: 'Förslag', description: 'Omfattning, upplägg och pris i klartext innan något startar.' },
        { title: 'Arbete i små steg', description: 'Du ser framstegen löpande och kan styra om tidigt.' },
        { title: 'Kvar efteråt', description: 'Drift, vidareutveckling eller fortsatt CTO-stöd.' },
      ],
    },
    {
      id: 'fragor',
      type: 'faq',
      title: 'Vanliga frågor',
      items: [
        {
          question: 'Vad gör en inhyrd CTO?',
          answer:
            'Samma sak som en anställd CTO – tar ansvar för teknik, vägval och leverantörer – men på deltid och utan anställning.',
        },
        {
          question: 'Kan du både leda och bygga?',
          answer:
            'Ja. Du kan anlita mig för det ena eller båda. Då slipper du överlämningen mellan den som bestämmer och den som bygger.',
        },
        {
          question: 'Kan vi behålla WordPress?',
          answer: 'Ja, som headless CMS med en separat frontend. Redaktörerna jobbar som vanligt.',
        },
        {
          question: 'Är headless rätt för alla?',
          answer:
            'Nej. En enkel sajt klarar sig ofta fint traditionellt. Headless lönar sig vid krav på prestanda, flera kanaler, integrationer eller egen funktionalitet.',
        },
      ],
    },
    {
      id: 'kontakt',
      type: 'cta',
      variant: 'emphasis',
      title: 'Osäker på vad ni behöver?',
      description: 'Berätta var ni står. Jag tar in nya uppdrag från januari 2027.',
      actions: [{ label: 'Boka ett samtal', href: `mailto:${mockSiteSettings.contact.email}`, variant: 'primary' }],
    },
  ],
};
