# Design directions (rough previews)

Three directions for review. Each is a hero plus one sample section, plain HTML with custom SVG and CSS. Not part of the Astro build.

Open locally: `cd design-previews && python3 -m http.server 8811`, then visit `http://localhost:8811/a-schematic.html` (or `b-broadsheet.html`, `c-signal-poster.html`).

- **A. Schematic**: the site as an engineering drawing sheet. Hero is a hand-drafted SVG of the copilot run (dimension lines carry the real timings), Work is a bill of materials with expanding rows.
- **B. Broadsheet**: the site as a newspaper front page. Blackletter masthead, Bodoni headline, justified columns with a drop cap, CSS halftone portrait, Experience as a feature spread.
- **C. Signal poster**: Swiss poster. Giant variable-width name that stretches on hover, an interactive dot-matrix SVG field tracing intent > context > tools > guardrail, Skills as a typographic index.
