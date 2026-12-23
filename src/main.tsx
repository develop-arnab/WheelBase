import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/tokens.css'
import './styles/base.css'
import { App } from './App'
import './styles/motion.css' // last, so it layers over the component styles

const root = createRoot(document.getElementById('root')!)
const draw = () =>
  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
draw()

// inside the content manager (/admin) the page is a live preview
const cms = new URLSearchParams(window.location.search).get('cms')
if (cms && window.self !== window.top) import('./preview').then((p) => p.startPreview(cms, draw))
