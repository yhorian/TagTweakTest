import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import cloudflare from '@astrojs/cloudflare';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  site: 'https://tagtweaktest.com',
  output: 'server',
  adapter: cloudflare(),
  integrations: [mdx(), sitemap()],
  vite: { plugins: [tailwindcss()] }
});
