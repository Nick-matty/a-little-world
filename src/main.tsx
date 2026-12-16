import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import '@fontsource/cormorant-garamond/400.css'
import '@fontsource/cormorant-garamond/400-italic.css'
import '@fontsource/cormorant-garamond/500.css'
import '@fontsource/cormorant-garamond/600.css'
import '@fontsource/cormorant-garamond/600-italic.css'
import '@fontsource/dm-sans/400.css'
import '@fontsource/dm-sans/500.css'
import '@fontsource/dm-sans/600.css'
import '@fontsource/barlow-condensed/400.css'
import '@fontsource/barlow-condensed/500.css'
import '@fontsource/caveat/500.css'
import '@fontsource/caveat/600.css'
import './index.css'

import App from './App'

const rootElement = document.getElementById('root')
if (!rootElement) throw new Error('Root element #root was not found.')

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
