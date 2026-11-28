import { mdsvex } from 'mdsvex';
import adapter from '@sveltejs/adapter-static';
import highlight from './src/lib/blog/markdown/highlight.js';
import wrapTables from './src/lib/blog/markdown/tables.js';

/** @type {import('@sveltejs/kit').Config} */
const config = {
  extensions: ['.svelte', '.md'],
  preprocess: [
    mdsvex({
      extensions: ['.md'],
      highlight: { alias: { sh: 'bash' }, highlighter: highlight },
      rehypePlugins: [wrapTables]
    })
  ],
  kit: {
    adapter: adapter({
      pages: 'build',
      assets: 'build',
      precompress: 'br',
      strict: true
    }),
    inlineStyleThreshold: 30720,
    prerender: {
      handleHttpError: 'fail'
    }
  }
};

export default config;
