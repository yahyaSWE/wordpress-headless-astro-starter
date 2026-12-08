import { applyFactor, formatSek } from '../engine/pricing';
import { getFeature } from '../engine/rules';
import type { Catalog, ChoiceOption, Configuration, DesignLevelId, ProjectType, ProjectTypeId, TierId, TimelineId } from '../types';

const optionCard =
  'press flex w-full flex-col items-start gap-1 rounded-lg border-2 bg-surface p-5 text-left transition-colors hover:border-foreground';

function StepHeading({ id, title, text }: { id: string; title: string; text: string }) {
  return (
    <div className="mb-6 flex flex-col gap-2">
      <h2 id={id} className="text-title">
        {title}
      </h2>
      <p className="text-body text-muted">{text}</p>
    </div>
  );
}

export function TypeStep({
  catalog,
  selected,
  onChoose,
}: {
  catalog: Catalog;
  selected: ProjectTypeId | undefined;
  onChoose: (type: ProjectTypeId) => void;
}) {
  return (
    <section aria-labelledby="steg-typ">
      <StepHeading id="steg-typ" title="Vad vill du bygga?" text="Välj en grund. Du kan byta senare, men då nollställs funktionerna." />
      <div className="grid gap-3">
        {catalog.projectTypes.map((type) => (
          <button
            key={type.id}
            type="button"
            aria-pressed={selected === type.id}
            onClick={() => onChoose(type.id)}
            className={`${optionCard} ${selected === type.id ? 'border-primary' : 'border-border'}`}
          >
            <span className="flex w-full flex-wrap items-baseline justify-between gap-x-4">
              <span className="text-[1.375rem] font-bold">{type.label}</span>
              <span className="text-meta text-muted">från {formatSek(type.basePrice)}</span>
            </span>
            <span className="text-body text-secondary-text">{type.description}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

export function TierPicker({
  catalog,
  value,
  onChange,
  label,
  inverse = false,
}: {
  catalog: Catalog;
  value: TierId;
  onChange: (tier: TierId) => void;
  label: string;
  inverse?: boolean;
}) {
  return (
    <div role="group" aria-label={`Nivå för ${label}`} className="flex flex-wrap gap-1.5">
      {catalog.tiers.map((tier) => (
        <button
          key={tier.id}
          type="button"
          aria-pressed={value === tier.id}
          title={tier.description}
          onClick={() => onChange(tier.id)}
          className={
            inverse
              ? 'press min-h-11 rounded-control px-3.5 text-meta font-semibold text-inverse ring-1 ring-border-inverse transition-colors hover:ring-inverse aria-pressed:bg-marker aria-pressed:text-on-marker aria-pressed:ring-marker'
              : 'press min-h-11 rounded-control px-3.5 text-meta font-semibold text-foreground ring-1 ring-border-control transition-colors hover:ring-foreground aria-pressed:bg-surface-inverse aria-pressed:text-inverse aria-pressed:ring-surface-inverse'
          }
        >
          {tier.label}
        </button>
      ))}
    </div>
  );
}

export function FeatureStep({
  catalog,
  projectType,
  config,
  selectedId,
  onToggle,
  onTier,
  onSelect,
}: {
  catalog: Catalog;
  projectType: ProjectType;
  config: Configuration;
  selectedId: string | null;
  onToggle: (id: string) => void;
  onTier: (id: string, tier: TierId) => void;
  onSelect: (id: string | null) => void;
}) {
  return (
    <section aria-labelledby="steg-funktioner">
      <StepHeading
        id="steg-funktioner"
        title={`Funktioner för ${projectType.label.toLowerCase()}`}
        text="Varje funktion syns på skärmen och kopplas in som en modul. Högre nivå ger mer innehåll och en tjockare koppling. Vissa funktioner kräver andra, och de läggs till automatiskt."
      />
      <ul className="flex flex-col gap-2.5">
        {projectType.features.map((feature) => {
          const selected = config.features.find((item) => item.id === feature.id);
          const tier = selected && catalog.tiers.find((candidate) => candidate.id === selected.tier);
          const requires = (feature.requires ?? []).map((id) => getFeature(projectType, id)?.label ?? id);
          return (
            <li
              key={feature.id}
              className={`rounded-lg border-2 bg-surface transition-colors ${
                selected ? (selectedId === feature.id ? 'border-primary' : 'border-foreground') : 'border-border'
              }`}
            >
              <div className="flex items-start gap-4 p-4">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={Boolean(selected)}
                  onClick={() => onToggle(feature.id)}
                  className="press flex min-w-0 flex-1 items-start gap-3.5 text-left"
                >
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-sm border-2 text-[0.875rem] font-bold ${
                      selected ? 'border-primary bg-primary text-on-primary' : 'border-border-control bg-surface'
                    }`}
                  >
                    {selected ? '✓' : ''}
                  </span>
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="flex flex-wrap items-center gap-x-2.5">
                      <span
                        aria-hidden="true"
                        className="inline-block size-3 rounded-[3px]"
                        style={{ background: `var(--case-${feature.color})` }}
                      />
                      <span className="text-body-lg font-semibold">{feature.label}</span>
                    </span>
                    <span className="text-meta text-secondary-text">{feature.description}</span>
                    {requires.length > 0 && <span className="text-[0.875rem] text-muted">Kräver {requires.join(' och ')}</span>}
                  </span>
                </button>
                <span className="shrink-0 pt-0.5 text-right text-meta font-semibold tabular-nums">
                  {formatSek(tier ? applyFactor(feature.basePrice, tier.priceFactorBp) : feature.basePrice)}
                </span>
              </div>
              {selected && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3">
                  <TierPicker catalog={catalog} value={selected.tier} label={feature.label} onChange={(next) => onTier(feature.id, next)} />
                  <button
                    type="button"
                    onClick={() => onSelect(selectedId === feature.id ? null : feature.id)}
                    className="min-h-11 px-2 text-meta font-semibold text-primary underline-offset-4 hover:underline"
                  >
                    {selectedId === feature.id ? 'Avmarkera i 3D' : 'Visa i 3D'}
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function ChoiceGroup<Id extends string>({
  legend,
  options,
  value,
  onChange,
  name,
}: {
  legend: string;
  options: ChoiceOption<Id>[];
  value: Id;
  onChange: (id: Id) => void;
  name: string;
}) {
  const percent = (bp: number) => {
    const diff = Math.round((bp - 10_000) / 100);
    return diff === 0 ? 'Ingår' : `${diff > 0 ? '+' : ''}${diff} %`;
  };
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-3 text-[1.375rem] font-bold">{legend}</legend>
      {options.map((option) => (
        <label
          key={option.id}
          className={`flex cursor-pointer items-start gap-3.5 rounded-lg border-2 bg-surface p-4 transition-colors hover:border-foreground has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-focus ${
            value === option.id ? 'border-primary' : 'border-border'
          }`}
        >
          <input
            type="radio"
            name={name}
            value={option.id}
            checked={value === option.id}
            onChange={() => onChange(option.id)}
            className="mt-1 size-5 shrink-0 accent-primary"
          />
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="text-body-lg font-semibold">{option.label}</span>
            <span className="text-meta text-secondary-text">{option.description}</span>
          </span>
          <span className="shrink-0 text-meta font-semibold tabular-nums">{percent(option.priceFactorBp)}</span>
        </label>
      ))}
    </fieldset>
  );
}

export function OptionsStep({
  catalog,
  config,
  onDesign,
  onTimeline,
}: {
  catalog: Catalog;
  config: Configuration;
  onDesign: (id: DesignLevelId) => void;
  onTimeline: (id: TimelineId) => void;
}) {
  return (
    <section aria-labelledby="steg-design" className="flex flex-col gap-10">
      <StepHeading id="steg-design" title="Design och tid" text="Påslagen räknas på hela projektet. Snabbspår kortar tiden men kostar mer." />
      <ChoiceGroup legend="Designnivå" name="design" options={catalog.designLevels} value={config.design} onChange={onDesign} />
      <ChoiceGroup legend="Takt" name="timeline" options={catalog.timelines} value={config.timeline} onChange={onTimeline} />
    </section>
  );
}
