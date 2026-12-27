# OctopusTechnology

The public site. Static HTML in `public/`, served by nginx.

## Using it

### Open the menu

1. Press **Menu**.
2. You should now see **Home**, **Services**, **Learn**, **Blog**, **Projects**, **Writing**, **About**, **Contact**, and **Apps**.

### Open the blog

1. Press **Menu**.
2. Press **Blog**.
3. You should now see the heading **Octopus Homelab**.

### Open your apps

1. Press **Menu**.
2. Press **Apps**.
3. If you are signed in, you should now see **Account** and **Sign out**. If you are not, you should now see **Username** and **Sign in**.

### Read the learn page

1. Press **Menu**.
2. Press **Learn**.
3. You should now see the heading **Octopus Education** and the heading **Where it lives**.

### Read the project list

1. Press **Menu**.
2. Press **Projects**.
3. You should now see the heading **Things I've built**.

### Read a piece of writing

1. Press **Menu**.
2. Press **Writing**.
3. You should now see the heading **Writing**.
4. Press **Read it** on the piece you want.
5. You should now see that piece.

### Read the about page

1. Press **Menu**.
2. Press **About**.
3. You should now see the heading **About**.

### Look up a stock or a coin

1. Press **Menu**.
2. Press the line that starts with **Prices:**.
3. Type a symbol in **Stock or coin symbol**.
4. Open **Type** and choose **Crypto** or **Stock**.
5. Press **Show**.
6. You should now see a chart for that symbol.

### Read the security checkup plans

1. Press **Menu**.
2. Press **Services**.
3. You should now see the heading **Services**.
4. Find **Small business security checkup**.
5. You should now see **Quick Check**, **Standard Checkup**, and **Quarterly Watch**.

### Ask for a security checkup

1. Press **Menu**.
2. Press **Services**.
3. Move down to the heading **Book**.
4. Type your name in **Your name**.
5. Type an email in **Email**, or a phone number in **Phone**.
6. Open **Best way to reply** and choose **Email**, **Text message**, or **Phone call**.
7. Open **Service**.
8. Under **Security checkup**, choose **Quick Check**, **Standard Checkup**, **Quarterly Watch**, or **Larger office checkup**.
9. Type what you want checked in **What is wrong, and when did it start?**.
10. Press **Send request**.
11. You should now see the button say **Sending...**, then **Thank you, your request is in. I will reply within one business day. Nothing has been charged.**
12. If it does not go through, you should see a message on the form, and the button returns to **Send request**.

### Read the footer pages

1. At the bottom of the page, press **Pricing**.
2. You should now see the heading **Access and pricing**.
3. Press **Terms**.
4. You should now see the heading **Terms of Service**.
5. Press **Privacy**.
6. You should now see the heading **Privacy Policy**.
7. Press **Refunds**.
8. You should now see the heading **Refund Policy**.

### Find where to report a security problem

1. Press **Menu**.
2. Press **Contact**.
3. You should now see the heading **Contact**.
4. Find the heading **Report a security problem**.
5. You should now see that heading and the note under it.

## The projects page

`public/projects.html` is **half generated**. The prose is written by hand; the
facts are read from the repositories.

That split exists because the previous version of this page was entirely
hand-maintained and listed two projects out of thirty-five. Anything a script
can keep true, a script should keep true — but no script can write why a piece
of work was difficult, and for this audience that is the only part worth
reading.

```bash
node tools/build-projects.mjs           # regenerate the cards
node tools/build-projects.mjs --check   # fail if the page is out of date
```

- **Prose** — `content/projects.js`. Edit freely.
- **Facts** — languages, last-updated, commit and test counts, derived from the
  sibling repos in the workspace at build time.
- Only the region between the `PROJECTS:START` / `PROJECTS:END` markers is
  rewritten. Nav, footer, lizard and rat are untouched.

Run it after a stretch of work and commit the result. It needs the sibling
repos checked out, so it runs locally rather than in the image build.

## Run it

There is nothing to install: `package.json` has no dependencies, and the scripts use Node alone.

```sh
npm test            # node --test test/*.test.js
npm run check       # every page's ?v= stamp is current, and every page has the lizard button and the same nav
npm run stamp       # rewrite the ?v= stamps after a CSS or JS change
npm run projects    # regenerate the cards on the projects page
```

To see it as nginx serves it, with the same cache headers:

```sh
docker build -t octopus-site .
docker run --rm -p 8080:80 octopus-site     # then open http://localhost:8080
```

`docker-compose.yml` is for the server: it joins the external `web_proxy` network, which a laptop won't have.

## Map

