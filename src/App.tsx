import { MotionConfig } from 'framer-motion'
import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { ErrorBoundary } from './components/ErrorBoundary'
import { PageLoader } from './components/ui/Ornaments'
import { Toaster } from './components/ui/Toast'

const StudioPage = lazy(() => import('./pages/StudioPage'))
const PreviewPage = lazy(() => import('./pages/PreviewPage'))
const GiftPage = lazy(() => import('./pages/GiftPage'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <ErrorBoundary>
        <MotionConfig reducedMotion="user">
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<StudioPage />} />
              <Route path="/studio" element={<StudioPage />} />
              <Route path="/preview" element={<PreviewPage />} />
              <Route path="/for-grace" element={<Navigate to="/g/for-grace" replace />} />
              <Route path="/g/:slug" element={<GiftPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </MotionConfig>
        <Toaster />
      </ErrorBoundary>
    </BrowserRouter>
  )
}
