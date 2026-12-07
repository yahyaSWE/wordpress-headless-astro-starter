import type { SiteSettings } from '@/types/content';

/** Public business information, as published on the consultant's own portfolio. */
export const mockSiteSettings: SiteSettings = {
  companyName: 'Johan Blomdahl',
  tagline: 'Inhyrd CTO och utvecklare inom headless commerce, Jönköping',
  availability: 'Tar in ett fåtal nya uppdrag från januari 2027',
  structuredDataType: 'Person',
  contact: {
    email: 'johan.blomdahl90@gmail.com',
    phone: '076-224 94 55',
  },
  addresses: [],
  openingHours: [],
  socialLinks: [
    {
      platform: 'linkedin',
      url: 'https://www.linkedin.com/in/johan-blomdahl-359515235/',
      label: 'Johan Blomdahl på LinkedIn',
    },
    { platform: 'github', url: 'https://github.com/yahyaSWE' },
  ],
  defaultSeo: {
    titleTemplate: '%s | Johan Blomdahl',
    description:
      'Johan Blomdahl är inhyrd CTO och utvecklare inom headless commerce och headless CMS: teknisk ledning, e-handel, integrationer och AI.',
  },
  globalCta: { label: 'Boka ett samtal', href: 'mailto:johan.blomdahl90@gmail.com', variant: 'primary' },
  legalLinks: [{ label: 'Integritetspolicy', href: '/integritetspolicy/' }],
};
