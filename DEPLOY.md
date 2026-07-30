# Publishing donaldharrisphd.com

Your chosen path: **domain from Porkbun, hosting on Netlify, code on GitHub.**

That's the right combination. Netlify makes the contact form work, deploys
automatically whenever you push, and Porkbun's ALIAS record support makes the
apex domain cleaner than the alternatives.

About 30 minutes of work, plus DNS propagation time.

---

## Order of operations

Do these in order. Steps 2 and 3 can't be swapped, because Netlify needs the
repository to exist before it can import it.

1. Buy the domain at Porkbun
2. Put the code on GitHub
3. Connect Netlify to the repository
4. Point the domain at Netlify
5. Turn on form notifications

---

## Step 1, Buy the domain

At [porkbun.com](https://porkbun.com), register **donaldharrisphd.com**.

- WHOIS privacy is included free and on by default. Leave it on, so your home
  address stays out of the public WHOIS database.
- Turn on **auto-renew** immediately. A lapsed domain on a professional site is
  a genuinely bad day.
- Decline the hosting and email upsells. You don't need either.

Don't touch DNS yet. You need the Netlify site name first.

---

## Step 2, Put the code on GitHub

1. Go to [github.com/new](https://github.com/new).
2. **Name:** `donaldharrisphd.com`
3. **Visibility:** Public or Private both work here. Netlify can deploy from a
   private repo on its free tier, unlike GitHub Pages. Private is the better
   default if you'd rather your source not be browsable.
4. Leave "Add a README file" **unchecked**, this folder already has one.
5. Create the repository, then click **uploading an existing file**.

**Drag the contents of `don-harris-site`, not the folder itself.** Open the
folder, select everything inside it with `Ctrl+A`, and drag that selection into
the browser. When you're done, `index.html` must sit at the top level of the
repository. If you see a `don-harris-site` folder in the repo instead, delete
and redo, or Netlify will publish an empty site.

Windows hides dotfiles, so `.nojekyll` may not come along in the drag. It's a
GitHub Pages artifact and Netlify ignores it, so on this path you can safely
skip it.

Commit the upload.

---

## Step 3, Connect Netlify

1. Sign up at [app.netlify.com/signup](https://app.netlify.com/signup) using
   **Sign up with GitHub**. That single click is the entire connection, there's
   no token to generate or webhook to configure.
2. **Add new site → Import an existing project → GitHub.** Authorize Netlify
   when prompted. You can scope access to just this one repository rather than
   your whole account, which is worth doing.
3. Select the repository.
4. Build settings, and this is the only place people get stuck:
   - **Build command:** leave completely empty
   - **Publish directory:** `.` — a single dot, meaning the repository root
5. **Deploy.** Roughly 30 seconds later you have a live site at something like
   `graceful-pastry-a1b2c3.netlify.app`.

**Open that URL and check the site properly before touching DNS.** Images,
fonts, the mobile menu, the accordions on the Projects page. If something is
broken here it's a file problem, not a domain problem, and it's far easier to
diagnose now.

While you're there, rename the site to something you'll recognize:
**Site configuration → Change site name.** Set it to `donaldharrisphd`. You need
this name for the DNS record in the next step.

---

## Step 4, Point the domain at Netlify

### 4a. Tell Netlify about the domain

In Netlify: **Domain management → Add a domain →** enter `donaldharrisphd.com`
→ **Verify → Add domain.**

Netlify will say DNS isn't configured yet. Expected.

When it offers to **use Netlify DNS**, decline for now and choose to keep
external DNS. Netlify DNS means handing your nameservers over, which works fine
but makes it harder to add email later. Keeping DNS at Porkbun costs you nothing
and keeps your options open.

### 4b. Add the records at Porkbun

In Porkbun, open your domain and click **DNS**. Delete the default parking
records Porkbun creates, then add these two:

| Type | Host | Answer |
|---|---|---|
| **ALIAS** | *(leave blank)* | `apex-loadbalancer.netlify.com` |
| **CNAME** | `www` | `donaldharrisphd.netlify.app` |

Two notes that matter:

**Use ALIAS, not A.** Porkbun supports ALIAS records, which is why I recommended
them. An ALIAS pointed at `apex-loadbalancer.netlify.com` resolves to whichever
Netlify load balancer is closest to the visitor, and survives Netlify changing
its IPs. The fallback, if you ever need it, is an `A` record pointing at
`75.2.60.5`, but ALIAS is strictly better. Only ever point an ALIAS at
`apex-loadbalancer.netlify.com`, never at a bare `.netlify.app` subdomain.

**The CNAME value is your Netlify site name** from the end of Step 3, with
`.netlify.app` on the end. If you didn't rename the site, use the random name
Netlify assigned.

### 4c. Wait, then confirm HTTPS

Porkbun's DNS usually propagates in 10 to 30 minutes. Netlify's docs allow up to
48 hours worst case.

Once `donaldharrisphd.com` loads your site, check **Domain management → HTTPS**
in Netlify. It provisions a free Let's Encrypt certificate automatically, and
usually it's already done. If it isn't, click **Verify DNS configuration** and
then **Provision certificate**.

Netlify redirects `www` to the bare domain automatically once both records
resolve. Nothing to configure.

---

## Step 5, Turn on form notifications

**Do not skip this.** Netlify will happily collect submissions into a dashboard
you never open.

**Site configuration → Forms → Form notifications → Add notification → Email
notification.** Enter `doneharris2014@gmail.com`.

The form itself needs nothing. Netlify's post-processing scans the deployed HTML,
finds `<form name="contact" data-netlify="true">` on the contact page, and starts
accepting submissions. The spam honeypot is already declared via
`data-netlify-honeypot="company_website"`, so bot submissions are discarded
silently.

Free tier is 100 submissions per month, far more than you'll see.

**Test it once end to end** after DNS resolves: submit the form on the live
domain and confirm the email arrives. A contact form that silently fails is
worse than no contact form.

---

## Updating the site later

Netlify redeploys automatically on every push to GitHub. So:

**Small text edits:** browse to the file on github.com, click the pencil, edit,
commit. Live in about a minute.

**Bigger changes:** edit files here on your computer, then **Add file → Upload
files** in GitHub and drag the changed ones in. Same filename overwrites.

If you break something, Netlify keeps every previous deploy. **Deploys →** pick
an earlier one **→ Publish deploy** rolls back instantly.

---

## Troubleshooting

**Netlify deploys but the site is blank or 404s.** Publish directory isn't `.`,
or the files are nested one folder deep in the repo. Check that `index.html` is
at the repository root.

**Site works on `.netlify.app` but not the custom domain.** DNS hasn't
propagated, or the `www` CNAME points at the wrong site name. Verify at
[dnschecker.org](https://dnschecker.org).

**Form submits but no email arrives.** Notifications weren't configured, Step 5.
Check **Forms** in Netlify to see whether the submission was captured at all. If
submissions aren't appearing, confirm the deployed HTML still contains
`data-netlify="true"` on the form.

**Certificate error or "not secure" warning.** Certificate hasn't provisioned.
Domain management → HTTPS → Verify DNS configuration, then wait.

**Some images 404 but others load.** Case sensitivity. Netlify is
case-sensitive, Windows isn't. Every filename here is lowercase and verified to
match its references, so this shouldn't happen, but it's the usual culprit.

---

## Before you announce it

- **Click all four DOI links on the Research page.** I built them from your CV
  citations and have not verified them. This is the highest-risk item on the
  site, because a broken citation link on an academic's page is embarrassing in
  a specific way.
- Submit the contact form once and confirm the email lands.
- Open the site on your phone. The hero crop and the mobile menu are worth
  checking on a real device.
- Paste the URL into LinkedIn's post composer to preview the social card. The
  `og:image` tags are absolute URLs, so the speaking photo should appear.
- Add the domain to your LinkedIn profile's website field.

---

## Appendix: the GitHub Pages route

Kept for reference in case you ever want to drop Netlify. Pages can't process
form submissions, so the contact form falls back to opening the visitor's email
client.

1. Repository must be **public** on the free tier.
2. **Settings → Pages → Source:** Deploy from a branch, `main`, `/ (root)`.
3. Keep the `CNAME` and `.nojekyll` files, both are Pages-specific.
4. DNS at Porkbun for Pages differs from Netlify. Four `A` records on the apex
   pointing at `185.199.108.153`, `185.199.109.153`, `185.199.110.153`,
   `185.199.111.153`, plus a `www` CNAME to `YOURUSERNAME.github.io` with no
   repository name appended.
5. **Settings → Pages → Enforce HTTPS** once DNS resolves.

Don't configure both hosts' DNS at once. Pick one.
