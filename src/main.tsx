import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { registerSW } from 'virtual:pwa-register'
import App from './App.tsx'
import './index.css'

// Versão nova publicada: o app a baixa e se recarrega sozinho.
// No celular ele costuma só voltar do segundo plano, então procura de novo nessa hora.
registerSW({
  immediate: true,
  onRegisteredSW(_endereco, registro) {
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') registro?.update().catch(() => {}) // sem internet, tenta na próxima
    })
  },
})

// Pede ao navegador para não apagar os dados quando faltar espaço.
navigator.storage?.persist?.()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* useTransitions={false}: o endereço atualiza na hora, sem atrasar o que você digita */}
    <BrowserRouter useTransitions={false}>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
