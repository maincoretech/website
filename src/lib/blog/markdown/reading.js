const cjk = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/gu;
const words = /[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu;
const inline = new Set(['heading', 'paragraph', 'tableCell', 'emphasis', 'strong', 'delete', 'link', 'linkReference']);

function textOf(node) {
  if (node.type === 'text' || node.type === 'inlineCode') return node.value;
  if (node.type === 'html') {
    return node.value
      .replace(/<!--[\s\S]*?-->|<(script|style|pre)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '')
      .replace(/<[^>]+>|\{[^{}]*\}/g, ' ');
  }
  return node.children?.map(textOf).join(inline.has(node.type) ? '' : ' ') ?? '';
}

export default function reading() {
  return (tree, file) => {
    const text = textOf(tree);
    const characters = text.match(cjk)?.length ?? 0;
    const otherWords = text.replace(cjk, ' ').match(words)?.length ?? 0;
    const metadata = (file.data.fm ??= {});
    metadata.reading = {
      count: characters + otherWords,
      minutes: Math.ceil(characters / 400 + otherWords / 220)
    };
  };
}
