export default function wrapTables() {
  return (tree) => {
    function visit(parent) {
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
        if (node.children) visit(node);
        return node;
      });
    }

    visit(tree);
  };
}
