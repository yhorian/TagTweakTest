// Wraps every Markdown/MDX <table> in a keyboard-focusable scroll region so wide
// tables can scroll horizontally inside the reading column.
// Output: <div class="table-scroll" role="region" tabindex="0" aria-label="Table: <first header>">

const isWrapper = (node) => [].concat(node.properties?.className ?? []).includes('table-scroll');

const textOf = (node) =>
  node.type === 'text' ? node.value : (node.children ?? []).map(textOf).join('');

function firstHeader(node) {
  if (node.type === 'element' && node.tagName === 'th') return node;
  for (const child of node.children ?? []) {
    const found = firstHeader(child);
    if (found) return found;
  }
}

function wrapTables(node) {
  if (!node.children) return;
  node.children = node.children.map((child) => {
    if (child.type === 'element' && child.tagName === 'table' && !isWrapper(node)) {
      const header = firstHeader(child);
      const label = (header ? textOf(header) : '').trim() || 'scrollable';
      return {
        type: 'element',
        tagName: 'div',
        properties: { className: ['table-scroll'], role: 'region', tabIndex: 0, ariaLabel: `Table: ${label}` },
        children: [child],
      };
    }
    wrapTables(child);
    return child;
  });
}

export default function rehypeTableScroll() {
  return (tree) => wrapTables(tree);
}
