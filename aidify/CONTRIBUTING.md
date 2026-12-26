# Contributing to AIDIFY

Thanks for helping to make shopping accessible for everyone!

## Workflow
1. **Branch** from `main`: `feature/<short-name>`, `fix/<short-name>` or `docs/<short-name>`.
2. Make focused changes and follow [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) and [docs/ACCESSIBILITY.md](docs/ACCESSIBILITY.md).
3. Run through the checklist in [docs/TESTING.md](docs/TESTING.md) (at least sections 1 and 4).
4. Commit with a clear message (see below) and open a **pull request** to `main`.
5. At least one teammate reviews the PR before it's merged.

## Commit messages
Use the imperative mood with an optional type prefix:
```
feat: add size filter to categories
fix: cart badge not updating on Home page
docs: document order data shape
style: tighten product card spacing
refactor: move toast helper to shared/ui.js
```

## Pull request checklist
- [ ] No console errors and no 404s.
- [ ] Works with the keyboard only; new controls have accessible names.
- [ ] Works in dark mode and high contrast, at 320 px width and at 200 % zoom.
- [ ] Uses theme tokens, not hard-coded colours.
- [ ] User text is escaped before `innerHTML`.
- [ ] New UI text is added to `i18n.js` (EN + FR) where it applies.
- [ ] Docs are updated if behaviour or data shapes changed.

## Reporting bugs
Open an issue with: the page, the steps to reproduce, the expected vs actual result, browser and OS, and any accessibility settings you had on.
