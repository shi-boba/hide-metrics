# Lead with viewers: YouTube screenshots and copy

Date: 2026-12-02. Status: draft for Dima's approval.

## Why

Every picture of Hide Metrics (3 store screenshots, the README image, the top of
tacodigest.com/hide-metrics) shows YouTube Studio, and the copy says "YouTube Studio and
YouTube". It reads as a creator tool. People who only watch YouTube are the bigger group and
closer to Taco Digest's readers, so they lead from now on. Creators keep their part, second.

## Goals

- New made-up YouTube pictures: the home page with no view counts (popup open beside it) and a
  video page with no views, likes or subscriber count.
- Viewers first everywhere: store screenshots, store summary and description, README, the
  landing page.
- Studio stays, as the second thing shown.

Non-goals: no change to what the extension hides or to the popup's switch order. No real
YouTube pages or other people's videos in any picture.

## Approach (picked: A)

- **A. Each picture next to the section it shows** (picked). Landing hero = YouTube home;
  "What it hides" gets the video page; a new short "In YouTube Studio" section gets the Studio
  dashboard; hard mode keeps its popup picture. Nothing to click, every picture seen.
- B. Tabs under the hero (Home / Watching a video / YouTube Studio). Compact, but most people
  see only the first, and it's a new component. Not picked.
- C. Slider with arrows. Few people click past the first slide. Not picked.

## Extension repo (shi-boba/hide-metrics)

- `store/demo-youtube.html`, same style as `store/demo-studio.html`: `?shot=home` (grid of
  made-up videos with title, channel and date, no views; popup open) and `?shot=watch` (player,
  title, channel row with no subscriber count, like button with no number, no views line; no
  popup). Plain "YouTube" word, not YouTube's logo.
- Store screenshots, in order: 1 YouTube home, 2 video page, 3 Studio dashboard, 4 hard mode,
  5 Insights hidden. Rendered with headless Chrome from file:// (no local server), normalized
  with `scripts/store_screenshot.py`, written to `dist/`.
- `docs/screenshot.png` (README) becomes the YouTube home shot; README steps list the new page.
- 1.0.2: manifest description (the store summary) leads with YouTube; STORE_LISTING.md
  description opens with YouTube and lists viewer switches first; "Choose where" lists YouTube
  first.

## Landing repo (taco-digest-landing-v2), new worktree off main

- `utils/hideMetrics.js`: new title and intro, hero picture = YouTube home (address
  `youtube.com`), "What it hides" items reordered (Views, Likes, Subscribers, Comments, then
  Studio ones), YouTube named before Studio in every line, new `studio` entry, a question
  "Do I need a YouTube channel?". Meta description and `public/llms.txt` swap the order.
- `ExtensionPage.jsx`: video page picture in a browser window between "What it hides" intro
  and list; new "In YouTube Studio" section (text, then the Studio picture in a browser
  window) before hard mode. Test updated.
- New `public/images/hide-metrics/youtube-home.webp` and `youtube-watch.webp`, same size as
  `studio-dashboard.webp` (1792×924).
- Checked at ~1100, 1440 and 2000px and on a phone width.

## Left to the builder

Exact grid, made-up titles and channel names, picture crops, test details.

## After merge (Dima)

Upload `dist/hide-metrics-1.0.2.zip` and the 5 screenshots in the store dashboard, and paste
the new description from STORE_LISTING.md.
