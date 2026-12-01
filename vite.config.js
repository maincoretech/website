import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig, normalizePath } from 'vite';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { compile } from 'mdsvex';

const metadataQuery = '?content-metadata';
const metadataPrefix = '\0maincore-content-metadata:';
const directories = [
  ['./src/lib/blog/posts/', /^[^/\\]+\.md$/],
  ['./src/lib/reference/content/', /^[^/\\]+\/[^/\\]+\.md$/]
].map(([directory, pattern]) => [normalizePath(fileURLToPath(new URL(directory, import.meta.url))), pattern]);
const metadataId = (path) => metadataPrefix + path + '.js';

export default defineConfig(({ command }) => ({
  plugins: [
    {
      name: 'content-metadata',
      enforce: 'pre',
      async resolveId(source, importer) {
        if (!source.endsWith('.md' + metadataQuery)) return;
        const resolved = await this.resolve(source.slice(0, -metadataQuery.length), importer, { skipSelf: true });
        if (resolved) return metadataId(resolved.id);
      },
      async load(id) {
        if (!id.startsWith(metadataPrefix)) return;
        const path = id.slice(metadataPrefix.length, -'.js'.length);
        if (
          !directories.some(
            ([directory, pattern]) => path.startsWith(directory) && pattern.test(path.slice(directory.length))
          )
        )
          return;
        this.addWatchFile(path);
        const source = await readFile(path, 'utf8');
        const header = source.match(/^\uFEFF?---[^\S\r\n]*\r?\n[\s\S]*?^---[^\S\r\n]*(?=\r?$)/m);
        const parsed = header?.index === 0 ? await compile(header[0]) : undefined;
        const meta = parsed?.data?.fm ?? {};
        if (path.startsWith(directories[1][0])) {
          // A command heading also defines its address in the tree and search index.
          const headings =
            /^<h([23]) id="([a-z.]+)">((?:<code>[a-z.]+<\/code>)(?: \/ <code>[a-z.]+<\/code>)*)<\/h\1>\r?\n\r?\n([^\r\n]+)/gm;
          meta.commands = Array.from(source.matchAll(headings), ([, , id, label, description]) => ({
            id,
            names: label.replace(/<\/?code>/g, '').split(' / '),
            description
          }));
        }
        return 'export default ' + JSON.stringify(meta);
      },
      handleHotUpdate({ file, server, modules }) {
        const metadata = server.moduleGraph.getModuleById(metadataId(file));
        if (metadata) return [...modules, metadata];
      }
    },
    sveltekit()
  ],
  define: {
    __BUILD_TIME__: JSON.stringify(command === 'build' ? new Date().toISOString() : null)
  }
}));
