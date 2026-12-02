// Audit the actual prerendered artifact, not only route source files.
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { resolve, relative } from 'node:path';
import { siteOrigin as origin } from '../src/lib/site/config.js';
const root = resolve('build');
async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  return (
    await Promise.all(entries.map((e) => (e.isDirectory() ? walk(resolve(dir, e.name)) : [resolve(dir, e.name)])))
  ).flat();
}
const files = new Set(await walk(root));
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
for (const path of files) {
  if (!path.endsWith('.html')) continue;
  const html = await readFile(path, 'utf8');
  const tags = [...html.matchAll(/<([a-z][\w:-]*)\b((?:"[^"]*"|'[^']*'|[^'">])*)>/g)].map((m) => ({
    tag: m[1],
    ...attributes(m[2])
  }));
  const route = '/' + relative(root, path).replace(/(?:^index)?\.html$/, '');
  pages.set(route, { html, tags, ids: new Set(tags.map((t) => t.id).filter(Boolean)) });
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
    } else {
      assert.ok(files.has(resolve(root, '.' + target)), route + ': missing target ' + href);
    }
  }
}
const sitemap = await readFile(resolve(root, 'sitemap.xml'), 'utf8');
const sitemapRoutes = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => new URL(match[1]).pathname);
assert.deepEqual(sitemapRoutes.sort(), [...pages.keys()].filter((path) => path !== '/404').sort(), 'sitemap routes');
assert.ok((await readFile(resolve(root, 'robots.txt'), 'utf8')).includes('Sitemap: ' + origin + '/sitemap.xml'));
const content = resolve('src/lib/content');
for (const file of await walk(content)) {
  if (!file.endsWith('.md')) continue;
  const route =
    '/' +
    relative(content, file)
      .slice(0, -3)
      .replace(/^(reference\/[^/]+)\/index$/, '$1');
  assert.ok(pages.has(route), 'missing article: ' + route);
}
const search = JSON.parse(await readFile(resolve(root, 'search.json'), 'utf8'));
const indexed = new Set();
for (const { href } of search) {
  assert.ok(!indexed.has(href), 'duplicate search result: ' + href);
  indexed.add(href);
  const { pathname, hash } = new URL(href, origin);
  const page = pages.get(pathname);
  assert.ok(page && (!hash || page.ids.has(decodeURIComponent(hash.slice(1)))), 'missing search target: ' + href);
}
for (const route of pages.keys()) {
  if (/^\/(blog|reference)\//.test(route)) assert.ok(indexed.has(route), 'missing from search: ' + route);
}
const config = JSON.parse(await readFile('wrangler.jsonc', 'utf8'));
assert.equal(config.assets.not_found_handling, '404-page');
assert.ok(pages.get('/404').html.includes('404'));
const png = await readFile(resolve(root, 'social/maincore.png'));
assert.equal(png.readUInt32BE(16), 1200);
assert.equal(png.readUInt32BE(20), 630);
console.log(`Verified ${pages.size} pages and ${links} local references.`);
