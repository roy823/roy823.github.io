# Chengrui Xu's homepage

Live at **https://roy823.github.io/**. A compact static academic homepage with selected research, background, a separate section for NGRR and the Chem-Gym course project, and personal interests.

## Editing

- Edit research titles, author lists, statuses, summaries, links, `furtherWork` entries, and honors in `data/profile.json`.
- Edit the biography, education, personal notes, and page structure in `scripts/home.html`.
- Run `python3 scripts/build.py` and commit the generated `index.html` with its sources. The existing GitHub Pages workflow publishes the checked-in HTML.
- `styles.css` contains the responsive layout, day/night themes, and print styling. `main.js` adds the theme switch, figure viewer, and optional extra-stage animation. All academic content and links remain usable without JavaScript.

### Personal details

The default dark palette, monospace handle, and footer star recall the original homepage. Small scientific motifs animate in the lower half and can be paused. The mountain portrait sits in a bevelled mount with an original pixel-art landscape. The theme switch is a pocket watch. The star opens a moon-and-plume pattern inspired by 东方年代记. It plays only on request, ends after eight seconds, stops when closed or hidden, and becomes a static image under reduced-motion preferences. No audio plays. The theme preference is stored locally when browser storage is available. The Eientei workshop simulates two instrument benches, five residents, weather, supplies, wear and salvage in `workshop-world.js`. On the east veranda a moon rabbit ships up to three real samples per cart and returns with fittings. The workshop saves in this browser. After a minute away it catches up at one tenth speed for up to 30 minutes of absence. Paused workshops advance only when a visitor takes a shift. Its hand-drawn-style fan portraits have three expressions per resident and its map atlas six poses. The original playable crystal run supplies seeds to the workshop. A native WebP scene remains available without scripts. Run `python3 scripts/render-workshop.py` to regenerate that fallback after editing the courier route.

## Assets and source boundaries

- `geosaddle-framework.webp`: framework figure from the author's GeoSaddle manuscript.
- `lgps-relays.webp`: relay-geometry panels from that manuscript, retained for future use.
- `hsgdy-flow.webp`: experimental setup from the HsGDY manuscript.
- `dti-screening.webp`: overview from the drug–target screening manuscript.

- `ngrr-dataflow.webp`: the author-supplied, single-page NGRR dataflow figure rendered from the PDF.
- `chemgym-policy.svg`: generated from the editable, standalone TikZ figure in `chemgym-policy.tex`. Run `pdflatex chemgym-policy.tex` for the paper-sized vector PDF.
- `chengrui-outdoors.webp` and `saxophone-section.webp`: photographs selected by the author for the homepage.

Research figures retain their authors' rights. The research images and fonts are served locally or supplied by the system. The visitor map below the workshop loads one Flag Counter image on page load and links to country-level statistics. The NGRR entry links to the project page, paper, supplementary material, and code repository. Chem-Gym is explicitly labeled as a course project, and its code link points to the existing public repository. Private archives, recommendation letters, and unfinished CV materials are not hosted here.
