An App that generates pdfs as if they are hand written for my assignments 😉

Built with Vite, React, React Router and Tailwind CSS, and served as a static SPA on
Cloudflare Workers at https://writing.nandanvarma.com. PDF generation (pdf-lib and the
handwriting fonts) is loaded on demand.

```bash
pnpm install
pnpm dev      # http://localhost:3000
pnpm build
pnpm deploy   # cf deploy
```
