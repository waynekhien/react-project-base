import { Route, Routes } from 'react-router-dom'
import { ROUTES } from './constants/routes.constant.ts'
import MainLayout from './layouts/main-layout.tsx'
import HomePage from './pages/home-page.tsx'
import NotFoundPage from './pages/not-found-page.tsx'
import TestRouterPage from './pages/test-router-page.tsx'

function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path={ROUTES.HOME} element={<HomePage />} />
        <Route path={ROUTES.TEST_ROUTER} element={<TestRouterPage />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default App
