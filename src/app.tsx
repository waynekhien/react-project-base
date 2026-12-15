import { Suspense, lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import GuestRoute from './components/auth/guest-route.tsx'
import PermissionRoute from './components/auth/permission-route.tsx'
import ProtectedRoute from './components/auth/protected-route.tsx'
import PageLoading from './components/feedback/page-loading.tsx'
import {
  AUTH_ROUTE_REDIRECTS,
  ROUTES,
  ROUTE_REQUIRED_PERMISSIONS,
} from './constants/routes.constant.ts'
import AuthLayout from './layouts/auth-layout.tsx'
import MainLayout from './layouts/main-layout.tsx'

const AccountPage = lazy(() => import('./pages/account/account.tsx'))
const ForgotPasswordPage = lazy(() => import('./pages/auth/forgot-password.tsx'))
const HomePage = lazy(() => import('./pages/home/home.tsx'))
const LoginPage = lazy(() => import('./pages/auth/login.tsx'))
const NotFoundPage = lazy(() => import('./pages/not-found/not-found.tsx'))
const OAuthCallbackPage = lazy(() => import('./pages/auth/oauth-callback.tsx'))
const RegisterPage = lazy(() => import('./pages/auth/register.tsx'))
const RolesPage = lazy(() => import('./pages/roles/roles.tsx'))
const SettingsPage = lazy(() => import('./pages/settings/settings.tsx'))
const UsersPage = lazy(() => import('./pages/users/users.tsx'))

function App() {
  return (
    <Suspense fallback={<PageLoading />}>
      <Routes>
        {AUTH_ROUTE_REDIRECTS.map((redirect) => (
          <Route
            key={redirect.from}
            path={redirect.from}
            element={<Navigate to={redirect.to} replace />}
          />
        ))}
        <Route path={ROUTES.OAUTH_CALLBACK} element={<OAuthCallbackPage />} />
        <Route element={<GuestRoute />}>
          <Route element={<AuthLayout />}>
            <Route path={ROUTES.LOGIN} element={<LoginPage />} />
            <Route path={ROUTES.REGISTER} element={<RegisterPage />} />
            <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPasswordPage />} />
          </Route>
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>
            <Route path={ROUTES.HOME} element={<HomePage />} />
            <Route
              element={<PermissionRoute requiredPermissions={ROUTE_REQUIRED_PERMISSIONS.USERS} />}
            >
              <Route path={ROUTES.USERS} element={<UsersPage />} />
            </Route>
            <Route
              element={<PermissionRoute requiredPermissions={ROUTE_REQUIRED_PERMISSIONS.ROLES} />}
            >
              <Route path={ROUTES.ROLES} element={<RolesPage />} />
            </Route>
            <Route path={ROUTES.SETTINGS} element={<SettingsPage />} />
            <Route path={ROUTES.ACCOUNT} element={<AccountPage />} />
          </Route>
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  )
}

export default App
