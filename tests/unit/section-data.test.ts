import { describe, expect, it, vi } from 'vitest';
import { getSectionData, selectProjects, selectServices } from '@/content/section-data';
import { MockContentProvider } from '@/content/providers/mock.provider';
import type { Project, Service } from '@/types/content';
import type { PageSection } from '@/types/sections';

const project = (slug: string, featured: boolean): Project => ({
  id: slug,
  slug,
  title: slug,
  summary: 's',
  category: { slug: 'c', label: 'C' },
  tags: [],
  highlights: [],
  links: [],
  gallery: [],
  showImageInList: false,
  featured,
  order: 0,
  seo: {},
});

const service = (slug: string): Service => ({ id: slug, slug, title: slug, summary: 's', highlights: [], technologies: [] });

describe('getSectionData', () => {
  it('only loads collections that the sections need', async () => {
    const provider = new MockContentProvider();
    const getProjects = vi.spyOn(provider, 'getProjects');
    const getServices = vi.spyOn(provider, 'getServices');
    const sections: PageSection[] = [{ id: 'hero', type: 'hero', title: 'Hej' }];

    const data = await getSectionData(provider, sections);

    expect(getProjects).not.toHaveBeenCalled();
    expect(getServices).not.toHaveBeenCalled();
    expect(data.projects).toEqual([]);
    expect(data.settings.companyName).toBeTruthy();
  });
});

describe('selectProjects', () => {
  const projects = [project('a', true), project('b', false), project('c', true), project('d', true)];

  it('filters featured projects and applies the limit', () => {
    const selected = selectProjects({ id: 'p', type: 'project-grid', selection: 'featured', limit: 2 }, projects);
    expect(selected.map((p) => p.slug)).toEqual(['a', 'c']);
  });

  it('returns all projects for selection "all"', () => {
    expect(selectProjects({ id: 'p', type: 'project-grid', selection: 'all' }, projects)).toHaveLength(4);
  });
});

describe('selectServices', () => {
  const services = [service('a'), service('b'), service('c')];

  it('returns all services when no slugs are given', () => {
    expect(selectServices({ id: 's', type: 'services' }, services)).toHaveLength(3);
  });

  it('keeps the listed order and skips unknown slugs', () => {
    const selected = selectServices({ id: 's', type: 'services', serviceSlugs: ['c', 'x', 'a'] }, services);
    expect(selected.map((s) => s.slug)).toEqual(['c', 'a']);
  });
});
