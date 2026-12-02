import type { PropsWithChildren } from 'react'
import { Provider } from 'react-redux'
import { store } from '../store/index.ts'

function ReduxProvider({ children }: PropsWithChildren) {
  return <Provider store={store}>{children}</Provider>
}

export default ReduxProvider
