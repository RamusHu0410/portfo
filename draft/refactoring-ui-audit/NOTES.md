# Refactoring UI pass: working notes

Source: note.mowen.cn post "从「读过」到「用上」" (turns the book *Refactoring UI* into an AI skill),
skill repo edisonmbli/refactoring-ui-skill (SKILL.md, references/13-audit-rubric.md).

Method from the post: audit in a fixed order (hierarchy -> spacing -> typography -> color -> depth ->
images -> finishing touches), every finding cites a rule number, check desktop 1280 AND mobile 375.

## Step 0 (detect)
React 19 SPA, Vite 8, Tailwind v4 (@theme in src/styles/theme.css), no component library, no dark mode.
Existing tokens = the editorial system built earlier. Tailwind default type scale = the book's scale.

## Plan (done; the final report is audit.md)
1. [x] Screenshot tool that renders true 375 px (CDP device emulation, full page): shoot.mjs.
2. [x] "Before" shots at 1280 + 375 -> before_2026-12-06_1946/
3. [x] Looked at the before shots; added rendered findings.
4. [x] Fixed, in sweep order. Build + lint + contrast all pass.
5. [x] "After" shots (after_2026-12-06_2301/) + compare.html + audit.md.

## Findings so far (code-only until verified in shots)

### Hierarchy
- P1 §2.2.b `.display` font-weight 380 (< 400). -> 400.
- P1 §2.2.b weights in use 380/400/500/600; footer links Inter 400. -> normal 400 serif / 500 sans, emphasis 600.
- P1 §2.3.a `.btn-wing-note` uses opacity .72 (white at reduced opacity). -> hand-picked night-muted / muted.
- P1 §2.3.a `.trait[aria-expanded] .trait-plate` rgb(255 255 255/.14); `.panel-dark .btn-outline:hover` rgb(255/.06). -> tokens.
- P1 §2.7.1 icons same colour as adjacent label (Action btn icons, EntryCard arrow, wing arrow, Dossier arrow). -> softer colour.
- P1 §2.8 Intro has two solid buttons (hero "Music and piano" + contact email). -> email to outline.
- P1 §2.8 Music page: the joke counter "Spring Ramusody!!!" is the only solid button. -> outline.
- P2 §2.5.2/§2.5.4 club ledger shows club names as tiny uppercase labels (they're content). -> name primary, role secondary.

### Layout & spacing
- SYSTEMIC §3.2/§3.2.1 off-scale steps (fail 25% test): 5,7,9,10,14,20,28 (+0.5,1.5,2.5,3.5), sizes w-40,w-72,w-80,
  size-9,size-10,size-14,min-h-80, w-[19rem]. Allowed (Tailwind units): 1 2 3 4 6 8 12 16 24 32 48 64 96 128.
- P2 §3.6.a hero-points li gap 0.4rem (off-scale) -> 0.5rem.

### Typography
- SYSTEMIC §4.1/§4.1.1d ~25 font sizes, mostly off-scale (0.65..1.9rem, clamp()). Scale: 12 14 16 18 20 24 30 36 48 60 72 96.
  display -> 48/72/96 by breakpoint; lede -> 20/24.
- P0 §4.3 `.body-copy` max-width 66ch renders ~90 chars/line in Newsreader (measured Hu-Accompany line). -> 28em (~70).
- P1 §4.4 Hanzo header: date meta center-aligned with 36px title -> baseline. SectionHeading aside items-end -> baseline.

### Color
- P0 §5.6 map labels at alpha: region rgb(61 56 49/.62) on #fbfaf6, water rgb(98 92 82/.85) on #e8e5dc (~3.9:1). -> opaque muted.
- P0 §5.6 sticky header bg paper/80 over the dark Hanzo band -> muted nav text ~3.9:1. -> opaque paper when scrolled.
- P1 §5.3 color-mix()/alpha at point of use: .panel-feature, .trait-note, .btn-wing-seal, .hm-* strokes, bg-paper/90 play disc.
- P1 §1.5 one-off hexes: #d9d4c9, #e6e1d6, #fff, #4a463f, map colours inline. -> tokens.

### Depth
- P1 §6.2.1 shadows not from one set of five (3 tokens + per-component: hm-pin x2, dark print, Tailwind shadow-lg). -> --shadow-1..5.
- P1 §6.2 Hanzo panel (static card) uses the float/modal shadow -> card level. Tooltip uses float -> level 4. Toast -> 5.
- P1 §6.3.1 contact shadow rises with elevation (.04 -> .08); must fade.
- P2 §6.1.3 `.panel-inset` is "pressed in" but has no inset cue -> inset top shadow + light bottom lip.
- P2 §6.4.1 prints on dark: black shadow invisible -> depth by colour (night-raised), no shadow.
- P1 §1.4.3 radii 2/3/4/6px ad hoc -> --radius-xs/sm/md + full.

### Images
- P1 §7.3.2 CircuitForge screenshot (1280 px UI) shown at ~436 px: UI text ~5 px. -> crop to the schematic (partial shot).
- P2 §7.4.2 light screenshots bleed into the card once the divider goes -> inset semi-transparent ring.
- P1 §7.3.2-ish map SVG labels scale to ~4-5 px at 375 -> hide labels below sm (crests + tooltips carry the info).
- P2 favicon still in old palette colours -> recolour.

### Rendered at 375 (before_2026-12-06_1946) — confirmed
- P0 §7.3.2 + target size: map at 375 is ~293 px wide; labels ~4 px; York/UofT/virtual/Trent crests overlap
  into one pile (ambiguous taps). -> map pans sideways on small screens at min-w-160 (640 px),
  starts centred; mobile hint "swipe to pan".
- P2 §3.3.1 Hanzo prints at 375: 3 columns of ~82 px, captions wrap unevenly (1 vs 2 lines) -> equal-height mounts.
- confirmed §2.5 club names wrap to 3 lines of tiny caps on mobile.

### Finishing touches
- P1 §8.5/§8.5.1/§8.5.2 cards carry border + shadow + bg change (panel-card, print, toast, pin, tooltip). -> drop borders.
- P2 §8.5.3 internal dividers (EntryCard image/action, Dossier action, Hanzo credit row, NoteList) -> spacing.
- P2 §8.5.2 inset panels: bg + border -> bg only. Tags: border + bg -> bg only.
- P2 §8.3.3 user's R watermark sits above (z-30) and over hero text at <=1280 px. -> behind content, hide below xl.
- P2 §8.3.1 uniform background on long pages -> footer on sunk band (also replaces its border, §8.5.2).
- Kept on purpose (conflict noted, convention wins): SectionHeading hairline, TiltCard glare sheen (§6.1.2),
  dark Hanzo band (§5.6.1), hero Music button as the primary.
