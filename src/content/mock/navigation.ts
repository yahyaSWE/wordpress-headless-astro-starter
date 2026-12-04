import type { Navigation } from '@/types/content';

export const mockNavigation: Navigation = {
  primary: [
    { label: 'Tjänster', href: '/tjanster/' },
    { label: 'Projekt', href: '/projekt/' },
    { label: 'Om mig', href: '/om-mig/' },
  ],
  footer: [
    { label: 'Tjänster', href: '/tjanster/' },
    { label: 'Projekt', href: '/projekt/' },
    { label: 'Om mig', href: '/om-mig/' },
    { label: 'Kontakt', href: '/kontakt/' },
  ],
};
