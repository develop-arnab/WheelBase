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
background photos. Uploads go to `public/photos/uploads/`. Tell the client to resize photos to
about 1600 pixels wide first (phone originals are 5-8 MB and slow the site). Each vehicle also has
a "Booking code" field for the script and `data-valara-url` line from Valara (paste them as sent).

What it cannot do (on purpose): change the layout.

## The one step left: logging in

Decap's GitHub backend needs a small login service, because GitHub requires a secret that cannot
live in the browser. Pick one:

1. **DecapBridge** (decapbridge.com), recommended for the client. A hosted login: editors sign in
   with email or Google and do not need a GitHub account. You connect it to the repo once, then
   invite the client by email. Put the `base_url` and `auth_endpoint` it gives you in
   `public/admin/config.yml`.
2. **Your own login service on AWS**, e.g. a Lambda and API Gateway OAuth handler (there are
   open-source ones such as `decapcms-lambda-oauth2-backend`). Create a GitHub OAuth app whose
   callback points at the service, deploy it, and put its URL in `base_url`. Every editor then
   needs a GitHub account with push access to the repo.

Until one of these is set up, the editor opens but cannot log in on the live site.

## Trying it locally (no login needed)

```bash
npx decap-server        # in one terminal: lets the editor write to your local files
npm run dev             # in another
# open http://localhost:5173/admin/
```

## Amplify

- `/admin/` must be served as a plain file. If the Amplify app has a single-page rewrite rule,
  keep it as `404-200` (only for paths that do not exist), or add `/admin/<*>` above it with no
  rewrite. Use the address with the trailing slash.
- Builds must run on every push to `main` (the default when the branch is connected).
