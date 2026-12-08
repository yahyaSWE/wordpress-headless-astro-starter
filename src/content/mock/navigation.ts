import type { Navigation } from '@/types/content';

export const mockNavigation: Navigation = {
  primary: [
    { label: 'Erbjudande', href: '/erbjudande/' },
    { label: 'Case', href: '/projekt/' },
    { label: 'Konfigurator', href: '/konfigurator/' },
    { label: 'Om mig', href: '/#om' },
  ],
  footer: [
    { label: 'Erbjudande', href: '/erbjudande/' },
    { label: 'Case', href: '/projekt/' },
    { label: 'Om mig', href: '/#om' },
    { label: 'Integritetspolicy', href: '/integritetspolicy/' },
  ],
};
