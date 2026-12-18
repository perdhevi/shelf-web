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

// The intro starts when the keyboard (the WebGL canvas) is clicked. Tell the player so,
// and let the hint button start it too, for keyboard and screen-reader users.
function showStartHint(canvas: HTMLCanvasElement): void {
  const hint = document.getElementById('intro-hint')
  if (!hint) return
  canvas.style.cursor = 'pointer'
  hint.removeAttribute('hidden')

  const hide = () => {
    canvas.style.cursor = ''
    hint.classList.add('is-leaving')
    window.setTimeout(() => hint.setAttribute('hidden', ''), 400)
  }
  canvas.addEventListener('click', hide, { once: true })
  hint.addEventListener('click', () => canvas.dispatchEvent(new MouseEvent('click')), { once: true })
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
    if (canvas) showStartHint(canvas)
  } catch (err) {
    showFallback(err)
  }
}

void start()
