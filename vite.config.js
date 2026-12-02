import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
import content from './scripts/markdown/content.js';

export default defineConfig(({ command }) => ({
  plugins: [...content, sveltekit()],
  define: {
    __BUILD_TIME__: JSON.stringify(command === 'build' ? new Date().toISOString() : null)
  }
}));
