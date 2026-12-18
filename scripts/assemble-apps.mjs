// Builds every app listed in apps.json from its own repo and copies the output into
// dist/<slug>/, so dist/ ends up holding the whole shelf.perdhevi.com site.
//
// Each app repo must already have its dependencies installed (npm install) and must
// read its base path from the environment variable named by `baseEnv`.

import { execSync } from 'node:child_process'
import { cpSync, existsSync, readFileSync, rmSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const { apps } = JSON.parse(readFileSync(resolve(root, 'apps.json'), 'utf8'))
const outDir = resolve(root, 'dist')

if (!existsSync(resolve(outDir, 'index.html'))) {
  console.error('dist/index.html is missing: build the shelf index first (npm run build).')
  process.exit(1)
}

for (const app of apps) {
  // Apps without a repo are static pages kept in public/<slug>/; Vite already copied them.
  if (!app.repo) {
    if (!existsSync(resolve(outDir, app.slug, 'index.html'))) {
      console.error(`[${app.slug}] no repo and no public/${app.slug}/index.html`)
      process.exit(1)
    }
    console.log(`\n[${app.slug}] static page from public/${app.slug}/`)
    continue
  }
  const repo = resolve(root, app.repo)
  if (!existsSync(resolve(repo, 'node_modules'))) {
    console.error(`[${app.slug}] ${repo} has no node_modules; run "npm install" there first.`)
    process.exit(1)
  }

  const base = `/${app.slug}/`
  console.log(`\n[${app.slug}] building ${repo} with ${app.baseEnv}=${base}`)
  execSync('npm run build', {
    cwd: repo,
    stdio: 'inherit',
    env: { ...process.env, [app.baseEnv]: base },
  })

  const target = resolve(outDir, app.slug)
  rmSync(target, { recursive: true, force: true })
  cpSync(resolve(repo, 'dist'), target, { recursive: true })
  console.log(`[${app.slug}] copied to dist/${app.slug}/`)
}
