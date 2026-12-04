import type { SiteSettings } from '@/types/content';

/** Placeholder business information. Not a real company. */
export const mockSiteSettings: SiteSettings = {
  companyName: 'Exempelföretaget AB',
  contact: {
    email: 'info@example.com',
    phone: '+46 00 000 00 00',
  },
  addresses: [
    {
      street: 'Exempelgatan 1',
      postalCode: '000 00',
      city: 'Exempelstad',
      country: 'SE',
    },
  ],
  openingHours: [
    { days: 'Mån–fre', hours: '08–17' },
    { days: 'Lör–sön', hours: 'Stängt' },
  ],
  socialLinks: [],
  defaultSeo: {
    titleTemplate: '%s | Exempelföretaget AB',
    description: 'Platshållarbeskrivning för webbplatsen.',
  },
  globalCta: { label: 'Kontakta oss', href: 'mailto:info@example.com', variant: 'primary' },
  legalLinks: [{ label: 'Integritetspolicy', href: '/integritetspolicy/' }],
};
