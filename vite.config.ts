import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  base: './', // chemins relatifs : fonctionne en local comme sur GitHub Pages
  plugins: [react()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  // Délai relevé : un test de composants qui dépasse 5 s sous charge continuait en arrière-plan et faisait échouer les suivants en cascade.
  test: { include: ['tests/**/*.test.{ts,tsx}'], environment: 'node', testTimeout: 20000 },
});
