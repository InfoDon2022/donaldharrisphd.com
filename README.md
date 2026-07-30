# donaldharrisphd.com, personal site

A static, dependency-free site. No build step, no framework, no npm install.
Open `index.html` in a browser and it works. Upload the folder to a host and it
works there too.

---

## Files

```
don-harris-site/
├── index.html          Home
├── about.html          Bio, service, timeline, honors
├── research.html       Dissertation, findings, publications, talks, teaching
├── projects.html       MHMA Friction Compass, tools, frameworks
├── contact.html        Contact form + details
├── 404.html            Not-found page
├── robots.txt
├── sitemap.xml
└── assets/
    ├── css/site.css    The whole design system, one file, sectioned
    ├── js/site.js      All behavior, one file, sectioned
    └── img/            Optimized images (already resized and compressed)
```

Every page shares the same header, footer and mobile drawer markup. If you
change navigation, change it in all six HTML files.

---

## Before you publish, four things to check

1. **Email address.** The site currently uses `doneharris2014@gmail.com`
   throughout. If you'd rather use a different address, find-and-replace it
   across the `.html` files and in `assets/js/site.js` (`FALLBACK_EMAIL`).

2. **Domain.** Done. All canonical tags, Open Graph URLs and `sitemap.xml`
   point at `https://donaldharrisphd.com/`. If the domain ever changes, there
   are 12 references across seven files plus `CNAME`, so change them with a
   find-and-replace rather than by hand.

3. **Publication DOIs.** The four DOI links on `research.html` were constructed
   from the citation details in your CV. Click each one before launch and
   correct any that don't resolve.

4. **Preserved citation wording.** Per your note, "Crisis Intercept Mapping"
   has been replaced with "Systems Resource Mapping" everywhere it describes
   your work. It remains in four places on purpose, because they are verbatim
   titles of published work and delivered talks that can't be silently
   reworded: the *Community Mental Health Journal* article title (also listed
   on the home page), the 2021 VA/DoD conference talk title, and the 2020
   Governor's Challenge role description. Say the word if you'd rather drop
   those entries entirely.

---

## Contact form

The form tries three delivery methods and uses whichever is available, in order:

1. **A custom endpoint,** if you paste a URL into `FORM_ENDPOINT` at the top of
   `assets/js/site.js`. Works with Formspree, a Google Apps Script web app, or
   anything else that accepts a POST.
2. **Netlify Forms,** automatic. The form carries `name="contact"`,
   `data-netlify="true"`, a hidden `form-name` input and
   `data-netlify-honeypot`, which is everything Netlify needs. No configuration.
3. **mailto fallback.** Opens the visitor's email client with every field
   pre-filled. This is what runs on GitHub Pages or from a local file.

The same code is correct on every host: if the Netlify POST is rejected, it's
caught and the visitor drops to the mailto path rather than losing the message.

The honeypot field requires no configuration on any of the three paths.

---

## Deploying

See **`DEPLOY.md`** for the full walkthrough. Short version: domain from
Porkbun, hosting on Netlify, code on GitHub. Netlify redeploys on every push,
and it's the only one of these hosts that can process the contact form.

`CNAME` and `.nojekyll` in this folder are GitHub Pages artifacts. Netlify
ignores them, so they're harmless to leave in place.

Nothing here needs a server runtime. There is no database, no environment
variable, no build step, and no dependency to keep patched.

---

## Design system notes

`assets/css/site.css` is organized into 20 numbered sections with a table of
contents at the top. The things worth knowing:

- **Tokens live in `:root`.** Change `--accent` (currently cobalt `#2E5BFF`)
  and the whole site's signal color moves with it. Same for type scale,
  spacing, and the two neutrals (`--ink`, `--paper`).
- **Surfaces, not pages.** Any section can be `.surface-ink`, `.surface-ink-2`,
  `.surface-paper`, `.surface-paper-2` or `.surface-accent`. Components inside
  adapt automatically, that's what section 17b handles.
- **Type is fluid.** Everything scales with `clamp()`, so there are very few
  font-size media queries.
- **Motion is opt-in.** Add `data-reveal` to any element to have it fade up on
  scroll; add `data-reveal-delay="1"` through `"5"` to stagger a group. All
  motion is disabled automatically under `prefers-reduced-motion`.

`assets/js/site.js` is similarly sectioned. Every module is defensive: if its
markup isn't on the page, it quietly does nothing. Safe to include everywhere.

---

## Adding a writing section later

The structure is already there. Duplicate `research.html`, strip the body down
to the `.index-list` component, and point the rows at individual essay pages
built from the `.prose` and `.wrap-narrow` classes. The design system has the
pieces; it just needs posts.

---

## Accessibility and performance

- Skip link, focus-visible outlines, `aria-expanded` / `aria-controls` on the
  menu and accordions, `aria-live` on the form status.
- All images carry `alt` text; decorative ones use `alt=""`.
- Images are pre-optimized (largest is ~220 KB) and lazy-loaded below the fold.
- Fonts load from Google Fonts with `preconnect` and `display=swap`. To go
  fully self-hosted, download the three families into `assets/fonts/` and
  swap the `<link>` for an `@font-face` block.
- Print styles strip the navigation and dark backgrounds, so any page prints
  cleanly to PDF.
