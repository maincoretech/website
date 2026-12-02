import MiniSearch from 'minisearch';

const selectors = /[\uFE0E\uFE0F]/g;
const presentationBase = /[\p{Extended_Pictographic}#*0-9]/u;
const pictograph = String.raw`\p{Extended_Pictographic}[\uFE0E\uFE0F]?\p{Emoji_Modifier}?`;
const pictographs = String.raw`${pictograph}(?:\u200D${pictograph})*(?:[\u{E0020}-\u{E007E}]+\u{E007F})?`;
const tokens = new RegExp(
  String.raw`[#*0-9]\uFE0F?\u20E3|\p{Regional_Indicator}{1,2}|${pictographs}|[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]|[\p{Script=Latin}\p{M}\p{N}]+`,
  'giu'
);
const isText = (token) =>
  /^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Latin}\p{M}\p{N}]+$/u.test(token);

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

let pendingIndex;

async function loadIndex() {
  const response = await fetch('/search.json');
  if (!response.ok) throw new Error('Search data unavailable');
  const documents = await response.json();
  const index = new MiniSearch({
    idField: 'href',
    fields: ['title', 'text', 'aliases'],
    storeFields: ['title', 'text', 'names'],
    tokenize
  });
  await index.addAllAsync(documents, { chunkSize: 2 });
  return index;
}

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
  pendingIndex ??= loadIndex().catch((error) => {
    pendingIndex = undefined;
    throw error;
  });
  const index = await pendingIndex;
  const pattern = matchPattern(term);
  const command = term.toLowerCase().replace(/\(\)$/, '');
  return index
    .search(term, {
      boost: { title: 3, aliases: 3 },
      boostDocument: (_id, _term, fields) => (fields?.names?.includes(command) ? 6 : 1),
      prefix: isText,
      fuzzy: (token) => (isText(token) ? 0.2 : false)
    })
    .map((result) => ({
      href: result.id,
      title: mark(result.title, pattern),
      snippet: !pattern.test(result.title) || result.id.includes('#') ? excerpt(result.text, pattern) : ''
    }));
}
