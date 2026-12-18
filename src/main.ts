import './styles/lander.scss'
import './styles/page.scss'

// Entry point. Checks for WebGL before loading three.js and building the scene.
// If WebGL is missing or the scene throws while starting, the page shows a
// fallback message instead of failing silently.

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas')
    const gl =
      canvas.getContext('webgl2') ??
      canvas.getContext('webgl') ??
      canvas.getContext('experimental-webgl')
    return gl !== null
  } catch {
    return false
  }
}

function showFallback(reason: unknown): void {
  console.warn('Lander: showing WebGL fallback.', reason)
  document.querySelector<HTMLElement>('.lander-stage')?.setAttribute('hidden', '')
  document.getElementById('fallback')?.removeAttribute('hidden')
}

async function start(): Promise<void> {
  if (!hasWebGL()) {
    showFallback('WebGL is not available')
    return
  }
  try {
    // Loaded only after the check passes, so three.js isn't downloaded when it can't run.
    const { Experience } = await import('./myThree/Experience')
    const canvas = document.querySelector<HTMLCanvasElement>('canvas.webgl') ?? undefined
    new Experience(canvas)
  } catch (err) {
    showFallback(err)
  }
}

void start()
