import { Route, Routes } from 'react-router-dom'
import { ROUTES } from './constants/routes.constant.ts'
import HomePage from './pages/home-page.tsx'
import NotFoundPage from './pages/not-found-page.tsx'
import TestRouterPage from './pages/test-router-page.tsx'

function App() {
  return (
    <Routes>
      <Route path={ROUTES.HOME} element={<HomePage />} />
      <Route path={ROUTES.TEST_ROUTER} element={<TestRouterPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default App
