import { describe, expect, it } from 'vitest';
import projectsFixture from '../fixtures/wordpress/projects.json';
import mediaFixture from '../fixtures/wordpress/media.json';
import servicesFixture from '../fixtures/wordpress/services.json';
import { validateProject, validateService } from '@/content/validation';
import { mapWordPressMedia } from '@/lib/wordpress/mappers/media';
import { mapWordPressProject } from '@/lib/wordpress/mappers/project';
import { mapWordPressService } from '@/lib/wordpress/mappers/service';
import {
  decodeEntities,
  embeddedImage,
  galleryIds,
  optionalText,
  repeaterRows,
  repeaterTexts,
  switcherToBoolean,
} from '@/lib/wordpress/mappers/shared';
import { wpMediaSchema, wpProjectSchema, wpServiceSchema } from '@/lib/wordpress/schemas';

/** Real responses from the development installation (host replaced). */
const rawProjects = projectsFixture.map((item) => wpProjectSchema.parse(item));
const rawServices = servicesFixture.map((item) => wpServiceSchema.parse(item));

function project(slug: string) {
  const raw = rawProjects.find((item) => item.slug === slug);
  if (!raw) throw new Error(`fixture ${slug} missing`);
  return validateProject(mapWordPressProject(raw));
}

describe('WordPress fixtures', () => {
  it('match the raw response schemas', () => {
    expect(rawProjects).toHaveLength(3);
    expect(rawServices).toHaveLength(1);
  });
});

describe('mapWordPressProject', () => {
  it('maps every fixture to a valid Project', () => {
    for (const raw of rawProjects) {
      expect(() => validateProject(mapWordPressProject(raw))).not.toThrow();
    }
  });

  it('maps text, switcher, order, category and tags', () => {
    const garage = project('garageexperten');
    expect(garage).toMatchObject({
      id: 'wp-project-8',
      title: 'Garageexperten',
      industry: 'Garageportar och tillbehör',
      outcome: '3 miljoner kronor i omsättning på fyra månader.',
      featured: true,
      order: 20,
      category: { slug: 'e-handel', label: 'E-handel' },
    });
    expect(garage.tags.sort()).toEqual(['ERP', 'Klarna', 'React']);
    expect(garage.challenge).toBeUndefined();
  });

  it('keeps repeater rows in editor order', () => {
    expect(project('garageexperten').highlights).toEqual([
      'Utveckling och drift av e-handeln',
      'Integration mot affärssystem (ERP)',
      'Betalning med Klarna',
    ]);
  });

  it('treats an empty repeater ("") as an empty list', () => {
    expect(project('garageexperten').links).toEqual([]);
  });

  it('decodes HTML entities in URLs and term names', () => {
    const offert = project('offertdirekt');
    expect(offert.category.label).toBe('AI & automation');
    expect(offert.tags).toContain('Webb & mobil');
    expect(offert.links).toEqual([
      { label: 'Offertdirekt i App Store', href: 'https://apps.apple.com/us/app/offertdirekt/id6762245944', external: true },
      {
        label: 'Offertdirekt på Google Play',
        href: 'https://play.google.com/store/apps/details?id=com.offertdirekt.app&hl=sv',
        external: true,
      },
    ]);
  });

  it('maps the color select to a known accent and ignores unknown values', () => {
    const raw = rawProjects.find((item) => item.slug === 'garageexperten')!;
    const withColor = (value: string) =>
      validateProject(mapWordPressProject({ ...raw, meta: { ...raw.meta, project_color: value } })).accent;
    expect(withColor('orange')).toBe('orange');
    expect(withColor(' Beige ')).toBe('beige');
    expect(withColor('#ff0000')).toBeUndefined();
    expect(withColor('')).toBeUndefined();
  });

  it('resolves gallery IDs in editor order and skips IDs without media', () => {
    const raw = rawProjects.find((item) => item.slug === 'garageexperten')!;
    const media = new Map([
      [50, { url: 'https://cms.example.test/a.jpg', alt: 'A', width: 800, height: 600 }],
      [51, { url: 'https://cms.example.test/b.jpg', alt: '', caption: 'Bildtext' }],
    ]);
    const mapped = validateProject(
      mapWordPressProject({ ...raw, meta: { ...raw.meta, project_gallery: ['51', '404', '50'], project_list_image: 'true' } }, media),
    );
    expect(mapped.gallery.map((image) => image.url)).toEqual(['https://cms.example.test/b.jpg', 'https://cms.example.test/a.jpg']);
    expect(mapped.gallery[0]?.caption).toBe('Bildtext');
    expect(mapped.showImageInList).toBe(true);
  });

  it('has an empty gallery and no list image for the real fixtures', () => {
    for (const slug of ['joart-commerce', 'garageexperten', 'offertdirekt']) {
      expect(project(slug)).toMatchObject({ gallery: [], showImageInList: false });
    }
  });

  it('has no image when featured_media is 0', () => {
    expect(project('joart-commerce').image).toBeUndefined();
  });

  it('produces an invalid project (caught by validation) when the category is missing', () => {
    const raw = rawProjects[0]!;
    const withoutTerms = { ...raw, _embedded: { 'wp:term': [] } };
    expect(() => validateProject(mapWordPressProject(withoutTerms))).toThrow(/category/);
  });
});

