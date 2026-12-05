import type { Offer, Project, Service, SiteSettings } from '@/types/content';
import type { OffersSection, PageSection, ProjectGridSection, ServicesSection } from '@/types/sections';
import type { ContentProvider } from './providers/types';

/**
 * Entries referenced by collection sections, loaded once per page so section
 * components receive plain props and never fetch data.
 */
export interface SectionData {
  settings: SiteSettings;
  services: Service[];
  offers: Offer[];
  projects: Project[];
}

/** Loads only the collections the given sections actually need. */
export async function getSectionData(
  provider: ContentProvider,
  sections: PageSection[],
): Promise<SectionData> {
  const needs = (type: PageSection['type']) => sections.some((section) => section.type === type);
  const offers = needs('offers') ? await provider.getOffers() : [];
  // A detailed offer can list the services under it.
  const needsServices = needs('services') || offers.some((offer) => offer.showServices);
  const [settings, services, projects] = await Promise.all([
    provider.getSiteSettings(),
    needsServices ? provider.getServices() : Promise.resolve([]),
    needs('project-grid') ? provider.getProjects() : Promise.resolve([]),
  ]);
  return { settings, services, offers, projects };
}

/** Services for a section: the listed slugs in order (unknown slugs skipped), or all. */
export function selectServices(section: ServicesSection, services: Service[]): Service[] {
  if (!section.serviceSlugs) return services;
  return section.serviceSlugs
    .map((slug) => services.find((service) => service.slug === slug))
    .filter((service): service is Service => service !== undefined);
}

/** Offers for a section: the listed slugs in order (unknown slugs skipped), or all. */
export function selectOffers(section: OffersSection, offers: Offer[]): Offer[] {
  if (!section.offerSlugs) return offers;
  return section.offerSlugs
    .map((slug) => offers.find((offer) => offer.slug === slug))
    .filter((offer): offer is Offer => offer !== undefined);
}

export function selectProjects(section: ProjectGridSection, projects: Project[]): Project[] {
  const selected = section.selection === 'featured' ? projects.filter((project) => project.featured) : projects;
  return section.limit ? selected.slice(0, section.limit) : selected;
}
