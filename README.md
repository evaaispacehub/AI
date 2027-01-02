# AI SPACEHUB website

Static site on GitHub Pages. Merging to `main` puts it live.

- `index.html` home: the globe and the six gateways. `about.html`, `gate.html` (one page per gateway, `gate.html#use`), `events.html`, `research.html`, `interviews.html`, `partners.html`
- `site/` styles and scripts of these seven pages
  - `lang.js` English opens first; the button switches and is remembered. The text in the pages is Chinese, `words.js` holds the English
  - `gateways.js` the gateways, their businesses and links; `past.js` every past event; `events-by-city.js` the events shown on the globe; `talks.js` every interview and `notes.js` every white paper and note, in both languages; `below.js` the research, interview and partner parts at the bottom of the home page; `guests.js` the fields and guests on the interview map; `alliances.js` what we do with partners, the regions, the partner list and the event partners’ logos (files in `site/logos/`)
  - `globe.js` draws the globe from `world.js` (Natural Earth, public domain) with three.js (MIT)
- `language.js` first language and switch for the pages with one address per language (`/x/` Chinese, `/en/x/` English)
- `business/` detail pages, made from `i18n/business/*.txt`; `events/` detail pages, made from `i18n/events.html`. Edit the text there, then run `python3 i18n/build.py`
- `eva/` Eva’s own page, eva.aispacehub.ai. `eva/index.html` is the source; `i18n/build.py` makes `eva/en/` from it. Both share `sunrise-1.css` and `sunrise-1.js`; when either changes, rename it with the next number, because the edge cache keeps a file for hours and ignores `?v=`. The number of interviews is `DONE` in the script and in the text
- `signup.js` the enquiry and sign-up form. `p/`, `c/` event photos
