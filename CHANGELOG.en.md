# Changelog

[한국어](./CHANGELOG.md) · **English** · [日本語](./CHANGELOG.ja.md)

## 0.3.2 (2026-12-25)

- Changed the input field focus indicator from a translucent 3px ring to an opaque 2px ring. Fields with errors use `--danger` for the ring. Contrast checks now verify at least 3:1 on four backgrounds. `neyuki.fig` uses the same focus ring.
- Fixed input fields with errors switching to the accent border color on hover.
- Fixed focus being indistinguishable on selected tabs and current page links in forced colors mode.
- Tabs and menu items with `aria-disabled="true"` now use disabled styles and no longer show hover or press feedback.

## 0.3.1 (2026-12-12)

- Improved text contrast for selected tabs and current page links. Contrast checks now cover selection, hover and press states on four backgrounds.
- Updated `blue-300` to `#66c1f4`, `blue-700` to `#005f94` and `blue-800` to `#00517d`. This affects accent text and the hover and press colors of primary buttons.
- Added hover feedback to transparent buttons and centered multiline button labels.
- Chips now use a 14px checkmark area on the web and in Figma. Selected chips center the checkmark and label together without changing width. Linked padding and gaps in Figma chips, badges, toasts and list rows to existing spacing tokens.
- Added `.ny-list--compact` for consecutive rows and `.ny-prose--embedded` for text inside panels.
- Refined settings forms and mobile layouts for app bars, filters and tables. Added an editorial workspace example to the web docs and Figma library and a Veil strength comparison to the documentation.

## 0.3.0 (2026-12-12)

- SCSS source files and framework-independent CSS.
- Color tokens with light and dark modes, plus a type scale.
- Tokens in DTCG 2025.10 format and a token generator that produces Swift code for SwiftUI and Kotlin code for Compose.
- A Figma library and screen patterns. `neyuki.fig` is available as a separate download from the repository.
- Usage guidelines and examples on the documentation site.
