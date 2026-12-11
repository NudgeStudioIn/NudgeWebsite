# Nudge Studio website

The marketing site for Nudge Studio, built with Next.js (App Router), React and TypeScript. The page is prerendered as static HTML; the scroll and hover animations hydrate on the client.

## Getting started

```bash
npm install
npm run dev     # http://localhost:3000
npm run lint
npm run build   # production build
```

## Structure

```
src/
  app/                 layout (fonts, metadata), page, global styles, icon
  content/site.ts      all copy and data: projects, services, process, contact
  components/
    SiteHeader/        fixed nav, scroll progress, active section, mobile menu
    Hero/              liquid canvas background + wordmark entrance
    StudioStatement/   pinned scroll scene: the blue flood pushes the statement aside
    SelectedWork/      filterable project list with hover/tap media reveal and rail
    Services/          hover-to-expand services list with rail marker and counter
    Process/           four steps with a scroll-drawn rail (only the rail is a client component)
    Contact/           contact block and footer (server component)
  lib/
    format.ts          pure helpers (server- and client-safe)
    motion.ts          useAnimationFrame hook, shared constants
    work.ts            filter/gradient logic for the work list
public/brand/          logo and wordmark SVGs
```

Edit content in `src/content/site.ts`; components only handle presentation and motion.

### Project media

Each project can show an image or looping video when its row opens. Put the file in `public/` (e.g. `public/work/jixsaw.svg`) and set `media: "/work/jixsaw.svg"` on the project. Without media, the row shows its discipline gradient.

## Deployment

`vercel.json` sets the framework to Next.js, so the Vercel project builds this with no extra configuration.
