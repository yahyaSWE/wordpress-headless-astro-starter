import type { SiteSettings } from '@/types/content';

/** Public business information, as published on the consultant's own portfolio. */
export const mockSiteSettings: SiteSettings = {
  companyName: 'Johan Blomdahl',
  tagline: 'Konsult inom headless commerce och headless CMS',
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
  ],
  defaultSeo: {
    titleTemplate: '%s | Johan Blomdahl',
    description:
      'Johan Blomdahl är konsult inom headless commerce och headless CMS och bygger snabba e-handlar, webbplatser och integrationer.',
  },
  globalCta: { label: 'Kontakta mig', href: '/kontakt/', variant: 'primary' },
  legalLinks: [{ label: 'Integritetspolicy', href: '/integritetspolicy/' }],
};
