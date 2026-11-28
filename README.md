# Chengrui Xu's academic homepage

Live at **https://roy823.github.io/**. A static, responsive academic homepage with research summaries, preprints, open-source projects, background, and personal interests.

## Editing

- Update research titles, author lists, statuses, links, project descriptions, and selected honors in `data/profile.json`.
- Update the biography, education, personal notes, and page structure in `scripts/build.py`.
- Run `python3 scripts/build.py` and commit the generated `index.html` along with its sources. The existing GitHub Pages workflow publishes the checked-in HTML, so no build dependencies are required on GitHub.
- Styling is in `styles.css`; optional menu and figure-viewer behavior is in `main.js`. All content, paper links, and research notes remain usable without JavaScript.

### Adding the GeoSaddle arXiv link

In the `geosaddle` research entry in `data/profile.json`, change `status` from `Manuscript · submitted to arXiv` to the published preprint status, then add the confirmed URL to `links`, for example `{"label": "arXiv", "url": "THE_CONFIRMED_URL"}`. Run the build script. The temporary text `arXiv link forthcoming` disappears automatically when a link is present. Do not infer an arXiv ID or link an unavailable repository.

### Personal photography

The homepage is complete without a portrait. A real portrait or performance photo can later be added to `assets/` and the hero or personal section. Keep research figures in the research section and use descriptive alt text for photographs.

## Figures

- `geosaddle-framework.webp`: framework figure from the author's GeoSaddle manuscript.
- `lgps-relays.webp`: the two relay-geometry panels from the same manuscript, rendered from the source PDF. No energy profiles are shown in this crop.
- `hsgdy-flow.webp`: experimental setup from the HsGDY manuscript.
- `dti-screening.webp`: study overview from the drug–target screening manuscript.

These figures retain their authors' rights and are not covered by an open-source code license. The site intentionally uses local assets and system fonts. It does not call IP-geolocation services or display visitor information.

No application-specific recommendation letters, private contact numbers, or unreleased manuscript PDFs are hosted here. The downloadable CV is intentionally deferred until its contents are finalized.
