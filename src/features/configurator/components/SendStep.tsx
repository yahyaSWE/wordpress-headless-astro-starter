import { useMemo, useState, type SubmitEvent } from 'react';
import { formatSek } from '../engine/pricing';
import { getFeature, getProjectType } from '../engine/rules';
import { buildQuoteEmail, createMailtoQuoteService, type QuoteRequest } from '../quote';
import { shareUrl } from '../share';
import type { Catalog, Configuration, PricingResult } from '../types';

interface Props {
  catalog: Catalog;
  config: Configuration;
  price: PricingResult;
  recipientEmail?: string;
}

const inputClass =
  'min-h-12 w-full rounded-control border border-border-control bg-surface px-3.5 py-2.5 text-body text-foreground placeholder:text-muted focus-visible:border-primary';

export function SendStep({ catalog, config, price, recipientEmail }: Props) {
  const link = useMemo(() => shareUrl(window.location.href, config), [config]);
  const [copied, setCopied] = useState<'link' | 'mail' | null>(null);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [lastRequest, setLastRequest] = useState<QuoteRequest | null>(null);

  const type = getProjectType(catalog, config.type);
  const design = catalog.designLevels.find((option) => option.id === config.design);
  const timeline = catalog.timelines.find((option) => option.id === config.timeline);

  const copy = async (text: string, what: 'link' | 'mail') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(what);
      window.setTimeout(() => setCopied(null), 2500);
    } catch {
      setError('Kunde inte kopiera automatiskt. Markera texten och kopiera den själv.');
    }
  };

  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!recipientEmail) return;
    const data = new FormData(event.currentTarget);
    const text = (name: string) => String(data.get(name) ?? '').trim();
    const request: QuoteRequest = {
      name: text('name'),
      email: text('email'),
      company: text('company') || undefined,
      message: text('message') || undefined,
      configuration: config,
      price,
      shareUrl: link,
    };
    const service = createMailtoQuoteService(catalog, recipientEmail, (url) => window.location.assign(url));
    const result = await service.submit(request);
    if (result.status === 'failed') {
      setError(`Något gick fel: ${result.reason}`);
      return;
    }
    setError('');
    setLastRequest(request);
    setSent(true);
  };

  return (
    <section aria-labelledby="steg-skicka" className="flex flex-col gap-10">
      <div className="flex flex-col gap-2">
        <h2 id="steg-skicka" className="text-title">
          Dela eller skicka
        </h2>
        <p className="text-body text-muted">Kontrollera sammanställningen och skicka den till mig, så hör jag av mig.</p>
      </div>

      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 border-t-2 border-foreground pt-4 text-body">
        <dt className="text-muted">Typ</dt>
        <dd className="font-semibold">{type.label}</dd>
        <dt className="text-muted">Funktioner</dt>
        <dd className="font-semibold">
          {config.features.length > 0
            ? config.features
                .map((selected) => {
                  const tier = catalog.tiers.find((candidate) => candidate.id === selected.tier);
                  return `${getFeature(type, selected.id)?.label ?? selected.id}${tier && tier.id !== 'bas' ? ` (${tier.label})` : ''}`;
                })
                .join(', ')
            : 'Inga tillval'}
        </dd>
        <dt className="text-muted">Design</dt>
        <dd className="font-semibold">{design?.label}</dd>
        <dt className="text-muted">Takt</dt>
        <dd className="font-semibold">{timeline?.label}</dd>
        <dt className="text-muted">Pris</dt>
        <dd className="font-semibold tabular-nums">
          {formatSek(price.range.min)} – {formatSek(price.range.max)}
        </dd>
      </dl>

      <div className="flex flex-col gap-3">
        <h3 className="text-[1.375rem] font-bold">Dela konfigurationen</h3>
        <p className="text-meta text-secondary-text">Länken öppnar exakt den här modellen, med block, nivåer och placering.</p>
        <div className="flex flex-wrap gap-2">
          <label htmlFor="dela-lank" className="sr-only">
            Länk till konfigurationen
          </label>
          <input id="dela-lank" readOnly value={link} onFocus={(event) => event.currentTarget.select()} className={`${inputClass} min-w-0 flex-1 text-meta`} />
          <button
            type="button"
            onClick={() => void copy(link, 'link')}
            className="press min-h-12 rounded-control bg-surface-inverse px-5 text-meta font-semibold text-inverse transition-colors hover:bg-primary"
          >
            {copied === 'link' ? 'Kopierad' : 'Kopiera länk'}
          </button>
        </div>
      </div>

      {recipientEmail ? (
        <form onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
          <h3 className="text-[1.375rem] font-bold">Skicka till mig</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 text-meta font-semibold">
              Namn
              <input name="name" required autoComplete="name" maxLength={100} className={inputClass} />
            </label>
            <label className="flex flex-col gap-1.5 text-meta font-semibold">
              E-post
              <input name="email" type="email" required autoComplete="email" maxLength={200} className={inputClass} />
            </label>
          </div>
          <label className="flex flex-col gap-1.5 text-meta font-semibold">
            Företag <span className="font-normal text-muted">(valfritt)</span>
            <input name="company" autoComplete="organization" maxLength={100} className={inputClass} />
          </label>
          <label className="flex flex-col gap-1.5 text-meta font-semibold">
            Meddelande <span className="font-normal text-muted">(valfritt)</span>
            <textarea name="message" rows={4} maxLength={800} className={`${inputClass} resize-y`} />
          </label>
          <p className="text-meta text-muted">
            Ditt e-postprogram öppnas med allt ifyllt till {recipientEmail}. Inget sparas på sajten.
          </p>
          <div>
            <button
              type="submit"
              className="press inline-flex min-h-14 items-center rounded-lg bg-primary px-7 text-body font-semibold text-on-primary transition-colors hover:bg-primary-hover"
            >
              Skicka konfigurationen
            </button>
          </div>
          <div role="status" aria-live="polite" className="text-meta">
            {sent && lastRequest && (
              <div className="flex flex-col gap-2 rounded-lg bg-secondary p-4 text-on-secondary">
                <p className="font-semibold">Mejlet är förberett i ditt e-postprogram. Tryck på skicka där.</p>
                <p>
                  Öppnades inget?{' '}
                  <button
                    type="button"
                    onClick={() => void copy(`${buildQuoteEmail(catalog, lastRequest).body}`, 'mail')}
                    className="font-semibold underline underline-offset-4"
                  >
                    {copied === 'mail' ? 'Texten är kopierad' : 'Kopiera texten'}
                  </button>{' '}
                  och mejla den till {recipientEmail}.
                </p>
              </div>
            )}
            {error && <p className="text-foreground">{error}</p>}
          </div>
        </form>
      ) : (
        error && <p className="text-meta">{error}</p>
      )}
    </section>
  );
}
