import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './app.tsx'
import AntdProvider from './providers/antd.tsx'
import AuthProvider from './providers/auth.tsx'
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
      <ReactQueryProvider>
        <RouterProvider>
          <AntdProvider>
            <AuthProvider>
              <App />
            </AuthProvider>
          </AntdProvider>
        </RouterProvider>
      </ReactQueryProvider>
    </ReduxProvider>
  </StrictMode>,
)
