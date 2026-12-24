# Gomez Collective — Site Reference for Claude

## Skills
- **Text animation** — `.claude/skills/text-animation.md` — the scramble animation used on the hero, subnav tabs, and product card titles. Read this before touching any animation code.
- **LibraryPass** — `.claude/skills/librarypass.md` — MCP connector for live React/UI library data. Use for any work involving component libraries, install scaffolds, or library recommendations. Never guess library APIs from training data — call the tool.

## Live domain
https://gomezcollective.com

---

## URL structure and page types

| URL | File | Type | Robots |
|---|---|---|---|
| `/` | `index.html` | Static HTML | index |
| `/roku` | `roku.html` | Static HTML | index |
| `/aminochain` | `aminochain.html` | Static HTML | index |
| `/symmetry` | `symmetry.html` | Static HTML | noindex |
| `/disneyplus` | `disneyplus.html` | Static HTML | noindex |
| `/referrals` | `referrals.html` | Static HTML | noindex |
| `/faire` | `faire.html` | Static HTML | noindex |
| `/international` | `international.html` | Static HTML | noindex |
| `/mcp` | `mcp/index.html` | Static HTML | noindex |
| `/mcp/librarypass` | `api/mcp/librarypass.js` | Vercel serverless function (GET = HTML, POST = MCP protocol) | noindex |

`cleanUrls: true` in `vercel.json` — `.html` extensions are stripped automatically.

---

## Vercel routing rules (`vercel.json`)

```json
{
  "cleanUrls": true,
  "rewrites": [
    { "source": "/mcp/librarypass", "destination": "/api/mcp/librarypass" }
  ]
}
```

The `/mcp/librarypass` rewrite is what makes the serverless function serve the Librarypass landing page and MCP protocol at the same URL.

---

## Key pages

### `index.html` — Portfolio homepage
- Hero with scramble animation (ascii-effect.js)
- Three subnav tabs: **Startups**, **Consumer**, **Design Engineering**
- Cards use `<company-card>` web component (`components/company-card.js`)
- Filter JS in `script.js`

**Design Engineering cards (in order):**
1. Spin or Flip — `href="https://www.spinorflip.com/learn.html"`, `site="https://www.spinorflip.com/"`, video thumbnail
2. Claude Scaffolding — `href="https://github.com/leobyday/Claude-Scaffolding"`, image thumbnail
3. Librarypass — `href="/mcp/librarypass"`, badge="WIP", image thumbnail

### `/mcp` — MCP hub page
Lists all MCP connectors built by Gomez Collective. Links to `/mcp/librarypass`.

### `/mcp/librarypass` — Librarypass landing + MCP endpoint
- GET: serves the full Librarypass marketing/docs page (HTML inside `api/mcp/librarypass.js`)
- POST: MCP protocol (tools/list, tools/call, prompts/list, etc.)
- Install tabs: Claude Desktop / Claude Code / CLI
- MCP URL to install: `https://gomezcollective.com/mcp/librarypass`

---

## Key files

| File | Purpose |
|---|---|
| `index.html` | Homepage |
| `style.css` | Global styles |
| `script.js` | Tab filtering, password gate, scroll behavior |
| `ascii-effect.js` | Scramble animation (hero, tabs, cards) |
| `components/company-card.js` | Web component for portfolio cards |
| `components/company-card.css` | Card styles (may be empty — most styles are in style.css) |
| `api/mcp/librarypass.js` | Librarypass serverless function (landing page + MCP) |
| `lib/librarypass/catalog.js` | Library catalog data |
| `lib/librarypass/npm.js` | npm API calls |
| `lib/librarypass/docs.js` | Component docs fetching |
| `design.md` | Design system tokens, colors, fonts, spacing |
| `vercel.json` | Vercel config (cleanUrls, rewrites) |
| `sitemap.xml` | Sitemap (only indexable pages) |

---

## Assets

All assets live in `assets/`. They must be **git committed** before deploying — Vercel only serves tracked files.

| Path | Used by |
|---|---|
| `assets/00_Thumbnails/` | Portfolio card thumbnails |
| `assets/00_Thumbnails/MCPIntegration.mp4` | Spin or Flip card |
| `assets/00_Thumbnails/ClaudeScaffolding.png` | Claude Scaffolding card |
| `assets/librarypass/cloud-sky.png` | Librarypass card |
| `assets/librarypass/favicon.svg` | Librarypass favicon |
| `assets/Emoji.png` | Site favicon |

---

## company-card attributes

