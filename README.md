# Ahmed Momen — Cinematic Developer Portfolio

**Live site:** https://momenx0.github.io/portfolio/

A scroll-driven, cinematic portfolio for **Ahmed Momen**, Full-Stack Software Engineer (.NET & Angular).
It presents engineering work as systems: a live 3D topology in the hero, a pinned horizontal case-study track,
interactive architecture diagrams, a technical ecosystem map and a pinned engineering-process sequence.

![Hero](docs/screenshots/hero.jpg)

---

## Contents

- [Sections](#sections)
- [Features and animations](#features-and-animations)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Build and preview](#build-and-preview)
- [Deployment (GitHub Pages)](#deployment-github-pages)
- [Updating content](#updating-content)
- [Adding a new project](#adding-a-new-project)
- [Collaborations and logos](#collaborations-and-logos)
- [Project structure](#project-structure)
- [Screenshots](#screenshots)
- [Content policy](#content-policy)

---

## Sections

| # | Section | What it does |
|---|---------|--------------|
| 00 | **Hero** | Full-screen 3D system topology (Three.js) that reacts to the pointer and scroll, split-text headline, magnetic CTAs, availability indicator, scroll cue. |
| 01 | **Engineering identity** | Statement that lights up word by word as you scroll, verified facts, eight capability modules. |
| 02 | **Selected work** | Pinned horizontal track on desktop (vertical on mobile). Each project has its own accent, a layered interface mockup and a full case study with an interactive architecture diagram. |
| 03 | **Government & enterprise** | Public-sector platforms delivered through Logicteca Solutions, with an orbit view and a clear statement of the relationship. Logo slots are configurable and empty by default. |
| 04 | **Technical ecosystem** | SVG constellation of five skill groups around a full-stack core, with cross-links and keyboard-accessible tabs. |
| 05 | **Engineering process** | Pinned seven-step sequence: Discovery → Architecture → Engineering → Integration → Testing → Deployment → Optimization. |
| 06 | **Track record** | Experience timeline, education and languages, from the CV only. |
| 07 | **Contact** | "Have a complex idea? Let's engineer it." Email with copy button, LinkedIn, GitHub. |

## Features and animations

- **Loader and curtain**: counter from 000 to 100, then a curtain reveal that hands off to the hero entrance.
- **Smooth scrolling** with Lenis, driven by the GSAP ticker so ScrollTrigger stays in sync.
- **GSAP ScrollTrigger**: pinned sections, a scrubbed horizontal track (`containerAnimation` reveals inside it), word-by-word text lighting, staggered reveals, progress HUD.
- **Three.js hero**: clients, gateway, services and database rings connected by edges with travelling packets; custom shader points; pointer glow; camera dolly on scroll. Lazy-loaded into its own chunk and paused when off screen.
- **Magnetic buttons** and a **contextual cursor** that labels what you are about to open (fine pointers only).
- **Case-study dialog** built on native `<dialog>`, with previous/next navigation and keyboard support.
- **Interactive architecture diagrams**: hover or focus a component to trace its connections.
- **Reduced motion**: with `prefers-reduced-motion`, pinning, scrubbing, smooth scroll and the 3D loop are switched off and content is shown statically.
- **Mobile**: horizontal track becomes a vertical list, the ecosystem becomes a full list, the process becomes a vertical timeline, and heavy effects are trimmed.
- **Accessibility**: skip link, semantic landmarks, labelled split text, visible focus states, keyboard-operable menu, tabs and dialogs.
- **SEO**: meta description, Open Graph and Twitter cards, JSON-LD `Person`, `robots.txt`, a `<noscript>` fallback.
- **Performance**: code-split vendor chunks, self-hosted variable fonts, no runtime requests to third parties.

## Tech stack

| Area | Choice |
|------|--------|
| Build | [Vite](https://vitejs.dev/) 8 |
| UI | React 19 + TypeScript (strict) |
| Motion | GSAP 3 + ScrollTrigger, Lenis |
| 3D | Three.js (custom shader material) |
| Fonts | Archivo Variable, JetBrains Mono, Instrument Serif (via Fontsource, self-hosted) |
| Hosting | GitHub Pages via GitHub Actions |

No backend, no analytics, no environment variables and no API keys are needed.

## Getting started

Requirements: **Node.js 20 or newer** (22 recommended, see `.nvmrc`) and npm.

```bash
git clone https://github.com/MOmenx0/portfolio.git
cd portfolio
npm ci
npm run dev
```

The dev server prints a local URL, usually `http://localhost:5173`.

## Build and preview

```bash
npm run build     # type-check + production build into dist/
npm run preview   # serve dist/ locally to check the production build
```

`npm run typecheck` runs the TypeScript check on its own.

The site can be served from a sub-path. Set `BASE_PATH` at build time:

```bash
BASE_PATH=/my-repo/ npm run build
```

## Deployment (GitHub Pages)

The workflow in [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml):

- runs on every **pull request** to `main` (build check only),
- runs on every **push to `main`** (build, then deploy to GitHub Pages),
- can be started by hand from the **Actions** tab (`workflow_dispatch`).

It sets `BASE_PATH` automatically: `/` for a `<username>.github.io` repository, and `/<repo-name>/` for any other repository.

**One-time setup** after the first push:

1. Open the repository on GitHub → **Settings** → **Pages**.
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.
3. Push to `main` (or re-run the workflow). The live URL appears in the workflow summary and under **Settings → Pages**.

To use a custom domain, add it under **Settings → Pages**, add a `public/CNAME` file containing the domain, and set `BASE_PATH` to `/` in the workflow.

## Updating content

**All text lives in one file: [`src/data/portfolio.ts`](src/data/portfolio.ts).** Edit it, commit, push to `main`, and the site redeploys.

- `profile`: name, role, headline, summary, email, LinkedIn, GitHub, availability line.
- `domains`: the eight capability modules in the identity section.
- `projects`: the case studies (see below).
- `collaborations`: the public-sector section and its disclaimer.
- `skills`, `process`, `experience`, `education`, `languages`.

Lines marked `// REVIEW` are wording drafted from the CV that should be checked before publishing widely.
Section ids and menu labels are in `src/components/sections.ts`. Colors and fonts are CSS variables at the top of `src/styles/global.css`.

## Adding a new project

1. Open `src/data/portfolio.ts` and copy an existing object in the `projects` array.
2. Give it a new, unique, URL-safe `id` and fill in the fields:

   | Field | Notes |
   |-------|-------|
   | `name`, `category`, `context`, `role` | `context` should describe who it was for exactly as you are allowed to say it. |
   | `accent` | Any CSS color. It drives the project's whole visual identity. |
   | `summary`, `problem` | What it does and the problem it solves. |
   | `contribution`, `challenges` | One point per line. |
   | `stack` | Technologies shown on the card. |
   | `architecture` | Layers for the diagram, top to bottom: `{ label, items[] }`. |
   | `impact` | **Verified outcomes only.** Leave as `[]` when nothing is verified. |
   | `images` | Optional. Put files in `public/projects/` and list them as `"projects/my-shot.webp"`. Without images, an abstract interface mockup is drawn. |
   | `links` | Optional `{ label, href }` items (live site, repo, write-up). |
   | `visible` | Set to `false` to hide a project without deleting it. |

3. Order in the array is the order on the site. Counters (`01 / 08`) update automatically.
4. Run `npm run dev` to check it, then push.

To remove a project, delete its object or set `visible: false`.

## Collaborations and logos

The government and enterprise section is driven by `collaborations` in the data file. Each item has a `name`, `sector`, `relationship`, the `projectIds` it links to, and a `logo` path.

- **Logos are empty on purpose.** Only add an official logo (under `public/logos/`, then set `logo: "logos/file.svg"`) when you are authorised to use it.
- The relationship text and the disclaimer state that these platforms were delivered through Logicteca Solutions, and do not imply a direct contract, partnership or endorsement. Keep that accurate if you edit it.

## Project structure

```
.
├── .github/workflows/deploy.yml   # CI build + GitHub Pages deploy
├── docs/screenshots/              # README images
├── public/                        # favicon, og image, robots.txt, .nojekyll
├── src/
│   ├── data/                      # portfolio.ts (all content) + types.ts
│   ├── components/                # Loader, Cursor, Hud/menu, SplitText, Magnetic
│   ├── lib/                       # motion helpers (GSAP, Lenis), useGsap hook
│   ├── sections/                  # hero, identity, projects, institutions,
│   │                              # stack, process, experience, contact
│   ├── styles/global.css          # design tokens and shared styles
│   ├── App.tsx
│   └── main.tsx
├── index.html                     # SEO meta, JSON-LD, noscript fallback
└── vite.config.ts
```

## Screenshots

| | |
|---|---|
| ![Selected work](docs/screenshots/projects.jpg) | ![Case study](docs/screenshots/case-study.jpg) |
| ![Institutions](docs/screenshots/institutions.jpg) | ![Ecosystem](docs/screenshots/ecosystem.jpg) |
| ![Process](docs/screenshots/process.jpg) | ![Contact](docs/screenshots/contact.jpg) |

**Mobile**

![Mobile](docs/screenshots/mobile.jpg)

## Content policy

- Every name, role, figure and outcome on the site comes from Ahmed's CV or from details he provided. Nothing is invented.
- Public-sector work is described as delivered through his employer, not as direct contracts.
- No phone number, API keys, credentials or private configuration are stored in this repository.

---

© Ahmed Momen. Code may be reused for learning; the content and personal information may not.
