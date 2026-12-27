# enisgjinii.github.io

Portfolio of Enis Gjini. Vite, Three.js, GSAP and Lenis, deployed to GitHub Pages as static files.

## Commands

```bash
pnpm install
pnpm dev          # local server
pnpm build        # writes dist/
pnpm preview      # serve dist/ locally
GITHUB_TOKEN=$(gh auth token) pnpm github-data   # refresh public/github.json
```

Needs Node 22 or newer and pnpm.

## Where to edit

| What | File |
| :-- | :-- |
| Email, WhatsApp, Calendly, hidden repositories | `src/config.js` |
| Projects and case studies (English and Albanian) | `src/data/projects.js` |
| Services | `src/data/services.js` |
| Fiverr reviews | `src/data/testimonials.js` |
| More live work (thumbnails in `public/media/work`) | `src/data/archive.js` |
| Fiverr rating, services and prices | `src/data/fiverr.js` |
| English page text | `index.html` |
| Albanian page text | `src/i18n/sq.js` |
| Colours, fonts and spacing | `src/styles/base.css` |

Contact buttons appear once their value in `src/config.js` is filled in. Until `email` is set, the contact form copies the message and opens LinkedIn.

## Structure

```
index.html             page markup, meta tags and JSON-LD
src/main.js            start-up order
src/config.js          contact details and settings
src/data/              projects, services, testimonials
src/i18n/              language switch and Albanian text
src/modules/           one file per behaviour (scroll, nav, projects, contact…)
src/three/             lamp model, shared stage, hero scene, configurator
src/styles/            base, chrome (nav, dialogs, footer), sections
public/                media, icons, robots, sitemap, 404, GitHub snapshot
scripts/github-data.mjs   saves the contribution graph at build time
.github/workflows/deploy.yml   builds and deploys
```

## Deploying

Push to `main`. The workflow builds the site and publishes it, and also runs every morning to refresh the contribution graph. For a new copy of the repository, first set **Settings → Pages → Source** to **GitHub Actions**. For a project page rather than a user page, change `base` in `vite.config.js` and the absolute `/media` and `/github.json` paths.

## Notes

- The lamp is built from code, so there is no model file and Draco or KTX2 aren't needed.
- On phones the hero shows a rendered image and starts live 3D on the first touch or scroll.
- With reduced motion switched on, there is no preloader, pinning, smooth scrolling or custom cursor.
