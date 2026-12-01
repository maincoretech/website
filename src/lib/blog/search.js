/**
 * 站内搜索
 */
import MiniSearch from 'minisearch';
import { timeline } from '../../routes/about/timeline.js';
import { works } from '../../routes/works/works.js';
import { posts } from './posts.js';
import { references } from '$lib/reference/catalog.js';

const selectors = /[\uFE0E\uFE0F]/g;
const presentationBase = /[\p{Extended_Pictographic}#*0-9]/u;
const pictograph = String.raw`\p{Extended_Pictographic}[\uFE0E\uFE0F]?\p{Emoji_Modifier}?`;
const pictographs = String.raw`${pictograph}(?:\u200D${pictograph})*(?:[\u{E0020}-\u{E007E}]+\u{E007F})?`;
const tokens = new RegExp(
  String.raw`[#*0-9]\uFE0F?\u20E3|\p{Regional_Indicator}{1,2}|${pictographs}|[\u4e00-\u9fff]|[a-z0-9]+`,
  'giu'
);
const isText = (token) => /^[a-z0-9\u4e00-\u9fff]+$/i.test(token);

function tokenize(value) {
  return (value.match(tokens) ?? []).map((token) => token.replace(selectors, '').toLowerCase());
}

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function plainText(raw) {
  return raw
    .replace(/^---[\s\S]*?---/, '')
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#*](?!\uFE0F?\u20E3)|[>\x60\[\]()!_\-|~]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const index = new MiniSearch({
  fields: ['title', 'text', 'aliases'],
  storeFields: ['title', 'href', 'text'],
  tokenize
});
const postSources = import.meta.glob('./posts/*.md', { eager: true, query: '?raw', import: 'default' });
const referenceSources = import.meta.glob('/src/lib/reference/content/*/*.md', {
  eager: true,
  query: '?raw',
  import: 'default'
});
const commandNames = new Map();
const docs = references.flatMap(({ path, project, topic, href, title, commands }) => [
  {
    id: href,
    href,
    title,
    aliases: topic ? project + ' ' + topic : project + ' reference',
    text: plainText(referenceSources[path])
  },
  ...commands.map(({ id, names, description }) => {
    const url = href + '#' + id;
    commandNames.set(url, names);
    return { id: url, href: url, title: names.join(' / '), text: plainText(description) };
  })
]);
const events = timeline.flatMap(({ events }) =>
  events.map(({ id, date, part, end, text }) => {
    const period = [date, end].filter(Boolean).join('–');
    const label = [period, part].filter(Boolean).join(' ');
    const href = '/about#' + encodeURIComponent(id);
    return { id: href, href, title: label ? 'timeline · ' + label : 'timeline', text };
  })
);
const projects = works.map(({ id, name, category }) => {
  const href = '/works#' + id;
  return { id: href, href, title: name, text: category, aliases: name.toLowerCase() === id ? '' : id };
});
const indexed = index.addAllAsync(
  [
    ...posts.map(({ path, href, title }) => ({ id: href, href, title, text: plainText(postSources[path]) })),
    ...events,
    ...projects,
    ...docs
  ],
  { chunkSize: 2 }
);

export function matchPattern(term) {
  const pattern = [...term.replace(selectors, '')]
    .map((character) => {
      const escaped = character.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return escaped + (presentationBase.test(character) ? '[\\uFE0E\\uFE0F]?' : '');
    })
    .join('');
  return new RegExp(`(${pattern})`, 'iu');
}

function mark(value, pattern) {
  return value
    .split(pattern)
    .map((part, index) => (index % 2 ? '<mark>' + escapeHtml(part) + '</mark>' : escapeHtml(part)))
    .join('');
}

function excerpt(text, pattern) {
  const match = pattern.exec(text);
  const start = match ? Math.max(0, match.index - 30) : 0;
  const end = match ? match.index + match[0].length + 80 : 80;
  const fragment = mark(text.slice(start, end), pattern);
  return (start ? '…' : '') + fragment + (end < text.length ? '…' : '');
}

export async function search(term) {
  term = term?.trim();
  if (!term || !tokenize(term).length) return [];
  await indexed;
  const pattern = matchPattern(term);
  const command = term.toLowerCase().replace(/\(\)$/, '');
  return index
    .search(term, {
      boost: { title: 3, aliases: 3 },
      boostDocument: (id) => (commandNames.get(id)?.includes(command) ? 6 : 1),
      prefix: isText,
      fuzzy: (token) => (isText(token) ? 0.2 : false)
    })
    .map((result) => ({
      href: result.href,
      title: mark(result.title, pattern),
      snippet: !pattern.test(result.title) || result.href.includes('#') ? excerpt(result.text, pattern) : ''
    }));
}
