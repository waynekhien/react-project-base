import { App } from 'antd'
import { useEffect } from 'react'
import type { PropsWithChildren } from 'react'
import { handleBootstrapRefreshError } from '../lib/auth-bootstrap.ts'
import { AuthSyncEventType, subscribeAuthSync } from '../lib/auth-sync.ts'
import { clearAccessToken, setAccessToken } from '../lib/auth-token.ts'
import {
  bumpAuthSessionEpoch,
  getAuthSessionEpoch,
  refreshAccessTokenForBootstrap,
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
    let isActive = true

    registerAuthSessionExpiredListener((_reason, serverMessage) => {
      queryClient.clear()
      dispatch(sessionCleared())

      if (serverMessage !== null) {
        message.warning(serverMessage)
      }
    })

    const unsubscribeSync = subscribeAuthSync((event) => {
      if (event.type === AuthSyncEventType.SESSION_CLEARED) {
        bumpAuthSessionEpoch()
        clearAccessToken()
        queryClient.clear()
        dispatch(sessionCleared())
        return
      }

      if (event.type === AuthSyncEventType.TOKEN_REFRESHED) {
        setAccessToken(event.accessToken)
        dispatch(sessionEstablished())
        return
      }

      bumpAuthSessionEpoch()
      setAccessToken(event.accessToken)
      dispatch(sessionEstablished())
      void queryClient.invalidateQueries({ queryKey: authKeys.me() })
    })

    const bootstrapEpoch = getAuthSessionEpoch()

    void refreshAccessTokenForBootstrap().then(
      () => {
        if (!isActive || getAuthSessionEpoch() !== bootstrapEpoch) {
          return
        }

        dispatch(sessionEstablished())
      },
      (error: unknown) => {
        if (!isActive || getAuthSessionEpoch() !== bootstrapEpoch) {
          return
        }

        handleBootstrapRefreshError(error, dispatch, (warningMessage) => {
          message.warning(warningMessage)
        })
      },
    )

    return () => {
      isActive = false
      registerAuthSessionExpiredListener(null)
      unsubscribeSync()
    }
  }, [dispatch, message])

  return children
}

export default AuthProvider
