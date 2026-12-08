import type {
  Catalog,
  Configuration,
  FeatureDefinition,
  ProjectType,
  ProjectTypeId,
  SelectedFeature,
  TierId,
} from '../types';

/**
 * Modules sit in numbered slots around the device; the scene decides where
 * each slot is. Lower slots are nearer the screen, so they fill first.
 */
export const SLOT_COUNT = 10;

export function getProjectType(catalog: Catalog, typeId: ProjectTypeId): ProjectType {
  const type = catalog.projectTypes.find((candidate) => candidate.id === typeId);
  if (!type) throw new Error(`Unknown project type: ${typeId}`);
  return type;
}

export function getFeature(type: ProjectType, featureId: string): FeatureDefinition | undefined {
  return type.features.find((feature) => feature.id === featureId);
}

export function createConfiguration(typeId: ProjectTypeId): Configuration {
  return { type: typeId, features: [], design: 'standard', timeline: 'normal' };
}

export function isValidSlot(slot: number): boolean {
  return Number.isInteger(slot) && slot >= 0 && slot < SLOT_COUNT;
}

export function nextFreeSlot(features: SelectedFeature[]): number | undefined {
  for (let slot = 0; slot < SLOT_COUNT; slot++) {
    if (!features.some((feature) => feature.slot === slot)) return slot;
  }
  return undefined;
}

/** The feature plus everything it requires, transitively, in dependency-first order. */
export function withRequirements(type: ProjectType, featureId: string): string[] {
  const ordered: string[] = [];
  const visit = (id: string, path: Set<string>) => {
    if (ordered.includes(id) || path.has(id)) return;
    const feature = getFeature(type, id);
    if (!feature) return;
    const nextPath = new Set(path).add(id);
    for (const required of feature.requires ?? []) visit(required, nextPath);
    ordered.push(id);
  };
  visit(featureId, new Set());
  return ordered;
}

/** The feature plus every selected feature that depends on it, transitively. */
export function withDependents(type: ProjectType, featureId: string, selectedIds: string[]): string[] {
  const result = new Set([featureId]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const id of selectedIds) {
      if (result.has(id)) continue;
      const requires = getFeature(type, id)?.requires ?? [];
      if (requires.some((required) => result.has(required))) {
        result.add(id);
        grew = true;
      }
    }
  }
  return [...result];
}

/** Adds a feature and its requirements; each new module takes the next free slot. */
export function addFeature(catalog: Catalog, config: Configuration, featureId: string): Configuration {
  const type = getProjectType(catalog, config.type);
  const features = [...config.features];
  for (const id of withRequirements(type, featureId)) {
    if (features.some((feature) => feature.id === id)) continue;
    const slot = nextFreeSlot(features);
    if (slot === undefined) break;
    features.push({ id, tier: 'bas', slot });
  }
  return { ...config, features };
}

/** Removes a feature and every selected feature that requires it. */
export function removeFeature(catalog: Catalog, config: Configuration, featureId: string): Configuration {
  const type = getProjectType(catalog, config.type);
  const removed = withDependents(
    type,
    featureId,
    config.features.map((feature) => feature.id),
  );
  return { ...config, features: config.features.filter((feature) => !removed.includes(feature.id)) };
}

export function setTier(config: Configuration, featureId: string, tier: TierId): Configuration {
  return {
    ...config,
    features: config.features.map((feature) => (feature.id === featureId ? { ...feature, tier } : feature)),
  };
}

/** Moves a module to another slot; a module already there swaps places with it. */
export function moveFeature(config: Configuration, featureId: string, slot: number): Configuration {
  const moving = config.features.find((feature) => feature.id === featureId);
  if (!moving || !isValidSlot(slot) || moving.slot === slot) return config;
  return {
    ...config,
    features: config.features.map((feature) => {
      if (feature.id === featureId) return { ...feature, slot };
      if (feature.slot === slot) return { ...feature, slot: moving.slot };
      return feature;
    }),
  };
}

/** Labels of selected features that require the given one (why it cannot be removed alone). */
export function requiredBy(type: ProjectType, featureId: string, selectedIds: string[]): string[] {
  return selectedIds
    .map((id) => getFeature(type, id))
    .filter((feature): feature is FeatureDefinition => Boolean(feature?.requires?.includes(featureId)))
    .map((feature) => feature.label);
}
