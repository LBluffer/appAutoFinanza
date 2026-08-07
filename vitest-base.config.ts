import { defineConfig, mergeConfig } from 'vitest/config';

const config = defineConfig({
  test: {
    setupFiles: ['src/test-setup.ts'],
  },
});

export default config;
