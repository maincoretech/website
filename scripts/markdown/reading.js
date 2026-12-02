const cjk = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/gu;
const words = /[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu;
const inline = new Set(['heading', 'paragraph', 'tableCell', 'emphasis', 'strong', 'delete', 'link', 'linkReference']);

function textOf(node, includeCode = false) {
  if (node.type === 'code') return includeCode ? node.value : '';
  if (node.type === 'image') return node.alt ?? '';
  if (node.type === 'text' || node.type === 'inlineCode') return node.value;
  if (node.type === 'html') {
    return node.value
      .replace(/<!--[\s\S]*?-->|<(script|style|pre)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '')
      .replace(/<[^>]+>|\{[^{}]*\}/g, ' ');
  }
  return node.children?.map((child) => textOf(child, includeCode)).join(inline.has(node.type) ? '' : ' ') ?? '';
}

function collectHeadings(node, headings) {
  if (node.type === 'heading' && [2, 3].includes(node.depth)) {
    const properties = ((node.data ??= {}).hProperties ??= {});
    properties.id ??= 'article-section-' + headings.length;
    headings.push({ id: properties.id, text: textOf(node).trim(), nested: node.depth === 3 });
  } else if (node.type === 'html') {
    // Raw HTML headings are common in command references. Keep IDs supplied by the author.
    const tags =
      /<!--[\s\S]*?-->|<(script|style|pre|code)\b[^>]*>[\s\S]*?<\/\1\s*>|<h([23])\b([^>]*)>([\s\S]*?)<\/h\2\s*>/gi;
    node.value = node.value.replace(tags, (original, _skip, level, attributes, body) => {
      if (!level) return original;
      const attribute = attributes.match(/\sid\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s"'>]+))/i);
      const id = attribute ? (attribute[1] ?? attribute[2] ?? attribute[3]) : 'article-section-' + headings.length;
      headings.push({ id, text: body.replace(/<[^>]+>/g, '').trim(), nested: level === '3' });
      return attribute ? original : original.replace(/^<h[23]/i, (tag) => tag + ' id="' + id + '"');
    });
  }
  for (const child of node.children ?? []) collectHeadings(child, headings);
}

export function searchText() {
  return (tree, file) => {
    file.data.searchText = textOf(tree, true).replace(/\s+/g, ' ').trim();
  };
}

export default function reading() {
  return (tree, file) => {
    const text = textOf(tree);
    const characters = text.match(cjk)?.length ?? 0;
    const otherWords = text.replace(cjk, ' ').match(words)?.length ?? 0;
    const metadata = (file.data.fm ??= {});
    metadata.headings = [];
    collectHeadings(tree, metadata.headings);
    metadata.reading = {
      count: characters + otherWords,
      minutes: Math.ceil(characters / 400 + otherWords / 220)
    };
  };
}
