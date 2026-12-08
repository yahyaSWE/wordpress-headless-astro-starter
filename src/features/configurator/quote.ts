import { formatSek } from './engine/pricing';
import { getFeature, getProjectType } from './engine/rules';
import type { Catalog, Configuration, PricingResult } from './types';

export interface QuoteRequest {
  name: string;
  email: string;
  company?: string;
  message?: string;
  configuration: Configuration;
  price: PricingResult;
  shareUrl: string;
}

export type QuoteSubmitResult = { status: 'handed-off'; channel: 'mail-client' } | { status: 'failed'; reason: string };

/** Sends a configuration to the owner. Write operations never live on ContentProvider. */
export interface QuoteService {
  submit(request: QuoteRequest): Promise<QuoteSubmitResult>;
}

/** Subject and plain-text body of the e-mail that carries a configuration. */
export function buildQuoteEmail(catalog: Catalog, request: QuoteRequest): { subject: string; body: string } {
  const type = getProjectType(catalog, request.configuration.type);
  const design = catalog.designLevels.find((option) => option.id === request.configuration.design);
  const timeline = catalog.timelines.find((option) => option.id === request.configuration.timeline);
  const features = request.configuration.features.map((selected) => {
    const label = getFeature(type, selected.id)?.label ?? selected.id;
    const tier = catalog.tiers.find((candidate) => candidate.id === selected.tier)?.label ?? selected.tier;
    return `- ${label} (${tier})`;
  });

  const body = [
    `Hej! Jag har byggt ett projekt i konfiguratorn.`,
    '',
    `Typ: ${type.label}`,
    `Design: ${design?.label ?? request.configuration.design}`,
    `Takt: ${timeline?.label ?? request.configuration.timeline}`,
    'Funktioner:',
    ...(features.length > 0 ? features : ['- Inga tillval']),
    '',
    `Uppskattat pris: ${formatSek(request.price.range.min)} – ${formatSek(request.price.range.max)} exkl. moms`,
    `Uppskattad tid: ${request.price.weeks.min}–${request.price.weeks.max} veckor`,
    `Prisversion: ${request.price.pricingVersion}${catalog.isDemo ? ' (exempelpriser)' : ''}`,
    '',
    `Öppna konfigurationen: ${request.shareUrl}`,
    '',
    ...(request.message ? [request.message, ''] : []),
    request.name,
    ...(request.company ? [request.company] : []),
    request.email,
  ].join('\n');

  return { subject: `Projektförfrågan: ${type.label} – ${request.name}`, body };
}

export function buildMailtoUrl(recipient: string, subject: string, body: string): string {
  // encodeURIComponent, not URLSearchParams: mail clients expect %20, not "+".
  return `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/**
 * Static-site implementation: opens the visitor's e-mail program with the
 * request filled in, addressed to the owner. Nothing is stored or sent by us.
 * A server-side implementation (WordPress endpoint) can replace it later
 * behind the same interface.
 */
export function createMailtoQuoteService(catalog: Catalog, recipient: string, open: (url: string) => void): QuoteService {
  return {
    async submit(request) {
      try {
        const { subject, body } = buildQuoteEmail(catalog, request);
        open(buildMailtoUrl(recipient, subject, body));
        return { status: 'handed-off', channel: 'mail-client' };
      } catch (error) {
        return { status: 'failed', reason: error instanceof Error ? error.message : 'Okänt fel' };
      }
    },
  };
}
