# Test plan

## Automated (`npm test`, Playwright)

- Page text matches `content/profile.json`: name, headline, tagline, summary, every role and
  tool, skills, education, certification, and principles.
- No dates appear on the page. No contact links while `contact` is empty.
- No request leaves localhost.
- One `h1`, one `main`, labeled nav, `lang`, skip link is the first tab stop.
- No horizontal overflow at 320 px. Layout shift under 0.05.
- Both themes: every text color meets 4.5:1 on its background. System preference is respected,
  the toggle works and persists, and the stored theme is set before first paint.
- Boot plays once per session, ends by itself, and can be skipped. Reduced motion skips it and
  runs no animation. The page is readable with JavaScript off. Print hides the rail.
- Every drawing is hidden from assistive tech, and the hero art never overlaps the text.
- The flight path travels sideways at 1024x700 and 1440x900 with the end cards fully in view,
  stacks on a phone and under reduced motion, and prints newest first.

## Manual (a person, in a real browser)

1. **Motion feel.** Open in a fresh tab: the boot sweep and stagger should feel quick and
   deliberate, not slow. Scroll: the rail gauge fills, headers and roles lift in, grid drifts.
2. **Theme wipe.** Click the toggle in each theme: the new theme wipes out from the toggle.
3. **Other engines.** Check Safari and Firefox. Scroll-driven motion and View Transitions may be
   missing there; the page must still look finished.
4. **Print preview.** The result is a clean one-to-two page résumé.
5. **Phones.** Check a real phone at portrait and landscape.
6. **After deploy.** Check the GitHub Pages URL loads fonts and assets (paths are relative).

7. **Flight path.** Scroll through it on a wide screen: travel is smooth, the rocket tracks
   progress, and every card can be read in full.
8. **Illustrations.** Orbits and ticker move calmly in both themes.

## Not verified by the agent

Safari and Firefox rendering, real-phone behavior, motion smoothness at 60 fps, and the deployed
site.