| Attribute | Purpose |
|---|---|
| `name` | Card heading |
| `category` | Italic subtitle (olive color) |
| `bio` | Description paragraph |
| `lang` | Tech stack tags — mono, uppercase, dim color |
| `href` | VIEW MORE link (external = new tab) |
| `site` | VISIT SITE link (always new tab, bottom right) |
| `access` | `"locked"` = UPON REQUEST, `"password"` = password gate |
| `badge` | Small outlined pill next to name (e.g. `badge="WIP"`) |
| `thumb` | Thumbnail layout variant: `media` / `fit` / `phones` / `lottie` / `spotify` / `phone-only` |
| `data-category` | Filter bucket: `startups` / `consumer` / `design-engineering` |
| `data-scramble-from` | Intermediate label shown during scramble animation |

---

## Quality bar — before every deploy

### CSS scope
| File | Affects |
|---|---|
| `style.css` | **Every page** — changes here must be verified on homepage AND at least one interior page |
| `referrals.css` | `/referrals` only — safe to edit without checking other pages |
| `faire.css` | `/faire` only |

### Page types to spot-check after any CSS or shared HTML change
1. **Homepage** (`/`) — expanded hero, subnav tabs, cards
2. **Any case study** (e.g. `/roku`) — collapsed hero nav, case study layout
3. **Referrals** (`/referrals`) — standalone `ref-nav`, no shared hero

### Hero variants — do not confuse
- **Expanded** (`index.html` only) — full-height hero card, `min-height: calc(100vh - 180px)`, bio visible
- **Collapsed** (all interior pages: roku, aminochain, symmetry, disneyplus, international, referrals-era) — `hero--collapsed` class on `<section>`, overridden in `style.css` to 88px tall, name left / icons right
- **Referrals nav** (`referrals.html`) — completely separate `<nav class="ref-nav">` styled in `referrals.css`, no shared hero classes

### Resume filename
Always check `assets/` for the current resume PDF name before linking. Update all pages at once — the filename appears in: `index.html`, `roku.html`, `aminochain.html`, `disneyplus.html`, `symmetry.html`, `international.html`, `referrals.html` (two places: nav icon + Links section).

---

## Case study template

All case studies share the same HTML skeleton. Copy from an existing one (e.g. `aminochain.html`) and replace content. Everything below documents the building blocks.

### Page shell

```html
<div class="page case-page">
  <!-- Collapsed hero nav (name left, icons right) -->
  <section class="hero hero--collapsed"> … </section>
  <!-- Prev / next links -->
  <nav class="case-nav"> … </nav>
</div>

<div class="nv-shell">
  <!-- Sticky left TOC — one <li> per section -->
  <aside class="nv-sidenav"><ol> … </ol></aside>
  <main class="nv-content">
    <!-- hero, sections, footer -->
  </main>
</div>
```

Each `<section>` inside `nv-content` needs an `id` that matches a sidenav `<a href="#id">`.

---

### nv- classes

| Class | Purpose |
|---|---|
| `nv-hero` | First section — hero video + title + meta row |
| `nv-hero-video` | Full-width video at the top of the hero |
| `nv-sec` | Every subsequent section |
| `nv-label` | Uppercase small label above the heading (e.g. `OVERVIEW`) |
| `nv-body` | Prose column — `<p>` and `<ul>` live here |
| `nv-lede` | Larger intro paragraph (hero only) |
| `nv-meta` | Key/value row beneath the lede (role, timeline, tools) |
| `nv-tradeoff` | Grey callout box — use `.nv-t-head` + `.nv-t-body` inside; two-column layout via `.nv-t-row` > `.nv-t-col` |
| `nv-stat-bento` | Grid of stat cards — use `.nv-stat-card` inside |
| `nv-stat-row` | Horizontal row of large numbers — use `.nv-stat` > `.nv-n` + `.nv-stat-label` |
| `reveal` | Add to `nv-hero` and each `nv-sec` — fade-in on scroll (JS in page `<script>`) |

---

### Carousel (`case-carousel-group`)

The carousel is scoped per group — JS initializes each `.case-carousel-group` independently. **Never nest one inside another.**

```html
<div class="multiview case-carousel-group">
  <nav class="case-subnav" aria-label="…">
    <button class="case-subnav-btn" data-view="KEY">Tab label</button>
    …
  </nav>
  <div class="case-carousel case-carousel--fluid" role="region" aria-label="…">
    <div class="case-carousel-panel case-carousel-panel--single" data-view="KEY">
      <div class="case-panel-images">
        <img class="case-carousel-img" src="…" alt="…" loading="lazy">
      </div>
    </div>
    …
  </div>
</div>
```

- `data-view` on the button and panel must match exactly and be **unique within the page**.
- `case-carousel-panel--single` = one full-width image. Omit for custom panel layouts (phone rows, toggles, etc.).
- Videos inside a panel: use `<video class="case-carousel-img" autoplay muted loop playsinline>` — JS will pause/resume on tab switch.
- Optional title above images: `<p class="case-panel-title">Label</p>` before `case-panel-images`.

