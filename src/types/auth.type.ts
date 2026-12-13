export const UserGender = {
  MALE: 'male',
  FEMALE: 'female',
  OTHER: 'other',
} as const

export type UserGender = (typeof UserGender)[keyof typeof UserGender]

export const OAuthProvider = {
  GOOGLE: 'google',
  GITHUB: 'github',
} as const

export type OAuthProvider = (typeof OAuthProvider)[keyof typeof OAuthProvider]

export const OAuthIntent = {
  LOGIN: 'login',
  LINK: 'link',
} as const

export type OAuthIntent = (typeof OAuthIntent)[keyof typeof OAuthIntent]

export interface UserProfile {
  id: string
  email: string
  name: string
  description: string | null
  gender: UserGender | null
  phone: string | null
  dateOfBirth: string | null
  isActive: boolean
  hasPassword: boolean
  roles: string[]
  permissions: string[]
  createdAt: string
  updatedAt: string
}

export interface ConnectedOAuthAccount {
  provider: OAuthProvider
  email: string | null
  connectedAt: string
}

export interface OAuthProvidersResponseData {
  providers: OAuthProvider[]
}

export interface OAuthLinkInitResponseData {
  authorizationUrl: string
}

export interface ExchangeOAuthCodePayload {
  code: string
}

export interface SetPasswordPayload {
  newPassword: string
}

export interface AccessTokenResponseData {
  accessToken: string
}

export interface LoginResponseData extends AccessTokenResponseData {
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
  dateOfBirth?: string | null
}

export interface UpdateProfilePayload {
  name?: string
  description?: string | null
  gender?: UserGender | null
  phone?: string | null
  dateOfBirth?: string | null
}

export interface ChangePasswordPayload {
  currentPassword: string
  newPassword: string
}
