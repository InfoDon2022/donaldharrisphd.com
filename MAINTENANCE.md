# Updating donaldharrisphd.com

The site is live. This is how you change it without breaking it.

---

## The one rule that prevents every bad outcome

**This folder on your computer is the master copy. GitHub is a mirror of it.**

```
Claude_Working_Folder/Don_Personal_Website/don-harris-site/   ← edit HERE
                        ↓  upload changed files
              github.com/InfoDon2022/donaldharrisphd.com      ← never edit here
                        ↓  automatic, ~40 seconds
                  donaldharrisphd.com                          ← live site
```

**Do not edit files directly on github.com.** It's tempting, the pencil icon is
right there, and it works. But the moment you do it, your local folder is stale.
The next time you ask me to make a change, I'll edit the stale version and your
upload will silently wipe out whatever you did on GitHub. There's no warning and
no error, you just lose work.

One direction only: local → GitHub → live.

If you ever do edit on GitHub in a pinch, tell me before asking for the next
change so I can pull your version down first.

---

## The standard update loop

**1. Tell me what to change.** Plain language is fine. "Add my new JHC paper to
the research page." "The Friction Compass is in beta now, not prototype."
"Swap the About hero photo."

**2. I edit the files here** and tell you exactly which ones changed. I also run
the link and structure audit so a typo in an href doesn't reach the live site.

**3. Check it locally.** Double-click the changed page in this folder, for
example `research.html`, and it opens in your browser. Everything works offline
except the contact form, which falls back to opening your email client.

**4. Upload only the changed files to GitHub.**

   - Go to `github.com/InfoDon2022/donaldharrisphd.com`
   - **Add file → Upload files**
   - Drag in only the files I listed as changed
   - Same filename overwrites the old version, that's expected
   - Scroll down, write a short note in the commit box (for example
     "Add 2026 JMIR paper"), click **Commit changes**

**5. Netlify deploys automatically.** No button to press. Watch it under
**Deploys** in Netlify if you want, roughly 30 to 60 seconds from "Published"
to live.

**6. Check the live page.** Hard refresh with `Ctrl+Shift+R` to bypass your
browser cache, otherwise you may see the old version and think it failed.

---

## Which file holds what

| You want to change | Edit this |
|---|---|
| Homepage headline, stats, the three "what I do" cards | `index.html` |
| Bio, timeline, awards, service section, ORCID | `about.html` |
| Publications, talks, dissertation findings, teaching | `research.html` |
| Friction Compass, tools, frameworks | `projects.html` |
| Contact form fields, what you're open to | `contact.html` |
| Navigation menu, footer | **all six HTML files**, they each carry their own copy |
| Colors, fonts, spacing, any visual style | `assets/css/site.css` |
| Behavior: menu, scroll effects, form logic | `assets/js/site.js` |
| Photos | `assets/img/` |

The nav and footer being duplicated across six files is the one real downside of
having no build step. It's a fine trade for a site this size, but it does mean
"add a page to the menu" is a six-file change. Ask me, don't do it by hand.

---

## Adding a publication

The most common update. New entries go at the **top** of the list in
`research.html`, just after `<div data-reveal>` in the Publications section.

```html
<article class="pub">
  <span class="pub__year">2026</span>
  <h3 class="pub__title">Full Title of the Paper Exactly as Published</h3>
  <p class="pub__cite">Harris, D., &amp; Coauthor, A. (2026). <em>Journal Name,</em> 12(3), 45–60.</p>
  <a class="arrow-link" href="https://doi.org/10.XXXX/XXXXX" target="_blank" rel="noopener">View publication</a>
</article>
```

Two things to get right:

- **Use `&amp;` not a bare `&`** in citations. A raw ampersand is invalid HTML
  and can break the rest of the page.
- **Verify the DOI before it goes live.** Every DOI I originally constructed
  from your CV was wrong, and one pointed at a paper about schoolchildren
  learning to code. Paste the DOI into
  `https://api.crossref.org/works/YOUR-DOI` and confirm the title that comes
  back is yours. Or just ask me and I'll check it.

If it's a headline paper, also add it to the four-item list on `index.html`.

---

## Adding a talk

In the Talks section of `research.html`. Newest first, and renumber the
`index-row__num` values below it.

```html
<li><div class="index-row">
  <span class="index-row__num">01</span>
  <span>
    <span class="index-row__title">Title of the Talk</span>
    <span class="index-row__meta">Conference Name · City, Country · any note</span>
  </span>
  <span class="index-row__aside">Mon 2026</span>
</div></li>
```

The `·` separator is a middle dot. Copy it from an existing row rather than
typing it.

---

## Adding or changing photos

**Don't drop a phone photo straight in.** A 4 MB image will make the page
noticeably slow, and slow pages lose the visitors you're trying to impress.

Put the original in `Don_Personal_Website/` and ask me. I'll crop it to the
right aspect ratio, resize it, compress it, strip the EXIF rotation that makes
photos appear sideways, and wire it into the page. Every image currently on the
site went through that, which is why the whole thing is 1.7 MB.

If you want to do it yourself: longest edge 1600px or less, JPEG quality around
84, and keep filenames **lowercase with no spaces**. Netlify is case-sensitive
even though Windows isn't, so `Photo.JPG` will 404 while `photo.jpg` works.

---

## If something breaks

**Netlify keeps every previous deploy.** In Netlify: **Deploys** → click the
last version that worked → **Publish deploy**. The live site reverts in seconds.
This works even if the current code is badly broken, so nothing you do is
permanent.

Then fix the file locally, upload again, and the rollback is superseded.

**Common symptoms:**

| Symptom | Cause |
|---|---|
| Page loads but looks like plain text | `assets/` folder missing or renamed |
| One image is broken, others fine | Filename case mismatch, or wrong path |
| Change doesn't appear | Browser cache, hard refresh with `Ctrl+Shift+R` |
| Whole page after a certain point vanishes | Unclosed tag or a raw `&` in text |
| Deploy says "Failed" | Open the log in Netlify, paste it to me |

---

## Things not to touch

- **`CNAME`** — the domain. Change it in Netlify's Domain management instead.
- **`.nojekyll`** — leftover from the GitHub Pages plan, harmless.
- **The `<form>` attributes on `contact.html`** — `name="contact"`,
  `data-netlify="true"`, the hidden `form-name` input and
  `data-netlify-honeypot`. Remove any of these and the contact form silently
  stops delivering. It will still look like it works.
- **`sitemap.xml`** — only needs updating if you add or remove a whole page.

---

## Worth doing occasionally

- **Test the contact form** every few months. Submit it and confirm the email
  arrives. Silent failure is the failure mode here.
- **Check Netlify form submissions** at Forms in the sidebar, in case a
  notification got filtered into spam.
- **Confirm the domain auto-renews** at Porkbun once a year.
- **Re-check your DOI links** after any publisher migration.

---

## When you outgrow this

Two things would justify a change in approach:

**A writing section.** The design system already has the pieces, an
`.index-list` for the archive and `.prose` for the posts. But once you're
publishing regularly, hand-editing HTML per post gets old. That's the point to
consider a static site generator, where posts are Markdown files.

**The six-file nav duplication becoming annoying.** Same answer. Not worth it
yet at five pages.

Neither is urgent. A static site with no dependencies is the most durable thing
you can own online: nothing to patch, nothing to break, no framework that stops
being maintained. This will still work in ten years.
