# 0008. Adopt the Verdant design system

**Date:** 2026-12-27  
**Status:** Accepted

## Context

The Panda config defined its own colors under the `_light` and `_dark`
conditions. Those conditions match a `.light` or `.dark` class that the app never
sets, so none of the colors applied: backgrounds were transparent, links were
plain black, and dark mode did nothing.

## Decision

Use `@sustainablewebsites/verdant-design` as a Panda preset for tokens, recipes
and layout patterns. Its colors resolve by default and follow
`prefers-color-scheme` and `prefers-contrast`.

- Use Verdant's `surface.*`, `ink.*`, `border` and `accent` tokens, and its
  `button`, `card` and `fieldInput` recipes.
- Use system fonts. The Manrope and Space Grotesk web fonts are gone.
- Take marker colors from the same package, so the map matches the page.
- Keep the older names (`bgSurface`, `textMuted` and so on) as aliases, because
  the map component still uses them.

## Consequences

- Light, dark and increased-contrast themes work without a toggle.
- Two fewer font files to download.
- Verdant is at 0.x, so a minor version can change its API.
- Map tiles stay light in dark mode, because the chart sources have no dark
  version.
