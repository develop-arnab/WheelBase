/*
  The site as shown inside the content manager (/admin). Loaded only when the
  page is in a frame there (see main.tsx); visitors never download it.

  ?cms=home    each part of the page is outlined on hover; a click opens its form
  ?cms=editor  the page shows what is being typed in the form, before it is saved
*/
import { setContent } from './content'
import './styles/preview.css'

export function startPreview(mode: string, draw: () => void) {
  const { origin } = window.location
  const tell = (message: object) => window.top?.postMessage(message, origin)
  document.documentElement.dataset.cms = mode

  // nothing in the preview is a working link or button
  window.addEventListener(
    'click',
    (e) => {
      e.preventDefault()
      e.stopPropagation()
      const part = (e.target as Element).closest<HTMLElement>('[data-edit]')
      if (mode === 'home' && part) tell({ type: 'cms:open', path: part.dataset.edit })
    },
    true,
  )

  // bring the part being edited into view, and mark a vehicle's card
  let shown = ''
  const reveal = () => {
    document.querySelector('[data-editing]')?.removeAttribute('data-editing')
    const part = [...document.querySelectorAll<HTMLElement>('[data-edit]')].filter((el) => el.dataset.edit === shown).pop()
    if (!part || shown === 'sections/top') return
    part.dataset.editing = ''
    window.scrollTo({ top: Math.max(0, part.getBoundingClientRect().top + window.scrollY - 110), behavior: 'instant' })
  }
  window.addEventListener('message', (e) => {
    if (e.origin !== origin || e.data?.type !== 'cms:content') return
    const { path, data } = e.data as { path: string; data: unknown }
    setContent(path, data)
    draw()
    if (shown === path) return
    shown = path
    requestAnimationFrame(reveal)
  })
  // the preview was hidden (on a phone) or changed size
  window.addEventListener('resize', () => requestAnimationFrame(reveal))
  tell({ type: 'cms:ready' })
}
