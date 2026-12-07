import { defineConfig } from 'vitest/config';
import solid from '@solidjs/vite-plugin';
import { suidAlias } from './vite.config.ts';

// solid-js の開発用ビルドを読ませる必要があるため、本番ビルド設定とは分けている
export default defineConfig({
  // refresh: false … テストでは HMR (solid-refresh) は不要
  plugins: [solid({ refresh: false })],
  resolve: {
    alias: [suidAlias],
    conditions: ['development', 'browser'],
  },
  test: {
    environment: 'happy-dom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
  },
});
