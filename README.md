# shelf.perdhevi.com

An index of the web apps and games I've built, each one served from its own sub-path:

| Path | App | Source |
| --- | --- | --- |
| `/` | This index page | this repo |
| `/lander/` | Landed, the 2022 Three.js game | `apps/lander/` |
| `/neurons-to-attention/` | From one neuron to attention, an interactive AI explainer | `public/neurons-to-attention/` (static, no build) |

The main site, [perdhevi.com](https://perdhevi.com), stays separate and links here.

## How it fits together

- `index.html`, `src/` and `public/` are the index page (plain Vite + TypeScript, no framework).
- `apps.json` lists the apps. The index page renders one card per entry, and the build
  script uses the same file to find each app's folder.
- `apps/<slug>/` holds each app that has its own build. Each is a separate npm project
  with its own `package.json`, lockfile and licence.
- `scripts/assemble-apps.mjs` builds each app in `apps/`, with its base path set to
  `/<slug>/`, and copies the output into `dist/<slug>/`. It installs an app's dependencies
  (`npm ci`) the first time.

So after `npm run build`, `dist/` is the whole subdomain, ready to upload.

## Build

You need Node.js 20.19+ or 22.12+.

```sh
npm install                  # the index page
npm run build                # index page + every app into dist/
npm run preview              # serve dist/ at http://localhost:4173/
npm run dev                  # index page only (apps aren't served in dev)
```

## Updating Landed

Landed's source is in `apps/lander/`, a separate npm project with its own
`package.json`. Run the commands below from the root of this repo.

1. First time only, install the game's packages. (`npm run build` also does this when
   `apps/lander/node_modules` is missing.)

   ```sh
   npm --prefix apps/lander install
   ```

2. Edit files in `apps/lander/src/` and try them live at http://localhost:5173/lander/
   (the page reloads as you save):

   ```sh
   npm --prefix apps/lander run dev
   ```

3. Optional: type-check and build the game alone, then serve that build at
   http://localhost:4173/lander/:

   ```sh
   npm --prefix apps/lander run build
   npm --prefix apps/lander run preview
   ```

4. Build the whole shelf and check it, then deploy `dist/` (see below):

   ```sh
   npm run build
   npm run preview
   ```

5. Commit and push:

   ```sh
   git add apps/lander
   git commit -m "Landed: <what changed>"
   git push
   ```

Install or upgrade the game's packages inside its folder, so they go into
`apps/lander/package.json` and not the shelf's:

```sh
npm --prefix apps/lander install three@latest
```

The top-level build installs packages only when `node_modules` is missing. If you edit
`apps/lander/package.json` by hand, run step 1 again.

Keep these in mind:

- The game is served from `/lander/`. It finds its models and textures relative to that
  path, which it reads from `LANDER_BASE`. The shelf build sets it from the `slug` in
  `apps.json`, so renaming the slug changes the game's address.
- Code in `apps/lander/` is under its own [LGPL-2.1](apps/lander/LICENSE) licence; the rest
  of this repo is MIT.

## Deploy

Upload the contents of `dist/` to the web root of `shelf.perdhevi.com`. To make a zip for
upload (PowerShell):

```powershell
Compress-Archive -Path dist\* -DestinationPath shelf-dist.zip -Force
```

The host needs to serve `/<slug>/` as `/<slug>/index.html`, which every static host does by
default. No rewrite rules are needed.

## Adding an app

1. Put the app in `apps/<slug>/` and make it read its base path from an environment
   variable, as `apps/lander` does with `LANDER_BASE` in its `vite.config.ts`.
2. Add an entry to `apps.json`: `slug` (the sub-path), `title`, `kicker`, `summary`, an
   optional `thumbnail` (put the image in `public/thumbs/`), `needs`, `dir` (`apps/<slug>`),
   `baseEnv` (the variable from step 1) and any extra `links`.
3. Run `npm run build`.

A plain static page with no build step can live in `public/<slug>/index.html` instead:
add its `apps.json` entry without `dir` or `baseEnv`, and the build copies it as-is.

## License

[MIT](LICENSE) for everything in this repo except `apps/`: the index page, the build
script and the static pages in `public/` (including *From one neuron to attention*).

Each app in `apps/` keeps its own licence, in its own folder. Landed (`apps/lander/`) is
[LGPL-2.1](apps/lander/LICENSE), carried over from the repository it came from. Fonts are
loaded from Google Fonts under their own licences (SIL Open Font License) and are not
bundled here.
