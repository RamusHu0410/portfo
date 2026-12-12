# Draft: "Intern at Hanzo AI" section for the STEM page

Nothing in `src/` or `public/` has been changed. Everything lives here.

## What's in this folder

| Path | What it is |
| --- | --- |
| `src/pages/StemPage.tsx` | A full copy of `src/pages/StemPage.tsx` with the new **Internship** section placed between the hero and the Hackathon Trail. |
| `public/experience/hanzo/` | The design assets the section uses, at the paths the page expects. |
| `_research/` | The raw downloads: the official press kit (zip and unpacked) and every image pulled from hanzo.ai. |
| `vite.preview.config.ts` | Runs the site with the draft page and assets swapped in, without touching the real files. |
| `tsconfig.check.json` | Type-checks the draft page against the real components. |

### Assets

| File | Source | Used as |
| --- | --- | --- |
| `hanzo-mark.svg` | Press kit, `hanzo-logo.svg` (neutral, `currentColor`) | Reference copy. The page draws the same paths inline as `<HanzoMark>` so it takes the ink colour. |
| `hanzo-workspace.jpg` | `hanzo.ai/og/index.png`, re-saved as JPEG | The main print: the "Open Intelligence" banner showing the Hanzo chat workspace and Zen model picker. |
| `hanzo-dev.webp` | `hanzo.ai/images/categories/developers.webp` | Print captioned "Hanzo Dev". |
| `hanzo-cloud.webp` | `hanzo.ai/images/categories/cloud.webp` | Print captioned "Hanzo Cloud". |
| `hanzo-zen.webp` | `hanzo.ai/models/zen.webp` | Print captioned "Zen models". |

Brand facts from the press kit README: primary `#fd4444`, secondary `#ff6b6b`,
hover `#e03e3e`; "use monochrome variants for best contrast" and "do not
stretch, skew, or apply unapproved effects". The draft keeps the mark
monochrome in the site's ink colour and never tilts it. The photos get the
same light `sepia-[.25]` wash and tilt as the existing project stills. If you
want to stay strictly within Hanzo's guidance on the photos too, delete
`sepia-[.25]` from the two `<img>` class lists.

The unused downloads in `_research/photos/` (Hanzo's about, team and careers
banners, the Enso and Kai model art, the app icon) are there if you want to swap
a print.

## Fill in before shipping

Every `[bracketed]` string in the section is a placeholder. Search the draft for `[`:

- Dates, next to the title: `[Mon YYYY — Mon YYYY]`
- The last sentence of the blurb: what you worked on, the team, what shipped, a number if you have one
- Ledger rows **Role** and **Stack**

## Preview it

From the repo root:

```powershell
npx vite --config draft/hanzo-intern/vite.preview.config.ts
```

Then open http://localhost:5188/stem.

Type-check it:

```powershell
npx tsc -p draft/hanzo-intern/tsconfig.check.json
```

## Apply it

```powershell
Copy-Item draft\hanzo-intern\src\pages\StemPage.tsx src\pages\StemPage.tsx
New-Item -ItemType Directory -Force public\experience\hanzo | Out-Null
Copy-Item draft\hanzo-intern\public\experience\hanzo\* public\experience\hanzo\
```

The draft was copied from `StemPage.tsx` as of commit `7604433`. If the real
file changes before you apply it, copy just the block between
`--- Internship ---` and `--- Hackathon map ---`, plus the `HanzoMark`
function, the `HANZO_PRINTS` list and the `Action` and `Linkable` imports.

## Credit

The photos and mark belong to Hanzo AI, Inc. The section credits them under
the prints, linking to hanzo.ai and hanzo.ai/press.
