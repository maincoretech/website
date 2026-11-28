export default function wrapTables() {
  return (tree, file) => {
    const path = String(file.filename ?? file.path ?? '').replaceAll('\\', '/');
    if (!/(?:^|\/)src\/lib\/blog\/posts\/[^/]+\.md$/.test(path)) return;

    function wrapTables(parent) {
      parent.children = parent.children.flatMap((node) => {
        if (node.tagName === 'table') {
          return [
            { type: 'raw', value: '<!-- svelte-ignore a11y_no_noninteractive_tabindex (Keyboard scrolling) -->' },
            {
              type: 'element',
              tagName: 'div',
              properties: { className: ['article-table'], tabIndex: 0, role: 'region', ariaLabel: '正文表格' },
              children: [node]
            }
          ];
        }
        if (node.children) wrapTables(node);
        return node;
      });
    }

    wrapTables(tree);
  };
}
