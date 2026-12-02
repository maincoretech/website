import { mdsvex } from 'mdsvex';
import adapter from '@sveltejs/adapter-static';
import highlight from './scripts/markdown/highlight.js';
import reading from './scripts/markdown/reading.js';
import wrapTables from './scripts/markdown/tables.js';

/** @type {import('@sveltejs/kit').Config} */
const config = {
  extensions: ['.svelte', '.md'],
  preprocess: [
    mdsvex({
      extensions: ['.md'],
      highlight: { alias: { sh: 'bash' }, highlighter: highlight },
      remarkPlugins: [reading],
      rehypePlugins: [wrapTables]
    })
  ],
  kit: {
    adapter: adapter({ precompress: true }),
    inlineStyleThreshold: 30720,
    prerender: {
      handleHttpError: 'fail'
    }
  }
};

export default config;
