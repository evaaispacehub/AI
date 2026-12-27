# AI SPACEHUB website

Static site: open `index.html`. No build step.

- `index.html` page content
- `home.css` home page styles, light and dark
- `home.js` theme, menu, search, photo viewer, old links
- `atlas.js` the globe, drawn from `world.js`; city counts come from the events on the page
- `world.js` coastlines, from Natural Earth (public domain)
- `p/` event photos
- `business/` detail pages of the seven businesses, made from `i18n/business/*.txt`. Edit the text there, then run `python3 i18n/build.py`
