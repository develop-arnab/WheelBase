# The website manager (/admin/)

Where the client changes the website himself. It is [Decap CMS](https://decapcms.org/) (free, open
source) with our own menu, home page, live preview and styling.

- **Home** shows the website. Click any part of it to open that part's form.
- **Vehicles**: a photo card for each. Add, edit or delete vehicles and their photos.
- **Page sections** and **Settings**: one short form each.
- Every form has a **live preview** beside it, at computer or phone size. Nothing is public until
  he presses Publish.

## Try it on your computer (no login)

```bash
npm install          # once, and again after package.json changes
npm run admin        # opens http://localhost:5173/admin/ ; press "Sign in"
```

Publishing here changes the files in your own `src/content/` and `public/photos/uploads/`. The
website at http://localhost:5173 updates at once. Nothing reaches GitHub until you commit and
push. To undo a test: `git checkout src/content` and delete the test photos.

## Where words and photos are stored

In the GitHub repo, next to the code. There is no database and no S3 bucket to look after.

| What | Where |
| --- | --- |
| Each vehicle | `src/content/vehicles/<name>.json` |
| Page sections | `src/content/sections/*.json` |
| Business details, booking buttons | `src/content/settings/*.json` |
| Uploaded photos | `public/photos/uploads/` |

Publish = a commit to `main`; Amplify rebuilds and serves the result. Every change has a history
and can be undone in GitHub. Before each build `tools/optimize-uploads.mjs` makes a web-sized WebP
copy (at most 1280 px wide) of every uploaded photo, so phone photos can be uploaded as they are. A
file it cannot read (an iPhone HEIC, for instance) is used as uploaded, with a warning in the build
log. S3 would only be worth adding for video or many hundreds of photos.

## Going live: the login (DecapBridge)

GitHub needs a secret that cannot live in the browser, so the live editor needs a login service.
With **DecapBridge** (decapbridge.com) the client signs in with Google and needs no GitHub account.
Its free plan listed 3 sites and 10 collaborators per site when checked on Dec 22 2026.

1. In GitHub, create a fine-grained access token for `develop-arnab/WheelBase` only, with
   *Contents: Read and write*.
2. In DecapBridge, add a site: GitHub, `develop-arnab/WheelBase`, that token, login URL
   `https://main.d1uqob4hr5lwf1.amplifyapp.com/admin/index.html`, auth type **PKCE** (this allows
   Google login).
3. It shows a `config.yml`. Copy only its `backend:` lines over ours in `public/admin/config.yml`;
   keep our `commit_messages` and everything below.
4. Push. When Amplify finishes, open `/admin/` and sign in.
5. Invite the client by email under "Manage collaborators".

When the site moves to the client's domain, update the login URL in DecapBridge, and `site_url` and
`display_url` in `config.yml`.

## For developers

- `public/admin/config.yml` defines the forms, `admin.js` the menu, home page and preview,
  `admin.css` the look.
- The Decap version is fixed in `public/admin/index.html` because `admin.css` styles its parts.
  After raising it, check every screen.
- The scripts in `index.html` must stay inside `<body>`: in `<head>` the page is blank.
- A new section: add its JSON file, read it in `src/content/index.ts`, put
  `data-edit="sections/<name>"` on its element, then add it to `config.yml` and to the menu and
  preview lists in `admin.js`.
- Amplify: a single-page rewrite rule must be `404-200`, so that `/admin/` is served as a file.
- Commit `package-lock.json` whenever `package.json` changes: `npm ci` fails without it.
