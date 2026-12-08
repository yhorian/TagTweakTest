import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import cloudflare from '@astrojs/cloudflare';
import tailwindcss from '@tailwindcss/vite';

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
  markdown: { remarkPlugins: [remarkReadingTime] },
  integrations: [mdx(), sitemap()],
  vite: { plugins: [tailwindcss()] }
});
