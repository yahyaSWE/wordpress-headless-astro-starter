import type { SiteSettings, SocialLink } from '@/types/content';

/** One way to reach the company: e-mail, phone or a social profile. */
export interface ContactChannel {
  label: string;
  value: string;
  href: string;
  external: boolean;
}

export const platformLabels: Record<SocialLink['platform'], string> = {
  facebook: 'Facebook',
  instagram: 'Instagram',
  linkedin: 'LinkedIn',
  youtube: 'YouTube',
  x: 'X',
  tiktok: 'TikTok',
  github: 'GitHub',
  other: 'Webb',
};

/** E-mail, phone and social links from the site settings, in that order. */
export function contactChannels(settings: Pick<SiteSettings, 'contact' | 'socialLinks'>): ContactChannel[] {
  const { email, phone } = settings.contact;
  const channels: ContactChannel[] = [];
  if (email) channels.push({ label: 'E-post', value: email, href: `mailto:${email}`, external: false });
  if (phone) channels.push({ label: 'Telefon', value: phone, href: `tel:${phone.replace(/[^\d+]/g, '')}`, external: false });
  for (const link of settings.socialLinks) {
    const label = platformLabels[link.platform];
    channels.push({ label, value: link.label ?? label, href: link.url, external: true });
  }
  return channels;
}
