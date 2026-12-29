# Design direction

Retro-futuristic, palette **A: Atomic Age**. Space-age optimism: rocket red, turquoise, and
mustard on cream and deep teal-black. Light and dark are both first-class and share one token
set. Each theme is tuned by hand, not inverted.

## Color tokens

Every text color below meets WCAG AA (4.5:1) on its theme's `--bg`. Ratios were computed from the
hex values with the WCAG relative-luminance formula.

| Token | Role | Dark | Light |
| --- | --- | --- | --- |
| `--bg` | page background | `#0F1B22` | `#F3E9D2` |
| `--ink` | body text | `#F3E9D2` (14.5:1) | `#12202B` (13.7:1) |
| `--accent-1` | rocket red: primary action, headline accent | `#FF4B2B` (5.2:1) | `#BF2F0E` (4.8:1) |
| `--accent-2` | turquoise: links, secondary readouts | `#2EC4B6` (8.1:1) | `#0B766C` (4.6:1) |
| `--accent-3` | mustard: highlights, status | `#F2B134` (9.3:1) | `#8A5F00` (4.7:1) |
| `--muted` | captions, rules | `#6E8791` (4.6:1) | `#625C50` (5.5:1) |

The brighter light-mode swatches from the palette preview (`#D93A1A`, `#12877D`, `#B97F00`)
failed 4.5:1 as text on cream (3.8, 3.6, 2.9). Use them only for large display type, fills, and
decoration, never for body-size text.

## Rules for the look

- Surfaces stay flat and warm. Depth comes from grid lines, scanlines, halftone or grain, and
  chrome-style edge highlights, not from drop shadows.
- Dark mode may glow (accent text-shadow, CRT bloom). Light mode swaps glow for ink-on-paper
  print texture and hard offset shadows.

## Typography: Cockpit Readout

All three families are open-license (SIL OFL) and self-hosted from the repo, never from a CDN.
Use subsetted Latin WOFF2 files with `font-display: swap`. Preload the display and body fonts
to keep layout shift near zero; the test suite fails if it exceeds 0.05.

| Role | Family | Use |
| --- | --- | --- |
| Display | Chakra Petch (600, 700) | Name, section titles; set in uppercase with slight positive tracking |
| Body | IBM Plex Sans (400, 600) | Paragraphs, experience tool tags, UI text |
| Readout | IBM Plex Mono (400, 600) | Labels, skill tags, status lines; small, uppercase, wide tracking |

## Grid: instrument rail and stages

Two columns on wide screens. A narrow sticky **rail** on the left holds the name, the stage
gauge, section navigation, and the theme toggle. A wide **content column** on the right holds five
"stages": 01 Liftoff, 02 Flight path, 03 Stack, and 04 Rules. Below 900 px the rail
collapses to a slim top bar with the gauge as a progress line. Visible grid lines and registration
marks are part of the look.

## Illustration and stages

The page should read as a story told in pictures, not as a résumé. All art is original inline SVG,
colored from the tokens, so both themes work and nothing is downloaded. Every drawing is
`aria-hidden`; the text beside it carries the facts.

| Stage | Picture |
| --- | --- |
| Liftoff | Ringed planet, orbits, and a rocket, then a ticker of tool names |
| Flight path | One illustrated card per school, job, and certification, oldest first |
| Stack | Four panels of unequal width, each with its own emblem |
| Rules | Three working principles from the summary, then a horizon footer |

The flight path pins to the screen and travels sideways as the reader scrolls. This needs
scroll-driven animation support, at least 901 by 690 px, and no reduced-motion preference. Anywhere
else the cards stack. Print reverses them so the newest role comes first.

## Motion: boot, stages, switches

Motion has three layers that share one set of duration and easing tokens. Illustrations also idle
gently (orbits, twinkles, meters).

| Layer | What it does | How |
| --- | --- | --- |
| **A. Boot** | On first visit in a session, the page powers on like a CRT: a scanline sweep, then readouts typing in and sections staggering up. Total under 1.6 s, skippable with any key or click, and played once per session. | CSS keyframes plus a small amount of JS gated by `sessionStorage`. Content is in the HTML from the start, so it stays readable without JS. |
| **B. Stages** | Scrolling is the mission. The rail gauge fills as you move through the stages, each stage header locks in with a readout tick, grid lines drift at a slower rate than the content, and the flight path travels sideways. | CSS scroll-driven animations (`animation-timeline: scroll()` and `view()`), behind `@supports`. |
| **C. Switches** | Hover and focus feel like toggling hardware: quick, precise, slightly springy. The light and dark toggle uses a View Transition that wipes the new theme out from the toggle. | CSS transitions, `@starting-style`, and `document.startViewTransition`. |

Rules:

- Animate `transform` and `opacity` only, and never cause layout shift.
- Use native CSS and browser APIs first. An animation library needs approval under rule 6.
- With `prefers-reduced-motion: reduce`, skip the boot, replace stage and switch motion with
  short fades, and keep the gauge as a static fill.
- Browsers without scroll-driven animations or View Transitions get the finished layout with no
  motion, not a broken one.
- Hold 60 fps on a mid-range phone. If a layer cannot, cut it.
