import { describe, expect, it } from 'vitest';
import { contactChannels } from '@/lib/utils/contact';

describe('contactChannels', () => {
  it('lists e-mail, phone and social links in that order', () => {
    const channels = contactChannels({
      contact: { email: 'info@example.test', phone: '070-123 45 67' },
      socialLinks: [{ platform: 'linkedin', url: 'https://www.linkedin.com/in/example/' }],
    });
    expect(channels).toEqual([
      { label: 'E-post', value: 'info@example.test', href: 'mailto:info@example.test', external: false },
      { label: 'Telefon', value: '070-123 45 67', href: 'tel:0701234567', external: false },
      { label: 'LinkedIn', value: 'LinkedIn', href: 'https://www.linkedin.com/in/example/', external: true },
    ]);
  });

  it('skips missing contact details', () => {
    expect(contactChannels({ contact: {}, socialLinks: [] })).toEqual([]);
  });
});
