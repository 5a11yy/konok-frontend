import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'sonner'
import { AuthProvider } from './lib/auth'
import { LangProvider } from './lib/i18n'
import App from './App'
import './index.css'

// После нового деплоя старые чанки исчезают: если ленивый экран не загрузился, перезагружаем страницу один раз.
window.addEventListener('vite:preloadError', (e) => {
  e.preventDefault()
  if (!sessionStorage.getItem('konok.reloaded')) {
    sessionStorage.setItem('konok.reloaded', '1')
    window.location.reload()
  }
})
window.addEventListener('load', () => setTimeout(() => sessionStorage.removeItem('konok.reloaded'), 10_000))

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      // 4xx не повторяем — это осмысленный ответ сервера
      retry: (n, err) => n < 1 && !((err as { status?: number }).status! >= 400),
    },
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <LangProvider>
          <App />
        </LangProvider>
        <Toaster position="top-center" richColors closeButton toastOptions={{ style: { fontFamily: "'Konok Text', ui-sans-serif, sans-serif" } }} />
      </AuthProvider>
    </QueryClientProvider>
  </StrictMode>,
)
