<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/header-dark.svg">
  <img src="assets/header-light.svg" alt="AlbIT. Websites, apps and the systems behind them. AlbIT AB, Stockholm and Gävleborg, Sweden." width="100%">
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/terminal-dark.svg">
  <img src="assets/terminal-light.svg" alt="Terminal: a push to main runs gitleaks, tests, build, post-build checks, copy tone and SEO checks before it reaches production." width="100%">
</picture>

<img src="assets/divider.svg" alt="" width="100%">

## About

[AlbIT AB](https://www.albit.se/en/) is a Swedish company that builds and looks after websites, apps and the tools behind them for small businesses. Alongside the client work we build a few products of our own.

- Based in Stockholm and Gävleborg, working with businesses across Sweden
- Client work: static-first sites that load fast, read well and bring in enquiries
- Own products: [Birdy](https://birdy.community), bird identification on Android, and [LoopLead](https://www.looplead.se/)
- Almost all of the code lives in private repositories, so the links below go to what is running

<img src="assets/divider.svg" alt="" width="100%">

## Stack

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/stack-dark.svg">
  <img src="assets/stack-light.svg" alt="Web: Astro, React, Next.js, TypeScript, Tailwind. Mobile: Kotlin Multiplatform, React Native, Expo. Data: Supabase, Postgres, RLS, Edge Functions. Commerce: Shopify, product sync, feeds, conversion tracking. Quality: Playwright, axe, Vitest, gitleaks, GitHub Actions." width="100%">
</picture>

| Area | Tools and concepts |
|------|--------------------|
| **Languages** | TypeScript, JavaScript, Kotlin, SQL (PL/pgSQL), Python, HTML, CSS, Shell |
| **Web** | Astro, React, Next.js, Vite, Tailwind CSS, static-first builds with serverless functions and cron on Vercel |
| **Mobile** | Kotlin Multiplatform, Compose Multiplatform, SQLDelight, on-device ML with LiteRT, React Native with Expo |
| **Data and backend** | Supabase (Postgres, Auth, Row Level Security, Edge Functions on Deno), Drizzle ORM, Neon, migrations, SQL contract tests |
| **Commerce and marketing** | Shopify (catalogue sync, campaign attribution), Google Ads conversion tracking with Consent Mode v2, Web3Forms, 46elks for SMS and voice |
| **AI** | OpenAI API with a corpus generated from the built pages and evaluation tests, on-device models, AI coding agents inside a tested and reviewed workflow |
| **Quality** | Playwright, axe-core, Vitest, Jest, node:test, linkinator, ktlint, detekt, gitleaks, GitHub Actions |

<img src="assets/divider.svg" alt="" width="100%">

## Selected work

### [albit.se](https://www.albit.se/en/)

The company site, in Swedish and English. A static Astro site with dependency-free serverless functions on Vercel, where a push to `main` is a release.

- The pre-push hook runs gitleaks, the test suites and a full build, then checks the built HTML: anchors without a target, images without `srcset`, copy tone and SEO
- More than 80 test files in plain Node lock decisions in place, so a price, a promise in the copy or a tracking name cannot change by accident
- Playwright with axe-core checks colour contrast at WCAG AA on every page in the sitemap, at 1440 and 390 px, with no exceptions
- Per-page CSS layers stay under a 16 kB budget so they can be inlined in the head
- A site assistant on the OpenAI API answers from a corpus generated from the built pages, with evaluation and release tests

More on the method: [How we build](https://www.albit.se/en/how-we-build/)

`Astro` `TypeScript` `Vercel` `Playwright` `axe-core` `gitleaks`

### [Birdy](https://play.google.com/store/apps/details?id=se.birdy.android)

Identifies birds from a photo or a sound, directly on the phone, with a field guide to 839 European species. An AlbIT product, live on Google Play since June 2026. Site: [birdy.community](https://birdy.community)

- Kotlin Multiplatform with Compose Multiplatform, with `expect`/`actual` for camera, ML, audio and PDF
- All identification runs on the device. No accounts, no analytics and no ads in the app
- 2,066 species photos in WebP ship as a Play Asset Delivery pack, and the species database is validated and built in CI
- A Python content pipeline prepares the species data
- CI runs ktlint, detekt, unit tests and a check that the licence list matches the release dependencies

`Kotlin` `Compose Multiplatform` `SQLDelight` `LiteRT` `Python`

### Slagugglan: three storefronts, one Shopify checkout

[slagugglan.se](https://www.slagugglan.se/), [hundluckan.se](https://hundluckan.se/) and [cress.slagugglan.se](https://cress.slagugglan.se/). Static Astro sites for a Swedish shop in dog, hunting and fishing gear. Shopify owns price, stock and checkout, the sites own everything the visitor sees before that.

- Every build of slagugglan.se syncs the catalogue from Shopify. A cron guard looks for changes every ten minutes and starts a deploy only when the catalogue differs
- If the sync fails, the build fails and the last working version stays up. If more products than a set cap vanish between two builds, they are kept for one more build, since the list from Shopify may be incomplete
- More than 1,200 redirects from the old shop's addresses, generated by a script
- Links from hundluckan.se into the shop take their campaign name from a closed TypeScript union, so a typo fails `astro check` and never reaches the client's statistics
- One `verify` command before release: Vitest, `astro check`, build, a check of the built output and a link check
- A weekly job compares the Swedish hunting ordinance with the parliament's open data and opens an issue when the text changes

`Astro` `TypeScript` `Shopify` `Vercel Cron` `Vitest`

### Cockpit *(internal)*

The tool we run the company from: customers, tasks, calendar and follow-up in one place. Not public.

- Vite, React 19, TypeScript, Tailwind and React Router
- Supabase Postgres, Auth and Edge Functions on Deno. No public sign-up: Row Level Security plus an allowlist
- SQL contract tests run the real migrations in PGlite
- CI runs gitleaks pinned by checksum over the full history, Vitest, ESLint, the build and Deno tests for the edge functions

`React` `TypeScript` `Supabase` `Postgres` `Deno`

### [LoopLead](https://www.looplead.se/)

Weekly check-ins and 1:1s for managers. An AlbIT product. The marketing site is Vite and React with every page rendered to static HTML at build time, in Swedish and English.

`React` `Vite` `Supabase` `Tailwind CSS`

<details>
<summary><b>Client sites</b></summary>

<br>

| Client | Live site | Case |
|--------|-----------|------|
| **Advokatfirman Lagercrantz AB** | [advokatl.se](https://www.advokatl.se/) | [Case](https://www.albit.se/en/work/advokatfirman-lagercrantz/) |
| **Bra Bygg i Kristinehamn AB** | [brabyggab.com](https://www.brabyggab.com/) | [Case](https://www.albit.se/en/work/bra-bygg/) |
| **Jona Netsman Trädgårdsdesign AB** | [jonanetsman.se](https://www.jonanetsman.se/) | [Case](https://www.albit.se/en/work/jona-netsman/) |
| **Bollnäs El & Energikonsult AB** | [bollnas-elenergi.se](https://bollnas-elenergi.se/) | [Case](https://www.albit.se/en/work/bollnas-el-energi/) |
| **Hagfors Måleri RT AB** | [hagforsmaleri.se](https://hagforsmaleri.se/) | [Case](https://www.albit.se/en/work/hagfors-maleri/) |
| **KES Drag & Gripstrumpor AB** | [dragstrumpor.com](https://dragstrumpor.com/) | [Case](https://www.albit.se/en/work/kes-dragstrumpor/) |
| **Hareem Bilal** | [hareembilal.org](https://hareembilal.org/) | [Case](https://www.albit.se/en/work/hareem-bilal/) |
| **Scholarship Baji** | [scholarshipbaji.eu](https://www.scholarshipbaji.eu/) | [Case](https://www.albit.se/en/work/scholarship-baji/) |

All cases: [albit.se/en/work](https://www.albit.se/en/work/)

</details>

<img src="assets/divider.svg" alt="" width="100%">

## How we work

**Building**

- **Written down before it is built.** Larger work starts as a short design and a plan in the repository, so the reasons are still there a year later
- **Static first.** Most sites are plain HTML at the edge, with small serverless functions where something has to happen
- **Decisions are locked by tests.** When something is decided, a test guards it, so a later change cannot quietly undo it
- **Copy is checked like code.** Every claim about a client has to be backed by the case page and the client's own repository, and a tone guard reads the built pages before release
- **Budgets, not hopes.** Layout shift, page weight and render-blocking resources have limits in the test suite
- **Accessibility is a release requirement.** Text has to pass WCAG AA before a page ships
- **Secrets stay local.** gitleaks runs before every commit, before every push and again in CI

**Working with AI agents**

- **Small tasks, one at a time.** Larger jobs are split into tasks. An agent takes one task in its own git worktree, and the result is reviewed before the next one starts
- **The right model for the job.** Mechanical work goes to a small model, most work to a mid-sized one, and building, debugging and review to the strongest
- **A second pair of eyes where it matters.** Changes that touch security, logic, data, payments or sign-in get a separate review on top of the tests
- **The rules live next to the code.** Each repository carries its own written rules, and the agents read them before they touch anything
- **Lessons are kept.** When something goes wrong, or works better than expected, it is written down and read before the next job of the same kind
- **People decide.** Agents do the routine work inside the same tests and checks as everything else. What gets pushed, published or sent to a client is decided by a person

<img src="assets/divider.svg" alt="" width="100%">

## Background

The founder, in short:

- Computers since 2009, on GitHub since 2015
- Founded and ran Digital Vårdplan UF from 2017 to 2019, which won Innovation of the Year at the Swedish Junior Achievement championships
- University studies at Uppsala University, alongside certifications and private courses
- In sales since 2020, which is where you learn to explain something technical to someone who has other things to do
- Certifications in IT security, and products of our own since 2022

<img src="assets/divider.svg" alt="" width="100%">

## Contact

<div align="center">

[albit.se](https://www.albit.se/en/) · [albin@abrahamssons.se](mailto:albin@abrahamssons.se) · [Instagram](https://www.instagram.com/albit.ab/) · [Facebook](https://www.facebook.com/albit.ab/)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/footer-dark.svg">
  <img src="assets/footer-light.svg" alt="AlbIT. albit.se, Sweden." width="100%">
</picture>

</div>
