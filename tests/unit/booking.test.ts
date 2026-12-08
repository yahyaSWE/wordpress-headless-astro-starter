import { describe, expect, it } from 'vitest';
import { isBookingLabel, resolveButtonLink } from '@/lib/utils/booking';

const BOOKING = 'https://calendar.example.test/book';

describe('booking buttons', () => {
  it('recognizes booking labels regardless of case and spacing', () => {
    expect(isBookingLabel('Boka ett samtal')).toBe(true);
    expect(isBookingLabel('  boka   samtal ')).toBe(true);
    expect(isBookingLabel('Boka ett samtal om AI')).toBe(false);
    expect(isBookingLabel('Kontakta mig')).toBe(false);
  });

  it('sends booking buttons to the booking page in a new tab', () => {
    expect(resolveButtonLink('Boka ett samtal', { href: 'mailto:hej@example.test', external: false }, BOOKING)).toEqual({
      href: BOOKING,
      external: true,
    });
  });

  it('keeps the link of other buttons', () => {
    const link = { href: '/erbjudande/', external: false };
    expect(resolveButtonLink('Se erbjudandet', link, BOOKING)).toBe(link);
  });
});
