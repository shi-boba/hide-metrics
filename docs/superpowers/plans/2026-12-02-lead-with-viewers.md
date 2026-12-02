# Lead with viewers Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Show Hide Metrics as a tool for people who watch YouTube first, creators second: new made-up YouTube pictures, viewer-first copy in the store listing, README and tacodigest.com/hide-metrics.

**Architecture:** A static demo page (`store/demo-youtube.html`) beside `store/demo-studio.html` is rendered by headless Chrome from file:// into store screenshots and landing pictures. Copy changes are data edits (manifest, STORE_LISTING.md, landing `utils/hideMetrics.js`); the landing page component gains two picture slots.

**Tech Stack:** Plain HTML/CSS + the extension's popup in demo mode; Python/Pillow (`scripts/store_screenshot.py`); Chrome for Testing headless; Next.js + Tailwind (Mist) + Vitest on the landing.

**Spec:** `docs/superpowers/specs/2026-12-02-lead-with-viewers-design.md`

## Global Constraints

- Every picture is made up: invented videos, channels and people. No real YouTube page, no YouTube logo (plain word "YouTube").
- Plain copy, no "·" middle dots, no counts or time windows in copy; YouTube named before YouTube Studio.
- No agent-run servers: render from file:// with Chrome for Testing headless, `--use-mock-keychain --allow-file-access-from-files`.
- Store screenshots: exactly 1280×800, RGB, no alpha.
- Landing pictures: same size as `studio-dashboard.webp` (1792×924), webp.
- Landing follows DESIGN.md (Mist); `BrowserWindow` around page pictures.
- Two PRs: `shi-boba/hide-metrics` from this worktree; landing from a new worktree off `origin/main`.

## Review Focus

- The popup iframe fails to load under file:// and the home shot ships without it → look at every PNG before using it.
- Phone width (375px): the watch picture and the new Studio section fit with no sideways scroll.
- The hero picture's crop at 1792×924 keeps the no-views cards and the popup both in frame.
- The landing test still finds every switch after the reorder, and finds the new Studio heading.
- Store summary stays ≤132 characters.

---

### Task 1: Demo YouTube page

**Files:**
- Create: `store/demo-youtube.html`

- [ ] Build it in the style of `store/demo-studio.html` (same tokens, fonts, gradients, popup iframe code). `?shot=home`: top bar (menu, the word "YouTube", search, avatar), side nav, chip row, grid of made-up video cards (gradient thumbnail with duration, avatar, title, channel, "3 days ago" — no views), popup open at top right. `?shot=watch`: player gradient, title, channel row (avatar, name, Subscribe, no subscriber count), like button with thumb and no number, Share, description box starting with a date only; right column of up-next cards with no views; no popup.
- [ ] Render both at 1280×800 and look at them.

### Task 2: Store screenshots, README image, 1.0.2 copy

**Files:**
- Create: `scripts/render_shots.sh` (headless Chrome → `dist/` PNGs via `store_screenshot.py`; also the 2× landing PNGs)
- Modify: `docs/screenshot.png`, `README.md` (screenshot steps), `STORE_LISTING.md`, `manifest.json` (1.0.2 + description), `package.json` (1.0.2 + description)

- [ ] `scripts/render_shots.sh` writes `dist/screenshot-1-youtube-home.png`, `-2-youtube-watch`, `-3-dashboard`, `-4-hard-mode`, `-5-insights-hidden` (1280×800) and `dist/landing/youtube-home.png`, `youtube-watch.png` (896×462 at 2×).
- [ ] Verify: `python3 -c` with Pillow prints `(1280, 800) RGB` for each store PNG.
- [ ] Manifest description: `Hide views, likes and subscriber counts on YouTube, and stats pages and revenue in YouTube Studio.`
- [ ] STORE_LISTING.md: summary = manifest description; description opens "off YouTube and YouTube Studio, so you can watch and make videos…"; "Choose what to hide" starts Views, Likes, Subscribers, Comments; "Choose where" lists YouTube first; Assets names the 5 screenshots in order.
- [ ] `npm test` passes; `scripts/package.sh` builds `dist/hide-metrics-1.0.2.zip`.
- [ ] Commit, push, open PR.

### Task 3: Landing page

**Files (landing worktree):**
- Modify: `utils/hideMetrics.js`, `src/components/ExtensionPage.jsx`, `src/components/__tests__/ExtensionPage.test.jsx`, `public/llms.txt`
- Create: `public/images/hide-metrics/youtube-home.webp`, `youtube-watch.webp`

**Interfaces:**
- `HIDE_METRICS.picture` → YouTube home (`address: 'youtube.com'`).
- `HIDE_METRICS.hides.picture` → `{ address, src, width, height, alt }` for the video page.
- `HIDE_METRICS.studio` → `{ title: 'In YouTube Studio', body: [string], picture: { address, src, width, height, alt } }`.

- [ ] Tests first: h1 = "Hide the numbers on YouTube."; images with the home, watch and Studio alts are present; `getByRole('heading', { level: 2, name: 'In YouTube Studio' })`; question "Do I need a YouTube channel?" present. Run `npm test`, see them fail.
- [ ] Copy as in the spec summary (title, intro, items order and wording, Studio section, question, meta description, llms.txt).
- [ ] `ExtensionPage.jsx`: `hides.picture` in a `BrowserWindow` between the intro and the list; Studio section (heading, text, `BrowserWindow` picture) before hard mode.
- [ ] `npm test` and `npm run lint` pass.
- [ ] Check at ~1100, 1440, 2000px and 375px (user runs `npm run dev`, or headless shots of a build).
- [ ] Commit, push, open PR.
