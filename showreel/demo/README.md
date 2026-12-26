# Showreel demos

For projects that have no live site to link to.

- `kickoff/`: the real pages from [watstack/M](https://github.com/watstack/M) (`sweepstake.html`, `betting.html`, `js/`, `css/`). `js/vendor/supabase.js` is an in-memory stand-in for the database, `js/config.js` sets the clock to the day before the tournament, and `js/demo.js` adds the demo bar. Players, odds and bets are made up.
- `interior-studio/`: a build of `interior-studio/` from the same repo, opened on a sample room. The rooms are computer-rendered. Furniture models are resized to 512px WebP textures; see `CREDITS.md`. This build has two fixes that aren't in the source repo yet: paint masks were flipped vertically (`maskCompositor.ts`), and portal buttons showed when behind the camera (`PortalHotspot.tsx`).
- `glyph/glyph.js`: a JavaScript port of the drawing code in [watstack/Glyph](https://github.com/watstack/Glyph). Sprites and fonts are extracted from the Kotlin source. Flights are samples.