---

### Dark/light toggle (inside a panel)

Used for Chrome extension pill states and in-chat views.

```html
<div class="chrome-toggle">
  <button class="chrome-mode-btn active" data-mode="dark">Dark Mode</button>
  <button class="chrome-mode-btn" data-mode="light">Light Mode</button>
</div>
<div class="chrome-panels-wrap">
  <div class="chrome-mode-panel active" data-mode="dark"> … </div>
  <div class="chrome-mode-panel" data-mode="light"> … </div>
</div>
```

JS in `case.js` (`chromeModebtns`) drives visibility. The toggle works globally per page — only one set of `chrome-mode-btn`/`chrome-mode-panel` pairs can be active at a time. If two separate panels each need independent toggles, they will conflict; use a different approach.

---

### Phone screen row

```html
<div class="case-phone-row case-phone-row--spaced">
  <img class="case-phone-img" src="…" alt="…" loading="lazy">
  …
</div>
```

- `case-phone-row` = flex row, wraps on mobile.
- `case-phone-row--spaced` = adds gap between phones.
- Zoom is applied by `case.js` automatically to all `.case-phone-img`.
- When inside a carousel panel, the flex row is the panel content (no `case-panel-images` wrapper needed).

---

### Cycling images (dashboard / onboarding modals)

**Dashboard style** — images stack and cycle with `case-cycle-img`:
```html
<div class="case-dash-wrap">
  <img class="case-cycle-img" src="…" alt="…" loading="lazy">
  <img class="case-cycle-img" src="…" alt="…" loading="lazy">
  <img class="case-cycle-img" src="…" alt="…" loading="lazy">
</div>
```

**Onboarding modal style** — modal floats above a search bar:
```html
<div class="case-onboarding-scale">
  <div class="case-onboarding-stage">
    <div class="case-modal-stack">
      <img class="case-cycle-modal" src="…" alt="…" loading="lazy">
      …up to 4 images…
    </div>
    <div class="case-search-bar-wrap">
      <img class="case-search-bar-img" src="…" alt="…" loading="lazy">
    </div>
  </div>
</div>
```

`case-onboarding-scale` applies `scale(0.75)` on desktop and resets to `none` on mobile — never use inline `transform` for this.

---

### Full-width video (outside carousel)

```html
<div class="case-video-wrap">
  <video autoplay muted loop playsinline>
    <source src="assets/…/video.mp4" type="video/mp4">
  </video>
</div>
```

For a manually-controlled demo video, use `controls` instead of `autoplay loop`.

---

### Zoom / lightbox

Zoom is applied automatically by `case.js` to:
- `.case-carousel-img` (carousel images)
- `.case-phone-img` (phone screens)

For images outside those selectors (e.g. `.case-s4-images img`), zoom is applied by an inline `<script>` block at the bottom of the HTML file — see `aminochain.html` for the pattern.

---

### Scripts required at bottom of every case study

```html
<script src="case.js"></script>
<script>
  /* Scroll-reveal */
  (function () {
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); observer.unobserve(e.target); }
      });
    }, { threshold: 0.08 });
    document.querySelectorAll('.reveal').forEach(function (el) { observer.observe(el); });
  })();

  /* Scroll-spy */
  (function () {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var link = document.querySelector('.nv-sidenav a[href="#' + e.target.id + '"]');
        if (link) link.classList.toggle('active', e.isIntersecting);
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('.nv-sec').forEach(function (sec) { spy.observe(sec); });
  })();

  /* Smooth scroll */
  (function () {
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.querySelectorAll('.nv-sidenav a').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var target = document.querySelector(a.getAttribute('href'));
        if (target) target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
      });
    });
  })();
</script>
```

---

### Checklist for a new case study

1. Copy `aminochain.html` → `newname.html`
2. Update `<title>`, `<meta>`, `og:` and `twitter:` tags
3. Add URL row to the table in this file
4. Add `<li>` to the sidenav `<ol>` for each section
5. Add `id` to each `<section>` matching the sidenav href
6. Make all `data-view` values unique across the entire page
7. Put assets in `assets/NN_ProjectName/` and `git add` before deploying
8. Add a `<company-card>` entry in `index.html`
9. Update `case-nav` prev/next links on neighboring pages

---

## Rules

- **Never commit credentials.** POSTHOG_API_KEY and all secrets live in Vercel env vars only.
- **Never deploy without explicit "Deploy" from user.**
- **Always commit assets before deploying** — untracked files won't appear on the live site.
- **No em dashes in copy** — use commas or colons instead.
- **`librarypass-prd.md` is gitignored** — internal only, never goes to GitHub.
- **`/mcp/librarypass` is one page, not two** — the serverless function handles both the landing page (GET) and MCP protocol (POST) at the same URL.
