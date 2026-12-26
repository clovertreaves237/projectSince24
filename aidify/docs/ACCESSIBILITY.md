# Accessibility

Accessibility is AIDIFY's core value. This document lists what is supported, how it works, and the rules
to follow when adding features.

## User-facing settings (Accessibility panel)

Open the panel with the **Accessibility** button in the top bar. Every setting applies across the whole site and is saved.

| Setting | Effect | Implementation |
|---|---|---|
| Font size (A-, A, A+, A++) | Scales all rem-based text (14 → 20 px root) | `document.documentElement.style.fontSize` |
| Dyslexia font | OpenDyslexic / Comic Sans fallback, extra letter and word spacing | `body.dyslexia-mode` |
| Text-to-speech | Read the main content, the whole page, or a selection; play/pause/stop; optional auto-read | Web Speech API in `accessibility-manager.js` |
| High contrast | Black/white palette, thick borders, underlined links | `body.high-contrast` |
| Dark mode | Dark palette for every page | `body.dark-mode` |
| Link highlighting | Underlined, highlighted links | `body.link-highlight` |
| Grid layout | 1–4 product columns | `--grid-template-columns` CSS variable |
| Large cursors | Large custom pointer and hand cursors | `body.large-cursors` |
| Reduce motion | Disables animations and transitions; also follows the OS `prefers-reduced-motion` | `body.reduce-motion` + media query |
| Reset | Restores the defaults | `#reset-settings` |

The styles for all these classes live in `shared/theme.css`, so they work on every page.

## Built-in (always on)

- **Skip link**: "Skip to main content" appears on the first <kbd>Tab</kbd> press (`shared/ui.js`).
- **Visible focus**: a strong `:focus-visible` ring on every interactive element.
- **Keyboard support**: product cards are focusable (`role="button"`, `tabindex="0"`) and open with
  <kbd>Enter</kbd> / <kbd>Space</kbd>; <kbd>Escape</kbd> closes the accessibility panel, the product modal and the dialogs.
- **Live announcements**: toasts are rendered in an `aria-live="polite"` region; search results are
  announced through the `#searchStatus` live region.
- **Landmarks & labels**: `nav`, `main`, `footer` with `aria-label`s; icon buttons have `aria-label`s; the
  current page link has `aria-current="page"`; like buttons use `aria-pressed`.
- **Hidden-when-closed panels**: closed off-canvas panels are `visibility:hidden`, so screen readers and
  the keyboard don't reach their controls.
- **No blocking dialogs**: `alert()` is replaced by toasts.
- **Language**: `<html lang>` is updated when switching EN/FR.

## Standards we aim for

[WCAG 2.2](https://www.w3.org/TR/WCAG22/) level **AA**, in particular:
1.4.3 Contrast (minimum), 1.4.4 Resize text, 1.4.10 Reflow (no sideways scroll at 320 px),
2.1.1 Keyboard, 2.3.3 Animation from interactions, 2.4.1 Bypass blocks, 2.4.7 Focus visible,
4.1.2 Name, role, value, and 4.1.3 Status messages.

## Rules for contributors

1. Use real elements (`<button>`, `<a href>`) before adding `role` / `tabindex` to a `<div>`.
2. Every icon-only control needs an `aria-label`.
3. Never use `alert()` for status; call `AIDIFY_UI.toast()` (or `alert()`, which is redirected anyway).
4. Use theme tokens (`var(--text)`, `var(--surface)` …) instead of hard-coded colours, so dark mode and high contrast keep working.
5. Any animation must be optional: respect `body.reduce-motion` and `prefers-reduced-motion`, and never hide content that's already on screen.
6. Escape any user or seller text before inserting it with `innerHTML`.
7. Test with the keyboard only, at 200 % zoom, at 320 px width, and with dark mode and high contrast enabled
   (see [TESTING.md](TESTING.md)).

## Known gaps

- The Messages and seller dashboard pages have their own top bars and don't include the shared accessibility panel button (the settings still apply there).
- Automated checks (axe-core / Lighthouse) aren't wired into CI yet.
- Product images uploaded by sellers have no alt-text field yet; the title is used.
