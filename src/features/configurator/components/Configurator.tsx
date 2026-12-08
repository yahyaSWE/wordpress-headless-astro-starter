import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { calculatePrice } from '../engine/pricing';
import {
  addFeature,
  createConfiguration,
  getFeature,
  getProjectType,
  moveFeature,
  removeFeature,
  setTier,
  withDependents,
  withRequirements,
} from '../engine/rules';
import type { SceneFeature } from '../scene/ProjectScene';
import { decodeConfiguration, encodeConfiguration, SHARE_PARAM } from '../share';
import type { Catalog, Configuration, ProjectTypeId, TierId } from '../types';
import { BlockToolbar } from './BlockToolbar';
import { PricePanel } from './PricePanel';
import { FeatureStep, OptionsStep, TypeStep } from './Steps';
import { SendStep } from './SendStep';

const Scene3D = lazy(() => import('./Scene3D'));

const STEPS = ['Typ', 'Funktioner', 'Design och tid', 'Skicka'] as const;

interface Props {
  catalog: Catalog;
  /** Owner's e-mail address; without it the send step only offers the share link. */
  recipientEmail?: string;
}

export default function Configurator({ catalog, recipientEmail }: Props) {
  const [config, setConfig] = useState<Configuration | null>(null);
  const [step, setStep] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const [mounted, setMounted] = useState(false);

  // A shared link (?k=…) restores the configuration. Read after hydration.
  useEffect(() => {
    setMounted(true);
    const shared = new URLSearchParams(window.location.search).get(SHARE_PARAM);
    const restored = shared ? decodeConfiguration(catalog, shared) : undefined;
    if (restored) {
      setConfig(restored);
      setStep(1);
      setNotice('Konfigurationen från länken är laddad.');
    }
  }, [catalog]);

  // The address bar always holds the current configuration, so it can be copied as is.
  useEffect(() => {
    if (!mounted) return;
    const url = new URL(window.location.href);
    if (config) url.searchParams.set(SHARE_PARAM, encodeConfiguration(config));
    else url.searchParams.delete(SHARE_PARAM);
    window.history.replaceState(null, '', url);
  }, [config, mounted]);

  const projectType = config ? getProjectType(catalog, config.type) : undefined;
  const price = useMemo(() => (config ? calculatePrice(catalog, config) : undefined), [catalog, config]);

  const sceneFeatures = useMemo<SceneFeature[]>(() => {
    if (!config || !projectType) return [];
    return config.features.flatMap((selected) => {
      const feature = getFeature(projectType, selected.id);
      const tier = catalog.tiers.find((candidate) => candidate.id === selected.tier);
      if (!feature || !tier) return [];
      return [{ id: feature.id, label: feature.label, tier: tier.id, tierLabel: tier.label, color: feature.color, slot: selected.slot }];
    });
  }, [catalog, config, projectType]);

  const chooseType = (typeId: ProjectTypeId) => {
    if (config?.type === typeId) {
      setStep(1);
      return;
    }
    const had = config?.features.length ?? 0;
    setConfig((current) => ({ ...createConfiguration(typeId), design: current?.design ?? 'standard', timeline: current?.timeline ?? 'normal' }));
    setSelectedId(null);
    setNotice(had > 0 ? 'Ny projekttyp: funktionerna är nollställda.' : '');
    setStep(1);
  };

  const toggleFeature = (featureId: string) => {
    if (!config || !projectType) return;
    const label = (id: string) => getFeature(projectType, id)?.label ?? id;
    const selectedIds = config.features.map((feature) => feature.id);
    if (selectedIds.includes(featureId)) {
      const removed = withDependents(projectType, featureId, selectedIds).filter((id) => id !== featureId);
      setConfig(removeFeature(catalog, config, featureId));
      if (selectedId && (selectedId === featureId || removed.includes(selectedId))) setSelectedId(null);
      setNotice(
        removed.length > 0
          ? `${label(featureId)} togs bort, och även ${joinLabels(removed.map(label))} som kräver det.`
          : `${label(featureId)} togs bort.`,
      );
    } else {
      const added = withRequirements(projectType, featureId).filter((id) => id !== featureId && !selectedIds.includes(id));
      setConfig(addFeature(catalog, config, featureId));
      setSelectedId(featureId);
      setNotice(
        added.length > 0
          ? `${label(featureId)} lades till, tillsammans med ${joinLabels(added.map(label))} som krävs.`
          : `${label(featureId)} lades till.`,
      );
    }
  };

  const changeTier = (featureId: string, tier: TierId) => {
    setConfig((current) => (current ? setTier(current, featureId, tier) : current));
  };

  const handleMove = useCallback((featureId: string, slot: number) => {
    setConfig((current) => (current ? moveFeature(current, featureId, slot) : current));
  }, []);

  const handleSelect = useCallback((featureId: string | null) => setSelectedId(featureId), []);

  const selectedFeature = config?.features.find((feature) => feature.id === selectedId);
  const selectedDefinition = selectedFeature && projectType ? getFeature(projectType, selectedFeature.id) : undefined;

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-12">
      <div className="flex min-w-0 flex-col gap-8">
        <nav aria-label="Steg i konfiguratorn">
          <ol className="flex flex-wrap gap-2">
            {STEPS.map((label, index) => {
              const enabled = index === 0 || Boolean(config);
              return (
                <li key={label}>
                  <button
                    type="button"
                    disabled={!enabled}
                    aria-current={step === index ? 'step' : undefined}
                    onClick={() => setStep(index)}
                    className="press inline-flex min-h-11 items-center gap-2 rounded-control border border-border-control bg-surface px-4 text-meta font-semibold text-foreground transition-colors hover:border-foreground disabled:cursor-not-allowed disabled:opacity-45 aria-[current=step]:border-foreground aria-[current=step]:bg-surface-inverse aria-[current=step]:text-inverse"
                  >
                    <span aria-hidden="true" className="tabular-nums opacity-70">
                      {index + 1}
                    </span>
                    {label}
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        <div>
          {step === 0 && <TypeStep catalog={catalog} selected={config?.type} onChoose={chooseType} />}
          {step === 1 && config && projectType && (
            <FeatureStep
              catalog={catalog}
              projectType={projectType}
              config={config}
              selectedId={selectedId}
              onToggle={toggleFeature}
              onTier={changeTier}
              onSelect={setSelectedId}
            />
          )}
          {step === 2 && config && (
            <OptionsStep
              catalog={catalog}
              config={config}
              onDesign={(design) => setConfig({ ...config, design })}
              onTimeline={(timeline) => setConfig({ ...config, timeline })}
            />
          )}
          {step === 3 && config && price && (
            <SendStep catalog={catalog} config={config} price={price} recipientEmail={recipientEmail} />
          )}
        </div>

        <p role="status" aria-live="polite" className="min-h-[1.55em] text-meta text-muted">
          {notice}
        </p>

        {config && (
          <div className="flex flex-wrap items-center gap-3 border-t border-border pt-6">
            {step > 0 && (
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                className="press inline-flex min-h-14 items-center rounded-lg px-5 text-body font-semibold text-foreground hover:bg-surface-muted"
              >
                Tillbaka
              </button>
            )}
            {step < STEPS.length - 1 && (
              <button
                type="button"
                onClick={() => setStep(step + 1)}
                className="press inline-flex min-h-14 items-center rounded-lg bg-primary px-7 text-body font-semibold text-on-primary transition-colors hover:bg-primary-hover"
              >
                Nästa: {STEPS[step + 1]}
              </button>
            )}
          </div>
        )}
      </div>

      {/* On small screens the model comes first, so changes are seen where they are made. */}
      <div className="flex min-w-0 flex-col gap-4 max-lg:order-first lg:sticky lg:top-6">
        <div className="relative aspect-[4/3.4] overflow-hidden rounded-lg border border-border bg-secondary sm:aspect-[4/3]">
          <div
            role="img"
            aria-label={
              config && projectType
                ? `3D-modell: ${projectType.id === 'app' ? 'en mobil' : 'en datorskärm'} som visar ${sceneFeatures.length} funktioner, kopplade med sladdar: ${sceneFeatures.map((f) => `${f.label} (${f.tierLabel})`).join(', ') || 'inga'}.`
                : '3D-modell, tom tills du väljer typ av projekt.'
            }
            className="absolute inset-0"
          >
            {mounted && (
              <Suspense fallback={<SceneLoading />}>
                <Scene3D type={config?.type ?? null} features={sceneFeatures} selectedId={selectedId} onSelect={handleSelect} onMove={handleMove} />
              </Suspense>
            )}
            {!mounted && <SceneLoading />}
          </div>

          <p className="pointer-events-none absolute top-3 left-3 max-w-[80%] rounded-control bg-surface/85 px-3 py-1.5 text-[0.8125rem] leading-snug text-secondary-text backdrop-blur-sm">
            {config ? 'Klicka på skärmen eller en modul för att välja. Dra en modul för att flytta den.' : 'Välj typ av projekt för att börja bygga.'}
          </p>
        </div>

        {selectedFeature && selectedDefinition && (
          <BlockToolbar
            catalog={catalog}
            label={selectedDefinition.label}
            tier={selectedFeature.tier}
            onTier={(tier) => changeTier(selectedFeature.id, tier)}
            onRemove={() => toggleFeature(selectedFeature.id)}
            onClose={() => setSelectedId(null)}
          />
        )}

        <PricePanel catalog={catalog} price={price} />
      </div>
    </div>
  );
}

function SceneLoading() {
  return <div className="flex h-full items-center justify-center text-meta text-muted">Laddar 3D-vyn …</div>;
}

function joinLabels(labels: string[]): string {
  if (labels.length <= 1) return labels.join('');
  return `${labels.slice(0, -1).join(', ')} och ${labels.at(-1)}`;
}
