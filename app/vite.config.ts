import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'node:path';

const appRoot = import.meta.dirname;
const repoRoot = path.resolve(appRoot, '..');
const appNodeModules = path.resolve(appRoot, 'node_modules');

export default defineConfig({
  base: './',
  plugins: [react()],
  resolve: {
    alias: {
      '@testing-library/jest-dom': path.resolve(appNodeModules, '@testing-library/jest-dom'),
      '@testing-library/react': path.resolve(appNodeModules, '@testing-library/react'),
      vitest: path.resolve(appNodeModules, 'vitest'),
      react: path.resolve(appNodeModules, 'react'),
      'react-dom': path.resolve(appNodeModules, 'react-dom'),
      leaflet: path.resolve(appNodeModules, 'leaflet'),
    },
  },
  server: {
    fs: {
      allow: [repoRoot],
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: [path.resolve(repoRoot, 'tests/setup.ts')],
    include: [path.resolve(repoRoot, 'tests/**/*.test.{ts,tsx}')],
  },
});
