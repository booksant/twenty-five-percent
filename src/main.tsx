import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import App from './App'
import './index.css'
import { initTheme } from './hooks/useTheme'

async function bootstrap() {
  initTheme()
  registerSW({ immediate: true })
  if (import.meta.env.DEV) {
    const { maybeSeedDevData } = await import('./data/seedDevData')
    await maybeSeedDevData()
  }

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}

void bootstrap()
