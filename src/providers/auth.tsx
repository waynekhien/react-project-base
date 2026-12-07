import { App } from 'antd'
import { useEffect } from 'react'
import type { PropsWithChildren } from 'react'
import { hasStoredTokens, subscribeAuthTokenStorageChanges } from '../lib/auth-token.ts'
import {
  bumpAuthSessionEpoch,
  registerAuthSessionExpiredListener,
} from '../lib/http-client.ts'
import { queryClient } from '../lib/query-client.ts'
import { authKeys } from '../services/auth/auth.keys.ts'
import { useAppDispatch } from '../store/hooks.ts'
import { sessionCleared, sessionEstablished } from '../store/slices/auth.slice.ts'

function AuthProvider({ children }: PropsWithChildren) {
  const { message } = App.useApp()
  const dispatch = useAppDispatch()

  useEffect(() => {
    registerAuthSessionExpiredListener((_reason, serverMessage) => {
      queryClient.clear()
      dispatch(sessionCleared())

      if (serverMessage !== null) {
        message.warning(serverMessage)
      }
    })

    const unsubscribeStorage = subscribeAuthTokenStorageChanges(() => {
      bumpAuthSessionEpoch()

      if (!hasStoredTokens()) {
        queryClient.clear()
        dispatch(sessionCleared())
        return
      }

      dispatch(sessionEstablished())
      void queryClient.invalidateQueries({ queryKey: authKeys.me() })
    })

    return () => {
      registerAuthSessionExpiredListener(null)
      unsubscribeStorage()
    }
  }, [dispatch, message])

  return children
}

export default AuthProvider
