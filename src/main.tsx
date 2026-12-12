import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './app.tsx'
import AntdProvider from './providers/antd.tsx'
import AuthProvider from './providers/auth.tsx'
import I18nProvider from './providers/i18n.tsx'
import ReactQueryProvider from './providers/react-query.tsx'
import ReduxProvider from './providers/redux.tsx'
import RouterProvider from './providers/router.tsx'

const rootElement = document.getElementById('root')

if (!rootElement) {
  throw new Error('Root element #root not found')
}

createRoot(rootElement).render(
  <StrictMode>
    <ReduxProvider>
      <I18nProvider>
        <ReactQueryProvider>
          <RouterProvider>
            <AntdProvider>
              <AuthProvider>
                <App />
              </AuthProvider>
            </AntdProvider>
          </RouterProvider>
        </ReactQueryProvider>
      </I18nProvider>
    </ReduxProvider>
  </StrictMode>,
)
