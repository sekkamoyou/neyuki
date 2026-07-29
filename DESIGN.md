# Neyuki design system

neyuki는 프로젝트와 프레임워크에 독립적인 웹 디자인 시스템이다. 이름은 根雪(계절이 지나도 남는 눈)에서 왔다. 오래 남는 바닥만 시스템화하고, 사이트별 표현은 각 사이트에 둔다.

## Token source

Sass under `src` is the token truth. Docs may import SCSS as CSS and may parse raw SCSS for display, but must not introduce a JSON token registry.

## Semantic mapping

Public semantic tokens are unprefixed. Scale tokens keep `--ny-*`.

| Semantic | Light scale source | Dark scale source | Use |
| --- | --- | --- | --- |
| `--canvas` | `--ny-n-50` | `--ny-n-950` | Page background |
| `--card` | `--ny-n-0` | `--ny-n-900` | Primary surface |
| `--card-2` | `--ny-n-25` | `--ny-n-800` | Secondary surface |
| `--plate` | `--ny-n-100` | `--ny-n-850` | Raised/filled control |
| `--ink` | `--ny-n-925` | `--ny-n-75` | Primary text |
| `--ink-2` | `--ny-n-700` | `--ny-n-400` | Secondary text |
| `--ink-3` | `--ny-n-500` | `--ny-n-600` | Meta text |
| `--hair` | `rgb(var(--ny-n-925-rgb) / 0.08)` | `rgb(var(--ny-n-75-rgb) / 0.1)` | Fine border |
| `--hair-2` | `rgb(var(--ny-n-925-rgb) / 0.16)` | `rgb(var(--ny-n-75-rgb) / 0.2)` | Strong border |
| `--accent` | `--ny-indigo-700` | `--ny-indigo-400` | Links, focus, selected state |
| `--accent-soft` | `rgb(var(--ny-indigo-700-rgb) / 0.09)` | `rgb(var(--ny-indigo-400-rgb) / 0.14)` | Accent background |
| `--pro` | `--ny-green-600` | `--ny-green-400` | Positive signal |
| `--con` | `--ny-red-600` | `--ny-red-400` | Negative signal |

## Conventions

- rem rule: `html { font-size: 62.5%; }`, so `1rem = 10px`. Use rem only for font-relative dimensions. Use px for container, measure, media, border, spacing, and fixed dimensions.
- Grid rule: 12-column layout grids must use `repeat(12, minmax(0, 1fr))`. A bare `1fr` track can honor min-content sizing and overflow.
- Semantic first: product UI uses `--canvas`, `--card`, `--ink`, `--accent`; scale tokens are for source mapping, charts, and rare one-off color work.
- Dark mode: define light and dark semantic mappings in Sass. Components must not branch on theme; they consume semantic tokens and inherit `[data-theme]`.
- Accent usage: reserve `--accent` for links, focus, selected/current state, and one primary action per view. Use `--accent-soft` for low-emphasis backgrounds; do not use accent as decoration.
- Interaction: default transitions are 140ms. Prefer border color, opacity, and small translate changes; avoid layout-shifting motion. Respect `prefers-reduced-motion` by removing transition duration.
- Focus: every interactive control needs a visible focus ring using `--accent` with offset. Do not remove outlines without replacing them.
- Image policy: images use `--r-img`, include meaningful alt/caption when content-bearing, avoid text baked into images, and never crop meaningful content without an alternate.
- Class prefixes: layout `l-`, component `c-`, utility `u-`.
- Keep Sass nesting shallow and local to the component/block.
- Use system fonts. Japanese and English must wrap cleanly with `word-break: keep-all` and balanced headings where supported.
- No atomic CSS, generated variants API, Figma integration, or separate token pipeline.

## Type scale

| Mixin | Size/line/weight | Intended use |
| --- | --- | --- |
| `display-lede` | `clamp(23px, 3.2vw, 34px)` / `1.12` / `600` | Rare landing display |
| `page-title` | `clamp(26px, 3.6vw, 37px)` / `1.16` / `600` | Route title |
| `section-title` | `20px` / `1.35` / `600` | Major section |
| `feed-title` | `17px` / `1.3` / `600` | Feed headline |
| `card-title` | `16px` / `1.25` / `600` | Card heading |
| `article-body` | `17px` / `1.78` / `400` | Long prose |
| `ui-body` | `15px` / `1.6` / `400` | Default UI |
| `caption` | `13.5px` / `1.5` / `400` | Notes and captions |
| `meta-label` | `11px mono` / `1.4` / `400` | Metadata labels |
| `data-value` | `24px mono` / `1.15` / `500` | Numeric/spec values |

## Patterns

### feed-row
- Anatomy: meta, title, excerpt, optional media/action.
- Tokens: `--card`, `--ink`, `--ink-2`, `--hair`, `--accent`.
- Accessibility: use `article`; keep a single clear link target or separate controls with labels.
- Don't: nest buttons/links inside a full-row link.

### media-band
- Anatomy: media, caption, optional callout.
- Tokens: `--plate`, `--hair`, `--r-img`, `--ink-2`.
- Accessibility: caption meaningful media; avoid text baked into images.
- Don't: crop important content without an alternate.

### spec-list
- Anatomy: term, value, note.
- Tokens: `--ink`, `--ink-3`, `--hair`.
- Accessibility: use `dl` for terms or `table` for comparable rows.
- Don't: encode state by color alone.

### prose
- Anatomy: heading flow, paragraphs, lists, quotes, inline links.
- Tokens: `--measure`, `--ink`, `--ink-2`, `--accent`.
- Accessibility: keep readable measure and visible focus/link states.
- Don't: center long-form copy.

### work-grid
- Anatomy: card media, title, short metadata, optional tag.
- Tokens: `--card-2`, `--hair`, `--accent-soft`.
- Accessibility: preserve source order and unique accessible names.
- Don't: rely on masonry visual order for meaning.

### pagination
- Anatomy: previous, next, current page/position.
- Tokens: `--plate`, `--accent`, `--hair`.
- Accessibility: use `nav` with `aria-label` and `aria-current`.
- Don't: hide disabled state from assistive tech.

### rating
- Anatomy: score, label, explanation, optional pro/con split.
- Tokens: `--pro`, `--con`, `--ink-2`, `--hair`.
- Accessibility: pair visual rating with text.
- Don't: imply more precision than the source supports.
