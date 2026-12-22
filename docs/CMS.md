# Editing the site's words (content manager)

Every word on the page lives in one file, `src/content/site.json`: business details, button
labels, the fleet title, the strip under it, each vehicle's name, line, description, specs and
highlights, the add-ons, How it works and the closing band.

The content manager at **`/admin/`** (for example
`https://main.d1uqob4hr5lwf1.amplifyapp.com/admin/`) gives the client a form for each of those
sections. It is [Decap CMS](https://decapcms.org/), free and open source, configured in
`public/admin/config.yml`.

How a change goes live: the client edits and presses Publish, Decap saves the change as a commit
to `src/content/site.json` on `main` in GitHub, and Amplify rebuilds and publishes the site on
its own, usually within a few minutes. No developer is needed.

Photos can be changed too: each vehicle has a cover photo and a gallery, and the page has three
background photos. Uploads go to `public/photos/uploads/` at full size. The client does not need
to resize anything: every build runs `tools/optimize-uploads.mjs`, which makes a web-sized WebP
copy (at most 1280 px wide, turned the right way up) in `public/photos/uploads/web/` and points
the page at it. A file it cannot read (an iPhone HEIC, for instance) is used as uploaded and
listed as a warning in the build log. iPhones normally send JPEG when uploading from a browser. Each vehicle also has
a "Booking code" field for the script and `data-valara-url` line from Valara (paste them as sent).

What it cannot do (on purpose): change the layout.

## The one step left: logging in (DecapBridge, Google login)

The editor needs a login service, because GitHub requires a secret that cannot live in the
browser. We use **DecapBridge** (decapbridge.com): the client signs in with his Google account and
does not need a GitHub account.

1. Sign up at DecapBridge and add a site: Git provider GitHub, repo `develop-arnab/WheelBase`,
   a GitHub fine-grained access token for that one repo with read and write access to
   *Contents*, login URL `https://<live domain>/admin/index.html`, auth type **PKCE** (this is
   what enables "Log in with Google").
2. Click "Create site". DecapBridge shows a `config.yml`; copy only its `backend` lines
   (`base_url`, `auth_endpoint`, `auth_type`, `app_id` and the like) into the `backend:` block of
   `public/admin/config.yml`. Keep everything else in our file.
3. Push. Open `/admin/`, log in, then invite the client by email from "Manage collaborators".
4. Check DecapBridge's current plans before you sign up; its docs do not list prices.

When the site moves to the client's domain, update the login URL in DecapBridge and `site_url`
in `config.yml`. A self-hosted alternative is an AWS Lambda/API Gateway OAuth handler, but then
every editor needs a GitHub account with push access.

## Trying it locally (no login needed)

```bash
npm install             # once; the build uses sharp to resize photos
npx decap-server        # in one terminal: lets the editor write to your local files
npm run dev             # in another
# open http://localhost:5173/admin/
```

## Amplify

- `/admin/` must be served as a plain file. If the Amplify app has a single-page rewrite rule,
  keep it as `404-200` (only for paths that do not exist), or add `/admin/<*>` above it with no
  rewrite. Use the address with the trailing slash.
- Builds must run on every push to `main` (the default when the branch is connected).
