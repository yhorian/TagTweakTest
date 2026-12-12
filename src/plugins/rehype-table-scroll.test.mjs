// Run: node src/plugins/rehype-table-scroll.test.mjs
import assert from 'node:assert/strict';
import rehypeTableScroll from './rehype-table-scroll.mjs';

const el = (tagName, children = [], properties = {}) => ({ type: 'element', tagName, properties, children });
const text = (value) => ({ type: 'text', value });

const table = () => el('table', [el('thead', [el('tr', [el('th', [el('code', [text('Hit')])]), el('th', [text('Notes')])])])]);
const tree = { type: 'root', children: [el('p', [text('Intro')]), table(), el('div', [table()], { className: ['table-scroll'] })] };

rehypeTableScroll()(tree);

const [, wrapped, existing] = tree.children;
assert.equal(wrapped.tagName, 'div');
assert.deepEqual(wrapped.properties, { className: ['table-scroll'], role: 'region', tabIndex: 0, ariaLabel: 'Table: Hit' });
assert.equal(wrapped.children[0].tagName, 'table');
assert.equal(existing.children[0].tagName, 'table', 'already wrapped table is left alone');

const bare = { type: 'root', children: [el('table', [el('tr', [el('td', [text('x')])])])] };
rehypeTableScroll()(bare);
assert.equal(bare.children[0].properties.ariaLabel, 'Table: scrollable');

console.log('rehype-table-scroll ok');
