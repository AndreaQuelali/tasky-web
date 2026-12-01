export type User = {
  id: string
  fullName: string
  email: string
}

export type AuthResponse = {
  accessToken: string
  expiresInSeconds: number
  user: User
}

export type SessionStatus = 'loading' | 'authenticated' | 'anonymous'
