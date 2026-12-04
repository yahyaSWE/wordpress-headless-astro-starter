import type { Project, Service, SiteSettings } from '@/types/content';
import type { PageSection, ProjectGridSection, ServicesSection } from '@/types/sections';
import type { ContentProvider } from './providers/types';

/**
 * Entries referenced by collection sections, loaded once per page so section
 * components receive plain props and never fetch data.
 */
export interface SectionData {
  settings: SiteSettings;
  services: Service[];
  projects: Project[];
}

/** Loads only the collections the given sections actually need. */
export async function getSectionData(
  provider: ContentProvider,
  sections: PageSection[],
): Promise<SectionData> {
  const needs = (type: PageSection['type']) => sections.some((section) => section.type === type);
  const [settings, services, projects] = await Promise.all([
    provider.getSiteSettings(),
    needs('services') ? provider.getServices() : Promise.resolve([]),
    needs('project-grid') ? provider.getProjects() : Promise.resolve([]),
  ]);
  return { settings, services, projects };
}

/** Services for a section: the listed slugs in order (unknown slugs skipped), or all. */
export function selectServices(section: ServicesSection, services: Service[]): Service[] {
  if (!section.serviceSlugs) return services;
  return section.serviceSlugs
    .map((slug) => services.find((service) => service.slug === slug))
    .filter((service): service is Service => service !== undefined);
}

export function selectProjects(section: ProjectGridSection, projects: Project[]): Project[] {
  const selected = section.selection === 'featured' ? projects.filter((project) => project.featured) : projects;
  return section.limit ? selected.slice(0, section.limit) : selected;
}
