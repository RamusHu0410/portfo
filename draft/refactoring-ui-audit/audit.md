# Design audit: Ramus Hu portfolio

**Guidelines:** *Refactoring UI* (Wathan & Schoger), as packaged in the skill described in
the mowen.cn post "从「读过」到「用上」" (repo `edisonmbli/refactoring-ui-skill`).
**Method (from the post):** sweep the lenses in a fixed order (hierarchy, spacing, typography,
colour, depth, images, finishing touches); every finding cites a rule number; judge from
renders at desktop and mobile widths.
**Stack:** React 19 SPA, Vite 8, Tailwind v4 (`@theme` in `src/styles/theme.css`), no component
library, no dark mode.
**Verified:** rendered at 1280 and 375 px, full page, reduced motion on
(`before_2026-12-06_1946/`, `after_2026-12-06_2301/`, side by side in `compare.html`).
Contrast figures were calculated with the WCAG formula.

Severity follows the skill: **P0** usability, **P1** consistency, **P2** polish.

## P0: usability

| # | Lens | Where | Rule | Before | Fix |
|---|---|---|---|---|---|
| 1 | Typography | `.body-copy` | §4.3 | `max-width: 66ch` let Newsreader lines run to ~90 characters (the Hu-Accompany blurb, measured). | Capped at `28em`, about 70 characters. |
| 2 | Colour | Map labels | §5.6 | Region and lake names drawn at 62% and 85% opacity: 3.67:1 and 3.85:1. | Opaque `muted`: 6.34:1 on land, 5.26:1 on water. |
| 3 | Colour | Sticky header | §5.6 | 80% see-through paper; over the dark Hanzo band the nav text fell to 3.88:1. | Opaque paper when scrolled: 5.97:1. |
| 4 | Images | Map at 375 px | §7.3.2 | The chart shrank to ~293 px: labels ~4 px, and the York, U of T and virtual crests overlapped into one pile, hard to tap. | Below 640 px the chart keeps a 640 px width and pans sideways, opening on the westernmost crest, with a "Swipe to pan · tap a crest" hint. |

## P1: consistency

| # | Lens | Where | Rule | Before | Fix |
|---|---|---|---|---|---|
| 5 | Hierarchy | `.display` | §2.2.b | Weight 380, below the 400 floor. | 400. |
| 6 | Hierarchy | Weights | §2.2.b | Four weights (380, 400, 500, 600). | Normal 400 serif / 500 sans, emphasis 600. Footer links moved to 500. |
| 7 | Hierarchy | Hero wing note; trait chip; dark outline hover | §2.3.a | Text and fills made with white or the label at reduced opacity. | Hand-picked tokens (`night-muted`, `muted`, `ink-soft`, `night-raised`). |
| 8 | Hierarchy | Button, card-link and wing icons | §2.7.1 | Icons the same colour as their labels. | One step softer (`muted`, `night-muted`). |
| 9 | Hierarchy | Intro | §2.8 | Two solid buttons: the hero's "Music and piano" and the contact email. | Hero keeps the one primary; the contact buttons are all secondary (outline). |
| 10 | Hierarchy | Music | §2.8 | The page's only solid button was the joke counter "Spring Ramusody!!!". | Counter is outline; the booking email is the page's primary. |
| 11 | Typography | Hanzo header; section heading aside | §4.4 | Small date and counter centre- or bottom-aligned against 36 px titles. | Baseline-aligned. |
| 12 | Colour | Throughout | §5.3, §1.5 | `color-mix()` and alpha at the point of use, plus one-off hexes (`#d9d4c9`, `#e6e1d6`, `#4a463f`, `#fff`, inline map colours). | Opaque tokens defined up front: `accent-wash`, `night-glow`, `night-rule-strong`, `map-*`. |
| 13 | Depth | Shadows | §6.2.1, §6.3.1 | Three shadow tokens plus per-component shadows (crests, dark prints, Tailwind `shadow-lg`). The contact shadow got darker as elements rose. | Exactly five levels, `shadow-1` to `shadow-5`, each two-part; the contact shadow fades with height. Tailwind's default shadows are switched off so they can't creep back. |
| 14 | Depth | Hanzo panel, tooltip | §6.2, §6.2.a | The Hanzo panel, a static card, wore the largest "modal" shadow; the map tooltip did too. | Panel at level 1 like every card; tooltip at 4; toast at 5. |
| 15 | Depth | Radius | §1.4.3 | 2, 3, 4 and 6 px used ad hoc. | `xs` 2 (image in a mount), `sm` 4 (mounts, code, chart), `md` 6 (cards, tooltips, toasts), plus full for pills. |
| 16 | Images | CircuitForge card | §7.3.2 | A 1280 px tutorial screen shown at ~436 px: its text rendered at about 5 px. | Cropped to the schematic (`public/projects/circuitforge-schematic.jpg`), shown at about full size; alt text updated. The original image is untouched. |
| 17 | Finishing | Cards, prints, toast, crests, tooltip | §8.5.1, §8.5.2 | Border + shadow + background change, three separations doing one job. | Borders removed; background and shadow do it. |

