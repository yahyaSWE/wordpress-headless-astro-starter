import { z } from 'zod';
import { addFeature, createConfiguration, getProjectType, isValidSlot, nextFreeSlot } from './engine/rules';
import type { Catalog, Configuration, ProjectTypeId, SelectedFeature, TierId } from './types';

/** Query parameter that carries a shared configuration. */
export const SHARE_PARAM = 'k';

const TIER_CODES: Record<TierId, string> = { bas: 'b', pro: 'p', enterprise: 'e' };
const TIER_BY_CODE = Object.fromEntries(Object.entries(TIER_CODES).map(([tier, code]) => [code, tier])) as Record<string, TierId>;

/**
 * Compact encoding that needs no escaping in a URL:
 * `<type>.<design>.<timeline>.<id>*<tier><slot>_<id>*<tier><slot>`, with the
 * slot as one digit. Example: `website.custom.normal.cms*p0_shop*b1`.
 */
export function encodeConfiguration(config: Configuration): string {
  const features = config.features.map((f) => `${f.id}*${TIER_CODES[f.tier]}${f.slot}`).join('_');
  return [config.type, config.design, config.timeline, features].join('.');
}

const FEATURE_PATTERN = /^([a-z0-9]{1,40})\*([bpe])(\d)$/;

const shareSchema = z.object({
  type: z.enum(['website', 'app', 'system']),
  design: z.enum(['standard', 'custom', 'premium']),
  timeline: z.enum(['normal', 'fast']),
  features: z.array(z.object({ id: z.string(), tier: z.enum(['b', 'p', 'e']), slot: z.number().int() })).max(64),
});

/**
 * Parses a shared configuration. Untrusted input: unknown or malformed
 * features are dropped, requirements are added back and positions must be
 * valid and free. Returns undefined when the value cannot be read at all.
 */
export function decodeConfiguration(catalog: Catalog, value: string): Configuration | undefined {
  if (value.length > 2_000) return undefined;
  const [type, design, timeline, featureList = '', ...rest] = value.split('.');
  if (rest.length > 0) return undefined;
  const parsed = shareSchema.safeParse({
    type,
    design,
    timeline,
    features: featureList.split('_').flatMap((entry) => {
      const match = FEATURE_PATTERN.exec(entry);
      if (!match) return [];
      const [, id, tier, slot] = match;
      return [{ id, tier, slot: Number(slot) }];
    }),
  });
  if (!parsed.success) return undefined;

  const typeId: ProjectTypeId = parsed.data.type;
  const projectType = getProjectType(catalog, typeId);
  let config: Configuration = { ...createConfiguration(typeId), design: parsed.data.design, timeline: parsed.data.timeline };

  for (const entry of parsed.data.features) {
    if (!projectType.features.some((feature) => feature.id === entry.id)) continue;
    config = addFeature(catalog, config, entry.id);
  }
  // Place modules where the link says, on valid free slots; the rest take the next free one.
  const placed: SelectedFeature[] = [];
  const unplaced: SelectedFeature[] = [];
  for (const feature of config.features) {
    const entry = parsed.data.features.find((candidate) => candidate.id === feature.id);
    const tier = (entry && TIER_BY_CODE[entry.tier]) ?? 'bas';
    const slot = entry?.slot;
    const taken = slot !== undefined && placed.some((other) => other.slot === slot);
    if (slot !== undefined && isValidSlot(slot) && !taken) placed.push({ id: feature.id, tier, slot });
    else unplaced.push({ ...feature, tier });
  }
  for (const feature of unplaced) {
    const slot = nextFreeSlot(placed);
    if (slot !== undefined) placed.push({ ...feature, slot });
  }
  // Keep the order of the selection (it is the order of the price lines).
  config.features = config.features.flatMap((feature) => placed.filter((p) => p.id === feature.id));
  return config;
}

/** Absolute link that opens the configurator with this configuration. */
export function shareUrl(pageUrl: string, config: Configuration): string {
  const url = new URL(pageUrl);
  url.search = new URLSearchParams({ [SHARE_PARAM]: encodeConfiguration(config) }).toString();
  url.hash = '';
  return url.href;
}
