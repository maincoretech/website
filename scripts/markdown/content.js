import { readFile } from 'node:fs/promises';
import { compile } from 'mdsvex';
import { searchText } from './reading.js';

async function metadata(source) {
  const header = source.match(/^\uFEFF?---[^\S\r\n]*\r?\n[\s\S]*?^---[^\S\r\n]*(?=\r?$)/m);
  const parsed = header?.index === 0 ? await compile(header[0]) : undefined;
  const meta = parsed?.data?.fm ?? {};
  // A command heading also defines its address in the tree and search index.
  const headings =
    /^<h([23]) id="([a-z][a-z0-9_.]*)">((?:<code>[a-z][a-z0-9_.]*<\/code>)(?: \/ <code>[a-z][a-z0-9_.]*<\/code>)*)<\/h\1>\r?\n\r?\n([^\r\n]+)/gm;
  meta.commands = Array.from(source.matchAll(headings), ([, , id, label, description]) => ({
    id,
    names: label.replace(/<\/?code>/g, '').split(' / '),
    description
  }));
  return meta;
}

function markdownQuery(name, extract) {
  const query = '?' + name;
  const prefix = '\0maincore-' + name + ':';
  const moduleId = (path) => prefix + path + '.js';

  return {
    name,
    enforce: 'pre',
    async resolveId(source, importer) {
      if (!source.endsWith('.md' + query)) return;
      const resolved = await this.resolve(source.slice(0, -query.length), importer, { skipSelf: true });
      if (resolved) return moduleId(resolved.id);
    },
    async load(id) {
      if (!id.startsWith(prefix)) return;
      const path = id.slice(prefix.length, -'.js'.length);
      this.addWatchFile(path);
      const source = await readFile(path, 'utf8');
      return 'export default ' + JSON.stringify(await extract(source));
    },
    handleHotUpdate({ file, server, modules }) {
      const data = server.moduleGraph.getModuleById(moduleId(file));
      if (data) return [...modules, data];
    }
  };
}

export default [
  markdownQuery('content-metadata', metadata),
  markdownQuery('search-text', async (source) => {
    const parsed = await compile(source, { highlight: false, remarkPlugins: [searchText] });
    return parsed.data.searchText;
  })
];