## P2: polish

| # | Lens | Where | Rule | Before | Fix |
|---|---|---|---|---|---|
| 18 | Hierarchy | Club leadership | §2.5.2, §2.5.4 | Club names set as tiny uppercase labels; on a phone they wrapped to three lines. | Club name leads in the body face, role beneath in `muted`. |
| 19 | Hierarchy | Music booking | §2.5.1 | "Email / Phone / Instagram" labels on values that already say what they are. | Labels dropped; the values are icon buttons. |
| 20 | Layout | Hero buttons at 1280 | §3.4 | Squeezed side by side, so each note wrapped to two lines. | Notes never wrap; the pair wraps instead. Padding tightened so they fit on one row at 1280. |
| 21 | Layout | Hanzo prints at 375 | §3.6 | One caption wrapped, so the three mounts had different heights. | Mounts share one height. |
| 22 | Depth | `panel-inset` | §6.1.3 | Called "pressed into the page" but drawn flat with a border. | Inset cue: shadow at the top, a light lip at the bottom; border removed. |
| 23 | Depth | Prints on the dark band | §6.4.1 | Black shadows, invisible on near-black. | Depth from the mount's lighter colour; no shadow. |
| 24 | Images | Screenshots on cards | §7.4.2 | Light screenshots would bleed into the card once the divider went. | Faint semi-transparent inner edge on card images. |
| 25 | Finishing | Card dividers, Notes list | §8.5.3 | Hairlines between image, body and link; between notes. | Space instead. |
| 26 | Finishing | Your R watermark | §8.3.3 | Fixed above the page (z-30) and over the hero title at 1280 px and on phones. | Behind the content, shown from 1280 px where the margin holds it (128 px; 192 px from 1536). |
| 27 | Finishing | Every page | §8.3.1 | One uniform background top to bottom. | Footer on a darker band, which also replaces its top rule. |
| 28 | Images | Favicon | §1.5 | Still in the old parchment palette. | Recoloured to the current tokens. |

## Systemic

- **No spacing scale was enforced** (§3.2, §3.2.1). Steps such as 5, 7, 9, 10, 14, 20 and 28 (20–112 px)
  sit closer than 25% to their neighbours. Every page and component now uses only
  1 2 3 4 6 8 12 16 24 32 48 64 96 128. Section gaps went from 112 to 128 px.
- **No type scale was enforced** (§4.1, §4.1.1d). About 25 sizes were in use (0.65 to 1.9 rem plus fluid
  `clamp()`). Now only Tailwind's default scale, which is the book's: 12 14 16 18 20 24 30 36 48 72, plus
  96 for the page headline. The headline steps 48 → 72 → 96 by breakpoint instead of scaling fluidly.
- Both systems, plus weights, text colours, measure, elevation and radius, are written at the top of
  `theme.css` so later edits can follow them.

## Not changed, and why

- **Section heading hairline, the dark Hanzo band (§5.6.1), the tilt glare (§6.1.2):** deliberate parts of
  the approved design. The book would accept them as personality (§1.4); listed so you can decide.
- **Accent has four shades, not 5–10 (§5.2.2):** all four are used and nothing needs a fifth.
- **Palette authored in hex rather than HSL (§5.1):** an authoring preference with no visible effect.
- **Grid templates, image aspect ratios, the doge emoji sizing, your watermark's angle and position:** these
  arbitrary values describe content shapes, not spacing, so they stay.

## Also fixed along the way

- The footer showed "Â© 2026". An earlier PowerShell edit had read three files as Windows-1252; repaired
  in `SiteFooter.tsx`, `SiteHeader.tsx` and `Page.tsx`, and their byte-order marks removed.
