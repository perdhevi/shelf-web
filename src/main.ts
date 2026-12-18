import './style.css'
import data from '../apps.json'

interface AppLink { href: string; label: string }
interface App {
  slug: string
  title: string
  kicker: string
  summary: string
  thumbnail?: string
  needs?: string
  links?: AppLink[]
}

const apps: App[] = data.apps

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className?: string, text?: string) {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (text) node.textContent = text
  return node
}

function card(app: App): HTMLElement {
  const href = `${import.meta.env.BASE_URL}${app.slug}/`
  const article = el('article', 'card')

  if (app.thumbnail) {
    const media = el('a', 'card-media')
    media.href = href
    media.setAttribute('aria-hidden', 'true')
    media.tabIndex = -1
    const img = el('img')
    img.src = `${import.meta.env.BASE_URL}${app.thumbnail}`
    img.alt = ''
    img.loading = 'lazy'
    media.append(img)
    article.append(media)
  }

  const body = el('div', 'card-body')
  body.append(el('div', 'kicker', app.kicker))
  const h2 = el('h2')
  const titleLink = el('a', undefined, app.title)
  titleLink.href = href
  h2.append(titleLink)
  body.append(h2, el('p', undefined, app.summary))
  if (app.needs) body.append(el('p', 'needs', `Needs: ${app.needs}`))

  const links = el('div', 'links')
  const open = el('a', 'btn-primary', 'Open →')
  open.href = href
  links.append(open)
  for (const l of app.links ?? []) {
    const a = el('a', 'label-strong', `${l.label} ↗`)
    a.href = l.href
    a.target = '_blank'
    a.rel = 'noopener'
    links.append(a)
  }
  body.append(links)
  article.append(body)
  return article
}

document.getElementById('apps')?.append(...apps.map(card))
