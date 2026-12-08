import type { Catalog, ChoiceOption, Configuration, PriceAdjustment, PriceLine, PricingResult } from '../types';
import { getFeature, getProjectType } from './rules';

const BASIS = 10_000;
/** Ranges are shown in whole thousands of kronor (100 000 öre). */
const RANGE_STEP = 100_000;
const RANGE_LOW_BP = 9_000;
const RANGE_HIGH_BP = 11_500;

/**
 * Applies a basis-point factor to an amount in öre.
 * Rounding rule: half up to the nearest öre (amounts are never negative).
 */
export function applyFactor(amount: number, factorBp: number): number {
  return Math.round((amount * factorBp) / BASIS);
}

function findOption<Id extends string>(options: ChoiceOption<Id>[], id: Id): ChoiceOption<Id> {
  const option = options.find((candidate) => candidate.id === id);
  if (!option) throw new Error(`Unknown option: ${id}`);
  return option;
}

/**
 * Indicative price for a configuration. Pure: same input, same result.
 * Lines are rounded one by one, then design level and timeline are applied
 * to the subtotal in that order.
 */
export function calculatePrice(catalog: Catalog, config: Configuration): PricingResult {
  const type = getProjectType(catalog, config.type);
  const lines: PriceLine[] = [{ id: 'base', label: `Grund: ${type.label.toLowerCase()}`, amount: type.basePrice }];
  let rawWeeks = type.weeks;

  for (const selected of config.features) {
    const feature = getFeature(type, selected.id);
    const tier = catalog.tiers.find((candidate) => candidate.id === selected.tier);
    if (!feature || !tier) continue;
    lines.push({ id: feature.id, label: feature.label, tier: tier.label, amount: applyFactor(feature.basePrice, tier.priceFactorBp) });
    rawWeeks += (feature.weeks * tier.weeksFactorBp) / BASIS;
  }

  const subtotal = lines.reduce((sum, line) => sum + line.amount, 0);
  const design = findOption(catalog.designLevels, config.design);
  const timeline = findOption(catalog.timelines, config.timeline);

  const adjustments: PriceAdjustment[] = [];
  const afterDesign = applyFactor(subtotal, design.priceFactorBp);
  if (afterDesign !== subtotal) adjustments.push({ id: 'design', label: `Design: ${design.label}`, amount: afterDesign - subtotal });
  const total = applyFactor(afterDesign, timeline.priceFactorBp);
  if (total !== afterDesign) adjustments.push({ id: 'timeline', label: timeline.label, amount: total - afterDesign });

  const weeks = (rawWeeks * design.weeksFactorBp * timeline.weeksFactorBp) / (BASIS * BASIS);

  return {
    pricingVersion: catalog.pricingVersion,
    currency: 'SEK',
    lines,
    subtotal,
    adjustments,
    total,
    range: {
      min: Math.floor(applyFactor(total, RANGE_LOW_BP) / RANGE_STEP) * RANGE_STEP,
      max: Math.ceil(applyFactor(total, RANGE_HIGH_BP) / RANGE_STEP) * RANGE_STEP,
    },
    weeks: { min: Math.max(1, Math.round(weeks * 0.9)), max: Math.max(1, Math.ceil(weeks * 1.2)) },
  };
}

const sekFormatter = new Intl.NumberFormat('sv-SE', { style: 'currency', currency: 'SEK', maximumFractionDigits: 0 });

/** Öre to a Swedish currency string ("125 000 kr"). */
export function formatSek(amount: number): string {
  return sekFormatter.format(Math.round(amount / 100));
}
