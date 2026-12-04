import type { Navigation } from '@/types/content';

export const mockNavigation: Navigation = {
  primary: [
    { label: 'Start', href: '/' },
    { label: 'Om oss', href: '/om-oss/' },
  ],
  footer: [
    { label: 'Om oss', href: '/om-oss/' },
    { label: 'Integritetspolicy', href: '/integritetspolicy/' },
  ],
};
