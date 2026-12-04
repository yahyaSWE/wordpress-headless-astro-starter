import { describe, expect, it, vi } from 'vitest';
import { ContentValidationError } from '@/content/errors';
import { validatePage, validateSection, validateSiteSettings } from '@/content/validation';
import { mockSiteSettings } from '@/content/mock/settings';

const validPage = {
  id: 'p1',
  slug: 'om-oss',
  title: 'Om oss',
  seo: {},
  sections: [{ id: 'hero', type: 'hero', title: 'Hej' }],
};

describe('validatePage', () => {
  it('accepts a valid page', () => {
    const page = validatePage(validPage, vi.fn());
    expect(page.sections).toHaveLength(1);
    expect(page.sections[0]?.type).toBe('hero');
  });

  it('throws a ContentValidationError listing issues when the page shell is invalid', () => {
    const invalid = { ...validPage, slug: '/Om Oss/', title: '' };
    expect(() => validatePage(invalid, vi.fn())).toThrow(ContentValidationError);
    try {
      validatePage(invalid, vi.fn());
    } catch (error) {
      const issues = (error as ContentValidationError).issues.join('\n');
      expect(issues).toContain('slug');
      expect(issues).toContain('title');
    }
  });

  it('drops unknown, invalid and duplicate sections with a warning', () => {
    const warn = vi.fn();
    const page = validatePage(
      {
        ...validPage,
        sections: [
          { id: 'hero', type: 'hero', title: 'Hej' },
          { id: 'mystery', type: 'carousel' },
          { id: 'cta', type: 'cta', title: '', actions: [] },
          { id: 'hero', type: 'hero', title: 'Dubblett' },
          null,
        ],
      },
      warn,
    );
    expect(page.sections.map((section) => section.id)).toEqual(['hero']);
    expect(warn).toHaveBeenCalledTimes(4);
  });
});

describe('validateSection', () => {
  it('rejects unsafe link protocols', () => {
    const warn = vi.fn();
    const section = validateSection(
      {
        id: 'cta',
        type: 'cta',
        title: 'Klicka',
        actions: [{ label: 'Elak', href: 'javascript:alert(1)' }],
      },
      'test',
      warn,
    );
    expect(section).toBeNull();
    expect(warn.mock.calls[0]?.[0]).toContain('Unsupported link format');
  });
});

describe('validateSiteSettings', () => {
  it('accepts the mock settings', () => {
    expect(validateSiteSettings(mockSiteSettings).companyName).toBe(mockSiteSettings.companyName);
  });

  it('requires %s in the title template', () => {
    const invalid = { ...mockSiteSettings, defaultSeo: { titleTemplate: 'Utan platshållare' } };
    expect(() => validateSiteSettings(invalid)).toThrow(ContentValidationError);
  });
});
