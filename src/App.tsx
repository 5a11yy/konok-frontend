import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { toast } from 'sonner'
import { api } from './lib/api'
import { t } from './lib/i18n'
import Layout from './components/Layout'
import { RequireRole } from './components/RequireRole'
import { Skeleton } from './components/ui'
import Home from './pages/Home'
import Login from './pages/Login'
import Match from './pages/Match'
import Guides from './pages/Guides'
import GuideProfile from './pages/GuideProfile'
import MyTrips from './pages/MyTrips'
import GuideCabinet from './pages/GuideCabinet'
import NotFound from './pages/NotFound'

// Тяжёлые зависимости (leaflet, recharts) грузим лениво
const SelfTrip = lazy(() => import('./pages/SelfTrip'))
const Dashboard = lazy(() => import('./pages/Dashboard'))

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

const Fallback = () => (
  <div className="mx-auto max-w-6xl px-4 py-8">
    <Skeleton className="h-96 rounded-3xl" />
  </div>
)

export default function App() {
  useEffect(() => {
    // Будим Render, пока пользователь читает главную. Если сервер спал (до минуты),
    // честно говорим об этом, а не показываем бесконечные скелетоны.
    let done = false
    const timer = setTimeout(() => {
      if (!done) toast.loading(t('toast.wake'), { id: 'wake' })
    }, 4000)
    api.wakeUp().finally(() => {
      done = true
      clearTimeout(timer)
      toast.dismiss('wake')
    })
    return () => clearTimeout(timer)
  }, [])

  return (
    <BrowserRouter>
      <ScrollToTop />
      <Suspense fallback={<Fallback />}>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="login" element={<Login />} />
            <Route path="match" element={<Match />} />
            <Route path="guides" element={<Guides />} />
            <Route path="guides/:id" element={<GuideProfile />} />
            <Route path="trip" element={<SelfTrip />} />
            <Route path="stats" element={<Dashboard />} />
            <Route path="trips" element={<RequireRole role="TOURIST"><MyTrips /></RequireRole>} />
            <Route path="cabinet" element={<RequireRole role="GUIDE"><GuideCabinet /></RequireRole>} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
