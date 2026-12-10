import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'

export const AuthSessionStatus = {
  CHECKING: 'checking',
  AUTHENTICATED: 'authenticated',
  UNAUTHENTICATED: 'unauthenticated',
  ERROR: 'error',
} as const

export type AuthSessionStatus = (typeof AuthSessionStatus)[keyof typeof AuthSessionStatus]

export interface AuthBootstrapErrorPayload {
  message: string | null
  statusCode: number | null
}

export interface AuthState {
  status: AuthSessionStatus
  bootstrapErrorMessage: string | null
  bootstrapErrorStatusCode: number | null
}

const initialState: AuthState = {
  status: AuthSessionStatus.CHECKING,
  bootstrapErrorMessage: null,
  bootstrapErrorStatusCode: null,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    sessionCheckStarted: (state) => {
      state.status = AuthSessionStatus.CHECKING
      state.bootstrapErrorMessage = null
      state.bootstrapErrorStatusCode = null
    },
    sessionEstablished: (state) => {
      state.status = AuthSessionStatus.AUTHENTICATED
      state.bootstrapErrorMessage = null
      state.bootstrapErrorStatusCode = null
    },
    sessionCleared: (state) => {
      state.status = AuthSessionStatus.UNAUTHENTICATED
      state.bootstrapErrorMessage = null
      state.bootstrapErrorStatusCode = null
    },
    sessionBootstrapFailed: (state, action: PayloadAction<AuthBootstrapErrorPayload>) => {
      state.status = AuthSessionStatus.ERROR
      state.bootstrapErrorMessage = action.payload.message
      state.bootstrapErrorStatusCode = action.payload.statusCode
    },
  },
})

export const { sessionCheckStarted, sessionEstablished, sessionCleared, sessionBootstrapFailed } =
  authSlice.actions
export default authSlice.reducer
