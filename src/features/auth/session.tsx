import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { authApi } from './api'
import { SessionContext, type SessionValue } from './sessionContext'
import type { AuthResponse, SessionStatus, User } from './types'

// El refresh rota el token: dos llamadas simultáneas (por ejemplo StrictMode en desarrollo)
// harían que la segunda reutilice un token revocado y cierre todas las sesiones. Se comparte una sola.
let inFlightRefresh: Promise<AuthResponse | null> | null = null

function refreshOnce(): Promise<AuthResponse | null> {
  inFlightRefresh ??= authApi
    .refresh()
    .catch(() => null)
    .finally(() => {
      inFlightRefresh = null
    })
  return inFlightRefresh
}

type State = { status: SessionStatus; user: User | null; accessToken: string | null }

export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>({ status: 'loading', user: null, accessToken: null })

  const apply = useCallback((auth: AuthResponse | null) => {
    setState(
      auth
        ? { status: 'authenticated', user: auth.user, accessToken: auth.accessToken }
        : { status: 'anonymous', user: null, accessToken: null },
    )
  }, [])

  // Al cargar la app se recupera la sesión con la cookie del refresh token.
  useEffect(() => {
    let active = true
    void refreshOnce().then((auth) => {
      if (active) apply(auth)
    })
    return () => {
      active = false
    }
  }, [apply])

  // Renueva el access token poco antes de que expire (15 min en la API).
  const accessToken = state.accessToken
  useEffect(() => {
    if (!accessToken) return
    const id = window.setTimeout(() => void refreshOnce().then(apply), 13 * 60 * 1000)
    return () => window.clearTimeout(id)
  }, [accessToken, apply])

  const value = useMemo<SessionValue>(
    () => ({
      ...state,
      login: async (email, password) => apply(await authApi.login({ email, password })),
      register: async (fullName, email, password) => apply(await authApi.register({ fullName, email, password })),
      logout: async () => {
        try {
          await authApi.logout()
        } finally {
          apply(null)
        }
      },
    }),
    [state, apply],
  )

  return <SessionContext value={value}>{children}</SessionContext>
}
