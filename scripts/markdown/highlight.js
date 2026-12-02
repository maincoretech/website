import { code_highlighter } from 'mdsvex';

// Eiyashou identifiers, strings, and comments follow the native Kēne lexer.
const shouTokens = [
  /(?<space>\s+)/,
  /(?<comment>\/\/[^\n]*|\/\*)/,
  /(?<string>"(?:\\[\s\S]|[^"\\\r\n])*\\?"?)/,
  /(?<identifier>[\p{Alphabetic}_][\p{Alphabetic}\p{Number}_]*)/,
  /(?<number>\d+(?:\.\d*)?(?:[eE][+-]?\d+)?)/,
  /(?<operator>[-+*/%=!<>]=?)/,
  /(?<punctuation>[{}()[\],:.@])/,
  /(?<plain>.)/
]
  .map((pattern) => pattern.source)
  .join('|');
const keywords = new Set(['scene', 'choice', 'when', 'if', 'else', 'loop', 'public', 'let', 'break', 'return']);
const wordOperators = new Set(['and', 'or', 'not', 'in']);

function blockCommentEnd(source, start) {
  const delimiters = /\/\*|\*\//g;
  delimiters.lastIndex = start;
  let depth = 1;
  for (let delimiter; (delimiter = delimiters.exec(source)); ) {
    depth += delimiter[0] === '/*' ? 1 : -1;
    if (depth === 0) return delimiters.lastIndex;
  }
  return source.length;
}

function tokenizeShou(source) {
  const scanner = new RegExp(shouTokens, 'gsu');
  const tokens = [];
  let previous;
  for (let match; (match = scanner.exec(source)); ) {
    const [kind, matched] = Object.entries(match.groups).find(([, value]) => value !== undefined);
    let text = matched;
    if (text === '/*') {
      scanner.lastIndex = blockCommentEnd(source, scanner.lastIndex);
      text = source.slice(match.index, scanner.lastIndex);
    }

    const token = { kind, text };
    if (kind !== 'space' && kind !== 'comment') {
      token.previous = previous?.text;
      if (previous) previous.next = text;
      previous = token;
    }
    tokens.push(token);
  }
  return tokens;
}

function tokenClass({ kind, text, previous, next }) {
  if (kind === 'space' || kind === 'plain') return;
  if (kind !== 'identifier') return text === '@' ? 'atrule' : kind;
  if (previous === '@') return 'atrule';
  if (text === 'true' || text === 'false') return 'boolean';
  if (keywords.has(text)) return 'keyword';
  if (wordOperators.has(text)) return 'operator';
  if (next === '(') return 'function';
  if (next === ':' || previous === 'scene') return 'property';
}

export default function highlight(source, language, meta, filename, optimise) {
  const name = language?.toLowerCase();
  if (name !== 'shou' && name !== 'eiyashou') {
    return code_highlighter(source, language, meta, filename, optimise);
  }

  const highlighted = tokenizeShou(source)
    .map((token) => {
      const text = token.text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
      const className = tokenClass(token);
      return className ? `<span class="token ${className}">${text}</span>` : text;
    })
    .join('');

  const html = `<code class="language-${name}">${highlighted}</code>`;
  return `<pre class="language-${name}">{@html ${JSON.stringify(html)}}</pre>`;
}
