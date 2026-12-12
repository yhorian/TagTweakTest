import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import cloudflare from '@astrojs/cloudflare';
import tailwindcss from '@tailwindcss/vite';
import rehypeTableScroll from './src/plugins/rehype-table-scroll.mjs';

const wordSegmenter = new Intl.Segmenter('en', { granularity: 'word' });
const wordsPerMinute = 225;

function countWords(node) {
  if (node.type === 'text' || node.type === 'inlineCode') {
    return Array.from(wordSegmenter.segment(node.value)).filter(({ isWordLike }) => isWordLike).length;
  }
  return node.children?.reduce((total, child) => total + countWords(child), 0) ?? 0;
}

function remarkReadingTime() {
  return (tree, file) => {
    file.data.astro.frontmatter.readingMinutes = Math.max(1, Math.ceil(countWords(tree) / wordsPerMinute));
  };
}

// https://astro.build/config
export default defineConfig({
  site: 'https://tagtweaktest.com',
  output: 'server',
  adapter: cloudflare(),
  markdown: {
    remarkPlugins: [remarkReadingTime],
    // MDX inherits these (extendMarkdownConfig defaults to true).
    rehypePlugins: [rehypeTableScroll],
    // Both themes keep every token at 4.5:1 or more on the warm code surfaces.
    // defaultColor: false emits only --shiki-light / --shiki-dark vars; global.css picks one per scheme.
    shikiConfig: {
      themes: { light: 'github-light-high-contrast', dark: 'github-dark-default' },
      defaultColor: false
    }
  },
  integrations: [mdx(), sitemap()],
  vite: { plugins: [tailwindcss()] }
});
