export const UserGender = {
  MALE: 'male',
  FEMALE: 'female',
  OTHER: 'other',
} as const

export type UserGender = (typeof UserGender)[keyof typeof UserGender]

export interface UserProfile {
  id: string
  email: string
  name: string
  description: string | null
  gender: UserGender | null
  phone: string | null
  isActive: boolean
  roles: string[]
  permissions: string[]
  createdAt: string
  updatedAt: string
}

export interface AuthTokenPair {
  accessToken: string
  refreshToken: string
}

export interface LoginResponseData extends AuthTokenPair {
  user: UserProfile
}

export interface LoginPayload {
  email: string
  password: string
}

export interface RegisterPayload {
  email: string
  name: string
  password: string
  description?: string | null
  gender?: UserGender | null
  phone?: string | null
}

export interface UpdateProfilePayload {
  name?: string
  description?: string | null
  gender?: UserGender | null
  phone?: string | null
}

export interface ChangePasswordPayload {
  currentPassword: string
  newPassword: string
}

export interface RefreshTokenPayload {
  refreshToken: string
}

export interface LogoutPayload {
  refreshToken: string
}
