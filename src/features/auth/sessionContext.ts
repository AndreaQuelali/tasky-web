import { createContext, useContext } from 'react'
import type { SessionStatus, User } from './types'

export type SessionValue = {
  status: SessionStatus
  user: User | null
  /** Access token en memoria (nunca en localStorage). */
  accessToken: string | null
  login: (email: string, password: string) => Promise<void>
  register: (fullName: string, email: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

export const SessionContext = createContext<SessionValue | null>(null)

export function useSession(): SessionValue {
  const value = useContext(SessionContext)
  if (!value) throw new Error('useSession debe usarse dentro de SessionProvider')
  return value
}
