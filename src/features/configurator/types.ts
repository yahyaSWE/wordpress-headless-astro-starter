/** Models for the project configurator demo (catalog, configuration, price). */

export type ProjectTypeId = 'website' | 'app' | 'system';

export type TierId = 'bas' | 'pro' | 'enterprise';

/** Module and wire colors in the 3D view; mapped to the --case-* design tokens. */
export type BlockColor = 'red' | 'orange' | 'beige' | 'blue' | 'green' | 'purple';

export interface Tier {
  id: TierId;
  label: string;
  description: string;
  /** Price multiplier in basis points (10 000 = ×1). Integers keep money math exact. */
  priceFactorBp: number;
  /** Work-weeks multiplier in basis points. */
  weeksFactorBp: number;
}

export interface FeatureDefinition {
  id: string;
  label: string;
  description: string;
  /** Price at the "bas" tier, in öre. */
  basePrice: number;
  /** Work weeks at the "bas" tier. */
  weeks: number;
  color: BlockColor;
  /** Feature ids that are added together with this one. */
  requires?: string[];
}

export interface ProjectType {
  id: ProjectTypeId;
  label: string;
  description: string;
  /** Price of the foundation (design, setup, launch), in öre. */
  basePrice: number;
  weeks: number;
  features: FeatureDefinition[];
}

export interface ChoiceOption<Id extends string> {
  id: Id;
  label: string;
  description: string;
  /** Multiplier in basis points applied to the subtotal. */
  priceFactorBp: number;
  /** Multiplier in basis points applied to the work weeks. */
  weeksFactorBp: number;
}

export type DesignLevelId = 'standard' | 'custom' | 'premium';
export type TimelineId = 'normal' | 'fast';

export interface Catalog {
  /** Bump when prices or rules change; stored with every price result. */
  pricingVersion: string;
  /** Demo prices are marked as examples in the UI. */
  isDemo: boolean;
  projectTypes: ProjectType[];
  tiers: Tier[];
  designLevels: ChoiceOption<DesignLevelId>[];
  timelines: ChoiceOption<TimelineId>[];
}

export interface SelectedFeature {
  id: string;
  tier: TierId;
  /** Where the module sits around the device (0 … SLOT_COUNT − 1). */
  slot: number;
}

export interface Configuration {
  type: ProjectTypeId;
  features: SelectedFeature[];
  design: DesignLevelId;
  timeline: TimelineId;
}

export interface PriceLine {
  id: string;
  label: string;
  /** Tier label, or undefined for the foundation line. */
  tier?: string;
  /** Öre. */
  amount: number;
}

export interface PriceAdjustment {
  id: string;
  label: string;
  /** Öre; positive or negative. */
  amount: number;
}

export interface PricingResult {
  pricingVersion: string;
  currency: 'SEK';
  lines: PriceLine[];
  /** Sum of the lines, in öre. */
  subtotal: number;
  adjustments: PriceAdjustment[];
  /** Point estimate, in öre, excluding VAT. */
  total: number;
  /** Indicative range shown to visitors, in öre, rounded to whole thousands of kronor. */
  range: { min: number; max: number };
  weeks: { min: number; max: number };
}
