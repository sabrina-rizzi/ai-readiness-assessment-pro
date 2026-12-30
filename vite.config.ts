import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Percorsi relativi: la build funziona su qualsiasi hosting statico, anche in una sottocartella.
export default defineConfig({ base: './', plugins: [react()] });
