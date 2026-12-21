import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    // The first run may need to download a MongoDB binary for tests.
    hookTimeout: 120_000,
  },
});