describe('mapWordPressService', () => {
  it('maps the fixture to a valid Service', () => {
    const service = validateService(mapWordPressService(rawServices[0]!));
    expect(service).toMatchObject({ id: 'wp-service-11', slug: 'headless-commerce', title: 'Headless commerce' });
    expect(service.highlights).toHaveLength(4);
    expect(service.technologies).toEqual(['Medusa.js', 'Next.js', 'Astro', 'Klarna', 'ERP-integrationer']);
  });
});

describe('shared helpers', () => {
  it('decodes named and numeric entities', () => {
    expect(decodeEntities('A &amp; B &#8211; &#x2014; &quot;x&quot; &unknown;')).toBe('A & B – — "x" &unknown;');
  });

  it('turns empty text into undefined', () => {
    expect(optionalText('  ')).toBeUndefined();
    expect(optionalText(' a ')).toBe('a');
  });

  it('only treats "true" as on', () => {
    expect(switcherToBoolean('true')).toBe(true);
    expect(switcherToBoolean('false')).toBe(false);
    expect(switcherToBoolean('')).toBe(false);
  });

  it('sorts repeater rows numerically, not lexically', () => {
    const rows = Object.fromEntries(
      Array.from({ length: 11 }, (_, i) => [`item-${i}`, { text: `row ${i}` }]).reverse(),
    );
    expect(repeaterTexts(rows, 'text')[10]).toBe('row 10');
    expect(repeaterTexts(rows, 'text')[2]).toBe('row 2');
    expect(repeaterRows('')).toEqual([]);
  });

  it('maps a core embedded media object and ignores unknown shapes', () => {
    expect(
      embeddedImage({
        'wp:featuredmedia': [{ source_url: 'https://cms.example.test/a.png', alt_text: 'A &amp; B', media_details: { width: 800, height: 600 } }],
      }),
    ).toEqual({ url: 'https://cms.example.test/a.png', alt: 'A & B', width: 800, height: 600 });
    expect(embeddedImage({ 'wp:featuredmedia': [{ code: 'rest_forbidden' }] })).toBeUndefined();
  });
});

describe('mapWordPressMedia', () => {
  it('maps the real media response', () => {
    const raw = wpMediaSchema.parse(mediaFixture[0]);
    expect(mapWordPressMedia(raw)).toEqual({
      url: 'https://cms.example.test/wp-content/uploads/2026/12/founder-johan-VPiyoI8O.jpg',
      alt: '',
      width: 800,
      height: 800,
    });
  });

  it('turns the caption HTML into plain text', () => {
    const raw = wpMediaSchema.parse({
      ...mediaFixture[0],
      alt_text: 'Kassa &amp; varukorg',
      caption: { rendered: '<p>Ny <em>kassa</em> &#8211; mobil</p>\n' },
    });
    expect(mapWordPressMedia(raw)).toMatchObject({ alt: 'Kassa & varukorg', caption: 'Ny kassa – mobil' });
  });
});

describe('galleryIds', () => {
  it('reads string and number IDs and treats "" as empty', () => {
    expect(galleryIds(['50', 7, 'x', '0'])).toEqual([50, 7]);
    expect(galleryIds('')).toEqual([]);
  });
});