- `public/`: the whole site, copied into the image as-is. Top-level pages (`index`, `about`, `projects`, `writing`, `learn`, `contact`, `privacy`, `terms`, `refunds`), `writing/` (one HTML file per essay), `scripts/main.js` (nav and lizard button), `scripts/prices.js` and `scripts/book.js` (services prices and booking form, from the IT desk), `scripts/guides.js` (services.html#guides: the IT desk's public repair guides from `it.octopustechnology.net/api/public/guides`; the section keeps a plain link when the feed is down), `styles/main.css`, `images/`, `robots.txt`, `sitemap.xml`, `ads.txt`, `.well-known/security.txt`.
- `content/projects.js`: the hand-written half of the projects page.
- `tools/build-projects.mjs`: rewrites the region between the `PROJECTS:START` and `PROJECTS:END` markers in `public/projects.html`.
- `tools/stamp-assets.mjs`: writes the `?v=<hash>` stamp on every CSS and JS link (`npm run stamp`).
- `public/scripts/ticker.js`: the Prices item in the menu: one stock or coin, remembered in the browser, drawn by TradingView's embed and loaded only when opened.
- `tools/check-pages.mjs`: every page has exactly one lizard button (in the footer) and its audio element, and the same nav (`npm run check` runs this plus the stamp check).
- `Dockerfile`, `nginx.conf`: nginx image, the derived `/api/build` stamp, cache rules (HTML never cached), redirects. `docker-compose.yml` builds it and passes no environment.
- `test/serving.test.js`: the cache policy, stamps, build endpoint, redirects, nav and security.txt, run against the real files.
- `backend/`, `schema.sql`, `public/scripts/money-tracker.js`, `public/styles/money-tracker.css`: not part of the site. The backend is described below; the two money-tracker files are linked from no page.

## Adding things

- **A page.** Copy an existing page in `public/` so the nav, lizard button, `<audio id="lizardSound">`, `scripts/main.js` and the AdSense ownership meta tag come along. Add it to the nav of every other page, to `NAV` in `tools/check-pages.mjs` if it is a top-level section, and to `public/sitemap.xml`. Run `npm run stamp`, then `npm run check` and `npm test`. `test/serving.test.js` proves the stamps, the ownership meta tag (exactly one per page, no ad script) and the nav; `check-pages.mjs` proves the lizard and nav.
- **An essay.** Copy a file in `public/writing/`, add its card to `public/writing.html` and its URL to `public/sitemap.xml`, then the same stamp, check and test run.
- **A project on the projects page.** Add an entry to `content/projects.js` (`name`, `repo` = the directory name in the workspace, `url` = public GitHub link or `null`, `blurb`, `detail`, `highlights`) and read the rules in that file's header comment (no subdomains, stack names or topology). Then run `node tools/build-projects.mjs`, which needs the sibling repos checked out, and commit the result; `--check` fails if the page is stale.
- **A stylesheet or script change.** Run `npm run stamp` and commit the new `?v=` values; the "stamper reports every page current" test fails otherwise.
- **Env vars.** None: the site is static and the compose file passes no environment.

## What does not go on this page

No subdomains, no stack names, no ports, no service topology. The estate is
described, never mapped — a portfolio should not double as reconnaissance.
`content/projects.js` says this too, where someone adding a project will read it.

## `backend/` is not part of this site, and never has been

`backend/` and `schema.sql` are an **abandoned prototype**. Nothing builds them
and nothing runs them.

The `Dockerfile` at the root of this repo is `nginx:alpine`; it copies `public/`
and nothing else. There is no Node in the image, `docker-compose.yml` builds
that Dockerfile and passes no environment at all, and `backend/Dockerfile` is
referenced by no compose file in the workspace. The site is static.

What it was: a first cut at the budget tracker — pay periods, expenses,
accounts, debts — with its own user table, its own bcrypt registration and its
own JWT signing. That work moved into a service of its own long ago and grew
well past this, so what is left here is the ancestor, not a component.

**It is kept only as history, and three things about it mislead.**

- It signs its own tokens with `JWT_SECRET`. Single sign-on issues tokens from
  one service and nothing else mints them, so this is the one file in the
  workspace that contradicts that rule — and it turns up in every audit of who
  holds that variable, looking live each time.
- It exposes an unauthenticated `POST /register`. Harmless while nothing builds
  it; a public sign-up outside SSO the moment anything does.
- It has been maintained by accident. The last commit to it bumped Node 18 → 22
  and rebuilt bcrypt against the new image — real work, spent on a Dockerfile
  that is never invoked.

Nothing here is exposed: it hardcodes no credentials and reads everything from
the environment, which is empty for it in any case. Delete it whenever the
history is no longer wanted — git keeps it either way.

Links to the booking form: `services.html?service=<key>#book` picks a service, `services.html?about=<text>#book` starts the message (Octopus IT's guides and fault finder use it).
