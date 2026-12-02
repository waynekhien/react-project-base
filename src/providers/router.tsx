import { NuqsAdapter } from 'nuqs/adapters/react-router/v7'
import type { PropsWithChildren } from 'react'
import { BrowserRouter } from 'react-router-dom'

function RouterProvider({ children }: PropsWithChildren) {
  return (
    <BrowserRouter>
      <NuqsAdapter>{children}</NuqsAdapter>
    </BrowserRouter>
  )
}

export default RouterProvider
