# Meta Tag Generator

Generate complete SEO and social media meta tags for any page — title, description, viewport, robots, canonical, keywords, Open Graph and Twitter Cards — with a live preview of how your page looks in Google results and on social media. Copy the ready-to-paste HTML straight into your page head.

**Live:** [meta-tag-generator.itsjust.tools](https://meta-tag-generator.itsjust.tools)

## Features

- **100% client-side** — all tags are generated instantly in your browser; nothing is sent to a server
- Full-width responsive canvas with the shared `ToolShell` layout
- Live **search snippet preview** (Google-style) and **social previews** (Open Graph + Twitter/X card)
- Character budgets with live counters: title ~60 chars, description ~160 chars, with truncation warnings
- **Sample presets** (blog post, homepage, product page, private/noindex)
- **Clear / reset** with full **undo / redo** history
- **Copy to clipboard** for the generated HTML and the canonical URL
- **Import / export** as `.itsjust.json` plus a **shareable URL** that restores the exact configuration
- Real, working keyboard shortcuts and ≥44×44px touch targets

## Generated tags

| Group       | Tags                                                                                                                                               |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Page basics | `<title>`, `meta name="description"`, `meta name="viewport"`, `meta name="robots"` (index/noindex), `link rel="canonical"`, `meta name="keywords"` |
| Open Graph  | `og:title`, `og:description`, `og:site_name`, `og:type` (website/article/product), `og:url`, `og:image` (+width/height), `og:locale`               |
| Twitter/X   | `twitter:card` (summary/summary_large_image), `twitter:title`, `twitter:description`, `twitter:site`, `twitter:creator`, `twitter:image`           |

## Keyboard shortcuts

| Key                              | Action              |
| -------------------------------- | ------------------- |
| `U`                              | Copy generated HTML |
| `G`                              | Copy canonical URL  |
| `S`                              | Copy shareable link |
| `Ctrl`/`⌘` + `Z`                 | Undo                |
| `Ctrl`/`⌘` + `Y` / `Shift` + `Z` | Redo                |
| `Ctrl`/`⌘` + `B`                 | Toggle sidebar      |
| `Ctrl`/`⌘` + `?`                 | Show all shortcuts  |

## Development

```bash
npm ci
npm run build -w @itsjust/core
npm run dev
```

Run the checks used by CI:

```bash
npm run lint
npm run format:check
npx tsc --noEmit
CI=true npm test -- --coverage
node scripts/preflight.mjs
npx playwright test
```
