// Audit the actual prerendered artifact, not only route source files.
import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { resolve, relative } from 'node:path';
import { siteOrigin as origin } from '../src/lib/site/config.js';
const root = resolve('build');
async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  return (
    await Promise.all(entries.map((e) => (e.isDirectory() ? walk(resolve(dir, e.name)) : [resolve(dir, e.name)])))
  ).flat();
}
const files = await walk(root);
const decode = (s) =>
  s
    .replaceAll('&amp;', '&')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>');
function attributes(raw) {
  return Object.fromEntries(
    [...raw.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)].map((m) => [m[1], decode(m[2] ?? m[3])])
  );
}
const pages = new Map();
for (const path of files.filter((f) => f.endsWith('.html'))) {
  const html = await readFile(path, 'utf8');
  const tags = [...html.matchAll(/<([a-z][\w:-]*)\b((?:"[^"]*"|'[^']*'|[^'">])*)>/g)].map((m) => ({
    tag: m[1],
    ...attributes(m[2])
  }));
  const route = '/' + relative(root, path).replace(/(?:^index)?\.html$/, '');
  pages.set(route, { path, html, tags, ids: new Set(tags.map((t) => t.id).filter(Boolean)) });
}
let links = 0;
const titles = new Map();
for (const [route, p] of pages) {
  const title = decode(p.html.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? '');
  assert.ok(title, route + ': missing title');
  const meta = (name) => p.tags.find((t) => t.tag === 'meta' && (t.name === name || t.property === name))?.content;
  assert.ok(meta('description'), route + ': missing description');
  assert.equal(meta('og:title'), title, route + ': mismatched sharing title');
  assert.equal(meta('twitter:card'), 'summary_large_image');
  assert.equal(meta('og:image'), origin + '/social/maincore.png');
  const canonical = p.tags.find((t) => t.rel === 'canonical')?.href;
  if (route === '/404') {
    assert.ok(meta('robots')?.includes('noindex'));
    assert.equal(canonical, undefined);
  } else {
    assert.equal(canonical, origin + route, route + ': canonical');
    if (titles.has(title)) assert.equal(canonical, titles.get(title), route + ': duplicate page title');
    titles.set(title, canonical);
  }
  for (const tag of p.tags) {
    const href =
      tag.tag === 'a'
        ? tag.href
        : ['script', 'img'].includes(tag.tag)
          ? tag.src
          : tag.tag === 'link' && ['stylesheet', 'modulepreload', 'icon'].includes(tag.rel)
            ? tag.href
            : undefined;
    if (!href) continue;
    const url = new URL(href, origin + route);
    if (url.origin !== origin) continue;
    links++;
    const target = decodeURIComponent(url.pathname).replace(/\/$/, '') || '/';
    const page = pages.get(target);
    if (page) {
      if (url.hash) assert.ok(page.ids.has(decodeURIComponent(url.hash.slice(1))), route + ': missing anchor ' + href);
    } else
      assert.ok(
        await stat(resolve(root, '.' + target))
          .then((s) => s.isFile())
          .catch(() => false),
        route + ': missing target ' + href
      );
  }
}
const sitemap = await readFile(resolve(root, 'sitemap.xml'), 'utf8');
for (const match of sitemap.matchAll(/<loc>(.*?)<\/loc>/g)) {
  const path = new URL(match[1]).pathname;
  assert.ok(pages.has(path), 'sitemap missing route: ' + path);
  assert.notEqual(path, '/404', 'sitemap includes error URL');
}
assert.ok((await readFile(resolve(root, 'robots.txt'), 'utf8')).includes('Sitemap: ' + origin + '/sitemap.xml'));
for (const file of await readdir('src/lib/blog/posts')) assert.ok(pages.has('/blog/' + file.replace('.md', '')));
const config = JSON.parse(await readFile('wrangler.jsonc', 'utf8'));
assert.equal(config.assets.not_found_handling, '404-page');
assert.ok(pages.get('/404').html.includes('404'));
const png = await readFile(resolve(root, 'social/maincore.png'));
assert.equal(png.readUInt32BE(16), 1200);
assert.equal(png.readUInt32BE(20), 630);
console.log(`Verified ${pages.size} pages and ${links} local references.`);
