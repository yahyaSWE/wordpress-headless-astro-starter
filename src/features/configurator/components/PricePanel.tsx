import { formatSek } from '../engine/pricing';
import type { Catalog, PricingResult } from '../types';

/** Live price: indicative range, time estimate and a breakdown. */
export function PricePanel({ catalog, price }: { catalog: Catalog; price: PricingResult | undefined }) {
  return (
    <section aria-labelledby="pris-rubrik" className="rounded-lg bg-surface-inverse p-6 text-inverse">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 id="pris-rubrik" className="text-meta font-medium text-inverse-muted">
          Uppskattat pris {catalog.isDemo && <span className="ml-1 rounded-sm bg-marker px-1.5 py-0.5 text-[0.8125rem] font-bold text-on-marker">Exempelpriser</span>}
        </h2>
        {price && (
          <p className="text-meta text-inverse-muted">
            Tid: <span className="font-semibold text-inverse">{price.weeks.min}–{price.weeks.max} veckor</span>
          </p>
        )}
      </div>

      <p aria-live="polite" className="mt-2 text-title-lg font-bold tabular-nums">
        {price ? `${formatSek(price.range.min)} – ${formatSek(price.range.max)}` : 'Välj typ av projekt'}
      </p>
      <p className="mt-1 text-meta text-inverse-subtle">Exkl. moms. Vägledande, slutpriset sätts efter ett samtal.</p>

      {price && (
        <details className="group mt-4 border-t border-border-inverse pt-3">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between text-meta font-semibold text-inverse-link [&::-webkit-details-marker]:hidden">
            Visa uträkningen
            <span aria-hidden="true" className="transition-transform group-open:rotate-45">
              +
            </span>
          </summary>
          <table className="mt-2 w-full text-meta">
            <caption className="sr-only">Prisuppdelning</caption>
            <tbody>
              {price.lines.map((line) => (
                <tr key={line.id} className="border-b border-border-inverse-subtle">
                  <th scope="row" className="py-2 pr-4 text-left font-normal text-inverse-muted">
                    {line.label}
                    {line.tier && <span className="text-inverse-subtle"> · {line.tier}</span>}
                  </th>
                  <td className="py-2 text-right tabular-nums">{formatSek(line.amount)}</td>
                </tr>
              ))}
              {price.adjustments.map((adjustment) => (
                <tr key={adjustment.id} className="border-b border-border-inverse-subtle">
                  <th scope="row" className="py-2 pr-4 text-left font-normal text-inverse-muted">
                    {adjustment.label}
                  </th>
                  <td className="py-2 text-right tabular-nums">+{formatSek(adjustment.amount)}</td>
                </tr>
              ))}
              <tr>
                <th scope="row" className="pt-3 pr-4 text-left font-semibold">
                  Beräknat
                </th>
                <td className="pt-3 text-right font-semibold tabular-nums">{formatSek(price.total)}</td>
              </tr>
            </tbody>
          </table>
          <p className="mt-3 text-[0.8125rem] text-inverse-subtle">
            Intervallet är −10 % till +15 % av det beräknade priset. Prisversion {price.pricingVersion}.
          </p>
        </details>
      )}
    </section>
  );
}
