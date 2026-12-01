# Tag Tweak Test

Blog for Analytics/tag related content. Fixes and ideas for your data marketing stack. Lots of info from actual experiences.

Live at <https://tagtweaktest.com>.

## Stack

- [Astro](https://astro.build) 5 with `output: 'server'` (SSR), so pages render on request rather than at build time.
- [`@astrojs/cloudflare`](https://docs.astro.build/en/guides/integrations-guide/cloudflare/) adapter, running on Cloudflare Workers with static assets served from `dist/`.
- MDX, sitemap and RSS integrations, styled with Tailwind CSS 4. See the [design guide](DESIGN.md) for the light and dark themes.

## Project layout

```
src/
  content/blog/     Blog posts (.md / .mdx)
  content/config.ts Frontmatter schema for the blog collection
  pages/            Routes: index, about, contact, [...slug] (posts), rss.xml.js
  pages/api/        Server endpoints (contact form)
  components/       Header, Footer, PostCard, BaseHead (incl. Google Tag Manager), etc.
  layouts/          BlogPost layout
  consts.ts         Site title and description
wrangler.jsonc      Cloudflare Worker config
```

## Writing a post

Add a Markdown or MDX file to `src/content/blog/`. Frontmatter is validated by `src/content/config.ts`:

```yaml
---
title: 'Post title'
description: 'One-line summary'
pubDate: 'Oct 9 2026'
topic: 'Tagging' # optional, also accepts 'Analytics' or 'Site updates'
updatedDate: 'Oct 12 2026' # optional
---
```

There is no draft flag, so any file in that folder is published once deployed.

## Development

```bash
npm install
npm run dev       # Astro dev server
npm run build     # builds to dist/
npm run preview   # preview the build
```

To test Worker features locally (for example the contact form's email binding), build first and then run `npx wrangler dev`, which serves on port 8787.

## Cloudflare

`wrangler.jsonc` points the Worker at `dist/_worker.js/index.js`, serves `dist/` as assets through the `ASSETS` binding, and enables `nodejs_compat`. Deploy the built site with:

```bash
npm run build
npx wrangler deploy
```

## Contact form

`src/pages/contact.astro` posts to `src/pages/api/contact.ts`, which sends the message through the Cloudflare Email Service `send_email` binding (`EMAIL`, configured with `remote: true`). The endpoint redirects back to `/contact?sent=1` on success or `/contact?error=1` on failure, and the page shows the matching message. Sending requires the sender domain (`tagtweaktest.com`) to be onboarded in Cloudflare Email Service.

## Analytics

Google Tag Manager is loaded from `src/components/BaseHead.astro`.

## License

See [LICENSE](LICENSE).
