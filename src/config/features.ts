/**
 * Per-project feature switches. Enable a feature only once it is implemented;
 * a flag should gate routes, navigation and dependencies for that feature.
 * configurator and pricingEngine: the /konfigurator/ demo (demo prices).
 */
export const features = {
  blog: false,
  productCatalog: false,
  configurator: true,
  pricingEngine: true,
  quoteRequests: false,
} as const satisfies Record<string, boolean>;

export type FeatureKey = keyof typeof features;

export function isFeatureEnabled(feature: FeatureKey): boolean {
  return features[feature];
}
