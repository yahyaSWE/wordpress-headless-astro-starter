/// <reference types="vitest/config" />
import { getViteConfig } from 'astro/config';

// getViteConfig applies the Astro config (aliases, env schema) to Vitest.
export default getViteConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
  },
});
