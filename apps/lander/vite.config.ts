import { defineConfig, loadEnv } from 'vite'

// The app is served under a sub-path of the showcase site. Set LANDER_BASE
// (in the shell or a .env file) to change it; it must start and end with "/".
// Use LANDER_BASE=/ to serve from a domain root.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  let base = env.LANDER_BASE || '/lander/'
  if (!base.startsWith('/')) base = '/' + base
  if (!base.endsWith('/')) base += '/'

  return {
    base,
    build: {
      chunkSizeWarningLimit: 700, // three.js alone is ~610 kB minified
      rollupOptions: {
        output: {
          // Keep three.js in its own chunk so the WebGL check and fallback load
          // without it.
          manualChunks: (id: string) => (id.includes('node_modules/three') ? 'three' : undefined),
        },
      },
    },
  }
})
