# handwriting

Turn typed text into a PDF that looks handwritten, entirely in the browser.
Live at [writing.nandanvarma.com](https://writing.nandanvarma.com).

This is the rendering half of the handwriting pipeline. The model that
synthesizes the handwriting strokes lives in the sibling repo
[`font-synthesis`](https://github.com/nandan-varma/font-synthesis):

```
text ──▶ font-synthesis (Graves LSTM + MDN RNN) ──▶ stroke sequences / SVG renders
                                                          │
                                                          ▼
                                        TTF handwriting fonts in public/fonts/
                                                          │
text ──▶ handwriting (this repo): pdf-lib + fontkit embed the fonts ──▶ PDF
```

`font-synthesis` generates the handwriting itself; this app embeds the
resulting handwriting fonts and lays text out into downloadable PDFs. The TTF
files in `public/fonts/` are checked-in assets — converting fresh
`font-synthesis` output into new TTFs is currently a manual step outside this
repo.

## How it works

- Vite + React 19 + React Router single-page app, styled with Tailwind CSS v4,
  deployed as a static Cloudflare Worker.
- `src/utils/pdf.ts` loads `pdf-lib` and `@pdf-lib/fontkit` on demand, embeds
  10 handwriting fonts (`public/fonts/QE*.ttf`) plus `Ubuntu-R.ttf` as the
  fallback for characters outside the handwriting set, wraps words onto pages,
  and draws one glyph at a time.
- A small seeded PRNG picks fonts and adds subtle per-letter baseline jitter, so
  the same text + seed produces a reproducible PDF. Clicking **Preview** picks
  a new seed; typing re-renders the preview after a 250 ms debounce.
- Layout controls (preset, font size, line height, margin, letter gap, color)
  are validated before PDF generation; generation errors are shown in the
  preview pane.
- Font bytes are fetched once and cached across regenerations.

## Develop

Requires Node.js (tests use native TypeScript stripping; verified on Node 26)
and pnpm 11.

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm typecheck
pnpm lint
pnpm test
pnpm build      # cf build → Cloudflare Worker bundle
pnpm deploy     # cf deploy
```

## Project layout

- `src/pages/HomePage.tsx` — split editor/preview layout.
- `src/components/` — controls, text input, PDF preview, providers, UI
  primitives.
- `src/utils/pdf.ts` — PDF layout and font embedding.
- `src/utils/defaults.ts` — default text and size presets.
- `tests/pdf.test.ts` — `node:test` coverage for PDF generation, pagination,
  seeded randomness, color parsing, and font assets.
- `public/fonts/` — 10 handwriting TTFs + Ubuntu-R fallback.
- `cloudflare.config.ts` — Worker name, assets SPA fallback, custom domain.
