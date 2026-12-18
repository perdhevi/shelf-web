# shelf.perdhevi.com

An index of the web apps and games I've built, each one served from its own sub-path:

| Path | App | Source |
| --- | --- | --- |
| `/` | This index page | this repo |
| `/lander/` | Landed, the 2022 Three.js game | `../lander-web` |
| `/neurons-to-attention/` | From one neuron to attention, an interactive AI explainer | `public/neurons-to-attention/` (static, no build) |

The main site, [perdhevi.com](https://perdhevi.com), stays separate and links here.

## How it fits together

- `index.html`, `src/` and `public/` are the index page (plain Vite + TypeScript, no framework).
- `apps.json` lists the apps. The index page renders one card per entry, and the build
  script uses the same file to find each app's repo.
- `scripts/assemble-apps.mjs` builds each app from its own repo, with its base path set
  to `/<slug>/`, and copies the output into `dist/<slug>/`.

So after `npm run build`, `dist/` is the whole subdomain, ready to upload.

## Build

You need Node.js 20.19+ or 22.12+. The app repos must sit next to this one, with their
dependencies installed:

```
C:\temp\shelf-web    (this repo)
C:\temp\lander-web
```

```sh
npm install                  # here
npm --prefix ../lander-web install
npm run build                # index page + every app into dist/
npm run preview              # serve dist/ at http://localhost:4173/
npm run dev                  # index page only (apps aren't served in dev)
```

## Deploy

Upload the contents of `dist/` to the web root of `shelf.perdhevi.com`. To make a zip for
upload (PowerShell):

```powershell
Compress-Archive -Path dist\* -DestinationPath shelf-dist.zip -Force
```

The host needs to serve `/<slug>/` as `/<slug>/index.html`, which every static host does by
default. No rewrite rules are needed.

## Adding an app

1. Make the app read its base path from an environment variable, as lander-web does with
   `LANDER_BASE` in its `vite.config.ts`.
2. Add an entry to `apps.json`: `slug` (the sub-path), `title`, `kicker`, `summary`, an
   optional `thumbnail` (put the image in `public/thumbs/`), `needs`, `repo` (its path
   relative to this repo), `baseEnv` (the variable from step 1) and any extra `links`.
3. Run `npm run build`.

A plain static page with no build step can live in `public/<slug>/index.html` instead:
add its `apps.json` entry without `repo` or `baseEnv`, and the build copies it as-is.

## License

[MIT](LICENSE): the index page, the build script and the static pages in `public/`
(including *From one neuron to attention*).

The apps built from other repos keep their own licences. Landed (`/lander/`) comes from
`../lander-web` and is [LGPL-2.1](https://github.com/perdhevi/lander-web). It is copied into
`dist/` at build time and is not stored in this repo. Fonts are loaded from Google Fonts
under their own licences (SIL Open Font License) and are not bundled here.
