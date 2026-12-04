/** Content could not be loaded from the configured source (network, config, not implemented). */
export class ContentSourceError extends Error {
  override name = 'ContentSourceError';
}

/** Content was loaded but does not match the normalized model. */
export class ContentValidationError extends Error {
  override name = 'ContentValidationError';

  constructor(
    message: string,
    /** Human-readable issue list, e.g. "sections.0.title: Required". */
    readonly issues: string[],
  ) {
    super(`${message}\n  - ${issues.join('\n  - ')}`);
  }
}
