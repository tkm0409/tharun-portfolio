# tharunkumaronline

Personal portfolio of Tharun Kumar Maddala, AI Engineer Lead. Built with [Astro](https://astro.build), plain CSS and a little TypeScript. Light and dark themes, responsive from 320px phones to wide desktops.

## Develop

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # static site in dist/
npm run check     # type-check .astro and .ts files
```

## Where things live

| Path | What |
| --- | --- |
| `src/data/site.ts` | All content: profile, stats, projects, skills, experience, awards, certifications |
| `src/pages/index.astro` | The one-page site, assembled from the section components |
| `src/components/` | One component per section (`Hero`, `Work`, `Skills`, `Experience`, `Recognition`, `Certifications`, `Contact`) plus `Nav` and `Footer` |
| `src/layouts/Page.astro` | Head tags, structured data (JSON-LD) and global scripts for the main page |
| `src/styles/site.css` | Design tokens (colours for both themes, type) and shared UI |
| `src/scripts/site.ts` | Copy email, theme toggle, smooth in-page scrolling, scroll reveals |
| `src/pages/llms.txt.ts`, `src/pages/sitemap.xml.ts` | `/llms.txt` for AI answer engines and `/sitemap.xml`, both generated from `site.ts` |
| `src/assets/` | Award and event photos, optimised to WebP at build time |

To update content, edit `src/data/site.ts`. To add a photo, drop it in `src/assets/awards` or `src/assets/moments` and import it there.

The 404 page and the share card (`/og`) still use the mascot cast in `src/lib/cast.ts` with `src/styles/legacy.css`.

## Deploy

Static output, so Vercel deploys it with zero config (framework preset: Astro).

## Share card

`src/pages/og.astro` is the 1200x630 link-preview image. After changing it, run `npm run dev` and then `npm run og` to re-render `public/og-image.jpg`.
