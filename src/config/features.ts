/**
 * Per-project feature switches. Enable a feature only once it is implemented;
 * a flag should gate routes, navigation and dependencies for that feature.
 * None of these features exists yet in the Phase 1 foundation.
 */
export const features = {
  blog: false,
  productCatalog: false,
  configurator: false,
  pricingEngine: false,
  quoteRequests: false,
} as const satisfies Record<string, boolean>;

export type FeatureKey = keyof typeof features;

export function isFeatureEnabled(feature: FeatureKey): boolean {
  return features[feature];
}
