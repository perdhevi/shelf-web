// Builds every app listed in apps.json from its folder under apps/ and copies the output
// into dist/<slug>/, so dist/ ends up holding the whole shelf.perdhevi.com site.
//
// Each app is its own npm project (own package.json and lockfile). Its dependencies are
// installed with `npm ci` the first time, and it must read its base path from the
// environment variable named by `baseEnv`.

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
  // Apps without a dir are static pages kept in public/<slug>/; Vite already copied them.
  if (!app.dir) {
    if (!existsSync(resolve(outDir, app.slug, 'index.html'))) {
      console.error(`[${app.slug}] no dir and no public/${app.slug}/index.html`)
      process.exit(1)
    }
    console.log(`\n[${app.slug}] static page from public/${app.slug}/`)
    continue
  }
  const appDir = resolve(root, app.dir)
  if (!existsSync(resolve(appDir, 'node_modules'))) {
    console.log(`\n[${app.slug}] installing dependencies in ${app.dir}`)
    execSync('npm ci', { cwd: appDir, stdio: 'inherit' })
  }

  const base = `/${app.slug}/`
  console.log(`\n[${app.slug}] building ${app.dir} with ${app.baseEnv}=${base}`)
  execSync('npm run build', {
    cwd: appDir,
    stdio: 'inherit',
    env: { ...process.env, [app.baseEnv]: base },
  })

  const target = resolve(outDir, app.slug)
  rmSync(target, { recursive: true, force: true })
  cpSync(resolve(appDir, 'dist'), target, { recursive: true })
  console.log(`[${app.slug}] copied to dist/${app.slug}/`)
}
