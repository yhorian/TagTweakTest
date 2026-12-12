# Tag, Tweak, Test design guide

Use this guide for the orange homepage design and its dark counterpart. The homepage should tell readers what the site covers, offer one useful place to start, and make the rest of the articles easy to find.

[Light prototype](tag-tweak-test-orange-prototype.html) · [Dark prototype](tag-tweak-test-orange-dark-prototype.html)

## Colour

Reserve orange for the headline accent, links, focus and selected controls. Warm surfaces keep the archive visually quieter than the hero. In dark mode, use near-black brown for the archive, lift the featured card onto a lighter surface, and use orange with dark text for filled controls.

| Role | Light | Dark |
| --- | --- | --- |
| Page background | `#FFF6EB` | `#1E1511` |
| Featured card (`surface-featured`) | `#FFF6EB` | `#573426` |
| Primary text | `#321C14` | `#FFF3E8` |
| Secondary text | `#694B40` | `#D6B7A8` |
| Hero background | `#812D12` | `#3F2117` |
| Hero text | `#FFFAF4` | `#FFF4E9` |
| Hero highlight | `#FFC285` | `#FFAE73` |
| Links on content surfaces | `#8D3210` | `#FFAE73` |
| Focus ring | `#9C3B15` | `#FFAE73` |
| Selected filter fill and text | `#812D12` / `#FFFAF4` | `#FFAE73` / `#2D160D` |
| Diagram background | `#FFDFC1` | `#2A1710` |
| Diagram border | `#DDA780` | `#7D4F39` |
| Article dividers | `#E4C6B2` | `#54372B` |
| Article row hover, table zebra rows | `#FFEAD9` | `#2E201A` |
| Table header row | `#FFDFC1` | `#41261B` |
| Code block background | `#FFFAF4` | `#221610` |

In dark mode the featured card sits one clear step above the hero (1.34:1) and the diagram is a darker well inside it, so hero, card and diagram stay distinct. Secondary text keeps at least 5.8:1 and links 6:1 on the dark card. Code uses the Shiki themes `github-light-high-contrast` and `github-dark-default`, which keep every token, comments included, at 4.5:1 or more on the code background.

## Type and layout

- Use Aptos, Segoe UI or the system sans-serif for reading. Use a system monospace for dates, topic labels and technical details such as request paths.
- Set the hero heading between `3rem` and `6.3rem`, with a tight line height and one line in the accent colour. Keep the intro to about 36 characters per line and article summaries to about 52.
- Cap content at `74rem`. Use `2rem` side gutters starting at `42rem` and `1rem` below that. Stack the hero intro above the featured guide below `42rem`. Let navigation and filter buttons wrap when space is tight.
- On wide screens, align the article date, title and summary, and topic in three columns. On narrow screens, put the date and topic together above the title and summary.

## Components and content

- **Header.** Pair the compact code mark with the full site name. Put Articles first in the navigation so returning readers can jump straight to the index, followed by About and Contact.
- **Featured guide.** Use one lead article, a short description and an underlined reading link. When a diagram clarifies the article, use it to show the actual concept. The Google Tag Gateway card traces a request from the browser through CloudFront to `fps.goog`, with `/metrics/` highlighted.
- **Article index.** Default to All and sort newest first. Use Tagging, Analytics and Site updates for this collection. Keep titles specific enough to distinguish related posts and use summaries to tell readers what they can learn.
- **Filters.** Use labelled buttons with a clear filled selection and `aria-pressed`. Keep focus on the button after filtering and announce the result count. Show the full article list when scripting is unavailable.
- **Accessibility.** Include a skip link and visible keyboard focus. Make titles actual links and keep reading links underlined. Use text and control state to convey meaning alongside colour. Check text contrast on the surfaces it appears on in both themes.

## Astro implementation

- Theme values live in [global.css](src/styles/global.css). Tailwind utilities use semantic names such as `bg-surface`, `text-ink-muted` and `bg-selected`. The same classes apply in both themes. The browser's colour scheme preference selects the palette.
- The [homepage](src/pages/index.astro) uses the Astro blog collection. The featured guide is the post with `featured: true` in its frontmatter (optional `featuredBlurb`), falling back to the newest post. The request-path diagram only renders for the Google Tag Gateway article. The index uses each article's optional `topic` frontmatter. Articles without a topic appear under All.
- The shared masthead and footer carry the theme across the article, About and Contact pages. Keep long-form content within the reading width. Paragraphs, lists and headings stop at `66ch` (about 65 to 75 characters a line), while code blocks and tables use the full column.
- Code blocks and wide tables scroll within that column. A local rehype plugin ([rehype-table-scroll](src/plugins/rehype-table-scroll.mjs)) wraps each article table in a focusable, labelled scroll region. Shiki already makes code blocks focusable. Edge shadows show which side has more content. They use scroll-state container queries, with a scroll-driven animation fallback and a background-attachment fallback after that.
