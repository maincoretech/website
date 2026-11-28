/**
 * 站内搜索
 */
import MiniSearch from 'minisearch';
import { timeline } from '../../routes/about/timeline.js';
import { works } from '../../routes/works/works.js';
import { posts } from './posts.js';

const selectors = /[\uFE0E\uFE0F]/g;
const presentationBase = /[\p{Extended_Pictographic}#*0-9]/u;
const pictograph = String.raw`\p{Extended_Pictographic}[\uFE0E\uFE0F]?\p{Emoji_Modifier}?`;
const pictographs = String.raw`${pictograph}(?:\u200D${pictograph})*(?:[\u{E0020}-\u{E007E}]+\u{E007F})?`;
const tokens = new RegExp(String.raw`[#*0-9]\uFE0F?\u20E3|\p{Regional_Indicator}{1,2}|${pictographs}|[\u4e00-\u9fff]|[a-z0-9]+`, 'giu');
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
const events = timeline.flatMap(({ events }) => events.map(({ id, date, part, end, text }) => {
  const period = [date, end].filter(Boolean).join('–');
  const label = [period, part].filter(Boolean).join(' ');
  const href = '/about#' + encodeURIComponent(id);
  return { id: href, href, title: label ? 'timeline · ' + label : 'timeline', text };
}));
const projects = works.map(({ id, name, category }) => {
  const href = '/works#' + id;
  return { id: href, href, title: name, text: category, aliases: name.toLowerCase() === id ? '' : id };
});
const indexed = index.addAllAsync(
  [
    ...posts.map(({ path, href, title }) => ({ id: href, href, title, text: plainText(postSources[path]) })),
    ...events,
    ...projects
  ],
  { chunkSize: 2 }
);

export function matchPattern(term) {
  const pattern = [...term.replace(selectors, '')].map((character) => {
    const escaped = character.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return escaped + (presentationBase.test(character) ? '[\\uFE0E\\uFE0F]?' : '');
  }).join('');
  return new RegExp(`(${pattern})`, 'iu');
}

/** 匹配词高亮：优先标题，否则正文片段 */
function highlight(doc, re) {

  const mark = (value) =>
    value
      .split(re)
      .map((part, index) => (index % 2 ? '<mark>' + escapeHtml(part) + '</mark>' : escapeHtml(part)))
      .join('');

  if (re.test(doc.title)) {
    return { inTitle: true, html: mark(doc.title) };
  }

  const t = doc.text || '';
  const match = re.exec(t);
  const len = 80;
  if (match) {
    const s = Math.max(0, match.index - 30);
    const e = Math.min(t.length, match.index + match[0].length + len);
    let frag = t.slice(s, e);
    if (s > 0) frag = '…' + frag;
    if (e < t.length) frag += '…';
    return { inTitle: false, html: mark(frag) };
  }
  return { inTitle: false, html: escapeHtml(t.slice(0, len)) + '…' };
}

export async function search(term) {
  term = term?.trim();
  if (!term || !tokenize(term).length) return [];
  await indexed;
  const pattern = matchPattern(term);
  return index.search(term, {
    boost: { title: 3, aliases: 3 },
    prefix: isText,
    fuzzy: (token) => isText(token) ? 0.2 : false
  }).map((result) => ({
    title: result.title,
    href: result.href,
    hl: highlight(result, pattern)
  }));
}
