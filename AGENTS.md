# AGENTS.md

Notes for agents working on Tag, Tweak, Test (Astro 5, Tailwind v4, deployed to Cloudflare Workers). Visual rules live in [DESIGN.md](DESIGN.md) and the tokens in [src/styles/global.css](src/styles/global.css). This file records the decisions behind them as lightweight ADRs. Add a new ADR when you change one of these decisions; do not rewrite history, mark the old one superseded.

## Working conventions

- Run `npm run build` before pushing. There is no test suite; `node src/plugins/rehype-table-scroll.test.mjs` covers the table plugin.
- Prefer platform features and existing tokens over new dependencies. Check Modern Web Guidance (`npx -y modern-web-guidance@latest search "<pattern>"`) before building a UI pattern from scratch.
- Design critiques are archived in `.impeccable/critique/` (untracked). Finding IDs such as F5 below refer to the 2026-12-12 critique.
- Try larger design changes in a separate git worktree first. When several agents edit in parallel, give each one exclusive files and build once afterwards, not inside each agent.

## ADR-001: DESIGN.md and global.css are the design source of truth

- **Status:** Accepted, 2026-12-12
- **Context:** The orange light and dark design started as HTML prototypes, then moved into Astro. The 2026-12-12 critique found the code and the doc had drifted (container width, dark featured surface).
- **Decision:** DESIGN.md describes intent and the colour table; `global.css` holds the tokens as CSS variables, exposed to Tailwind through `@theme inline` with semantic names (`bg-surface`, `text-ink-muted`, `bg-surface-featured`). Components use semantic utilities only, never raw hex values. The theme follows `prefers-color-scheme`.
- **Consequences:** Any token change updates both files in the same commit.

## ADR-002: Dedicated featured surface so dark mode keeps its lift

- **Status:** Accepted, 2026-12-12 (critique F3)
- **Context:** In dark mode the featured card (`#2b1c16`) was darker than the hero (`#3f2117`), so hero, card and archive merged. `--surface-raised` is shared by fields, the skip link and table headers, so changing it had side effects.
- **Decision:** Add `--surface-featured` (light `#fff6eb`, dark `#573426`) for the featured card and diagram endpoints. Darken the dark diagram well to `#2a1710` and strengthen `--diagram-border`.
- **Consequences:** Card vs hero is 1.34:1 in dark, and all text on the card keeps AA contrast. New raised surfaces should pick a token by role rather than reuse `surface-raised`.

## ADR-003: Article pages carry the homepage design system

- **Status:** Accepted, 2026-12-12 (F4, F6, F9, F19, F21)
- **Context:** Readers spend most time on articles, but articles used the stock Astro template and ended in the footer.
- **Decision:**
  - The article header shows the description as a lede and mono metadata (date · reading time · topic link).
  - Show a contents list when a post has 3 or more h2s: a `<details>` below 80rem, a sticky aside at 80rem and up, with IntersectionObserver scrollspy (`aria-current`).
  - End every article with "Keep reading" (previous and next by date), "More in {topic}" linking to `/?topic=<Topic>#articles`, an "Ask a question" link and "Back to top".
  - Non-article pages (About, 404) use `src/layouts/Page.astro`, which has no date.
- **Consequences:** Heading anchor links are not built yet.

## ADR-004: Markdown tables become focusable scroll regions

- **Status:** Accepted, 2026-12-12 (F5)
- **Context:** Wide tables and code overflowed on phones with no cue and were not keyboard-scrollable.
- **Decision:**
  - A zero-dependency rehype plugin (`src/plugins/rehype-table-scroll.mjs`, registered in `astro.config.mjs` and inherited by MDX) wraps each table in `div.table-scroll[role=region][tabindex=0]` with an aria-label taken from the first header. Shiki already makes `pre` focusable.
  - Scroll shadows use scroll-state container queries, then fall back to scroll-driven animation, then to scrolling backgrounds.
  - Columns are never hidden.
- **Consequences:** Very wide tables, such as the Gateway hits table, still scroll with tall rows. Stacking rows on narrow screens is an open follow-up.

## ADR-005: Dual Shiki themes for code

- **Status:** Accepted, 2026-12-12 (F15)
- **Context:** The default `github-dark` was a cool slate in both themes, and its comments measured 3.0:1 contrast.
- **Decision:**
  - Use `github-light-high-contrast` and `github-dark-default` with `defaultColor: false`.
  - `global.css` switches between them on `prefers-color-scheme`.
  - Code sits on the warm `--surface-sunken`.
- **Consequences:** The lowest code-token contrast is 4.85:1 in light and 5.74:1 in dark (computed). Check before swapping themes, because `github-light` fails on the warm background.

## ADR-006: Content model: featured post and description length

- **Status:** Accepted, 2026-12-12 (F23, F24)
- **Decision:**
  - The homepage feature is the post with `featured: true` (optional `featuredBlurb`), falling back to the newest post.
  - The request-path diagram renders only for the Google Tag Gateway article.
  - `description` is capped at 160 characters in the zod schema.
  - Posts must not contain a body `#` h1; the title is the h1.
- **Consequences:** A description over 160 characters fails the build, which is intended.

## ADR-007: Homepage filter state lives in the URL

- **Status:** Accepted, 2026-12-12 (F17)
- **Decision:**
  - The topic filter reads `?topic=` on load and writes it with `history.replaceState`.
  - The visible count ("3 Tagging articles") is the only live region.
  - Buttons keep `aria-pressed`, and the full list shows without JavaScript.
- **Consequences:** Topic links from articles and shared links land on the filtered index.

## ADR-008: Contact form is progressively enhanced

- **Status:** Accepted, 2026-12-12 (F2, F22)
- **Context:** A failed send redirected to an empty form and lost the message.
- **Decision:**
  - The native POST still works without JavaScript.
  - With JavaScript, the form submits by `fetch` with `Accept: application/json`, keeps the values on failure, shows the error in a `role=alert` region, and blocks double submits.
  - `api/contact.ts` returns JSON for those requests, treats a missing `EMAIL` binding as a failure (503), and validates and trims fields.
  - The destination address stays server-side only.
- **Consequences:** The error copy offers no alternative contact address until a public one is chosen.

## ADR-009: Copy voice and no placeholders in production

- **Status:** Accepted, 2026-12-12 (F10, F13, F18)
- **Decision:**
  - The site speaks in the author's first person (About names Liam Martin).
  - The hero slogan is "Tag it. Tweak it. Test it." with no eyebrow label.
  - Placeholder text is never shipped. The proposed About role/experience box and the contact fallback email were removed before publishing.
- **Consequences:** The Contact page still says "Contact us" and "We'll get back to you", which needs aligning with the first-person voice.

## Open follow-ups

- Add a role and experience paragraph to About (author copy needed).
- Choose a public contact email for the contact error fallback, or keep none.
- Align the Contact page voice with ADR-009.
- Heading anchor links on articles (ADR-003).
- Stack wide table rows on phones (ADR-004).
- Visually check dark-mode code blocks (ADR-005 is computed only).
- A raster 1200×630 social preview image (critique F28).
- Year grouping or pagination once the archive grows (critique F29).
- Filter buttons are 32px visually with a 44px hit area; revisit if they feel small on touch.
