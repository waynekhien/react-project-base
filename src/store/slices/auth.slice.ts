import { createSlice } from '@reduxjs/toolkit'

export interface AuthState {
  isAuthenticated: boolean
}

const initialState: AuthState = {
  isAuthenticated: false,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    sessionEstablished: (state) => {
      state.isAuthenticated = true
    },
    sessionCleared: (state) => {
      state.isAuthenticated = false
    },
  },
})

export const { sessionEstablished, sessionCleared } = authSlice.actions
export default authSlice.reducer
