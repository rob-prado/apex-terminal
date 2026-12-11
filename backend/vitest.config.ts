import swc from 'unplugin-swc';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    root: './',
    fileParallelism: false,
    globalSetup: ['./test/setup-test-db.ts'],
    env: {
      DATABASE_URL: 'file:./test.db',
    },
  },
  plugins: [
    swc.vite({
      module: { type: 'es6' },
    }),
  ],
});
