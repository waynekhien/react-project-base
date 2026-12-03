import { Suspense, lazy } from 'react'
import { Route, Routes } from 'react-router-dom'
import PageLoading from './components/page-loading.tsx'
import { ROUTES } from './constants/routes.constant.ts'
import MainLayout from './layouts/main-layout.tsx'

const HomePage = lazy(() => import('./pages/home/home.tsx'))
const NotFoundPage = lazy(() => import('./pages/not-found/not-found.tsx'))
const SettingsPage = lazy(() => import('./pages/settings/settings.tsx'))

function App() {
  return (
    <Suspense fallback={<PageLoading />}>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path={ROUTES.HOME} element={<HomePage />} />
          <Route path={ROUTES.SETTINGS} element={<SettingsPage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  )
}

export default App
