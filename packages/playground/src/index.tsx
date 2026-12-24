import { Analytics } from '@vercel/analytics/react'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app'
import { applyStoredCursorScheme } from './contexts/cursor-scheme'
import { applyStoredCustomSystemColors } from './lib/desktop-themes'
import './lib/asset-provisioner'
import './style.css'

applyStoredCursorScheme()
applyStoredCustomSystemColors()

createRoot(document.querySelector('#app')!).render(
  <StrictMode>
    <App />
    <Analytics />
  </StrictMode>,
)
