import type { AuthResponse, User } from './types'

const API_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? 'http://localhost:5080'

/** Error de la API (ProblemDetails). `fieldErrors` viene de los errores de validación (400). */
export class ApiError extends Error {
  readonly status: number
  readonly fieldErrors: Record<string, string[]>

  constructor(status: number, message: string, fieldErrors: Record<string, string[]> = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

async function toApiError(response: Response): Promise<ApiError> {
  let title = 'Ocurrió un error inesperado. Inténtalo de nuevo.'
  let fieldErrors: Record<string, string[]> = {}
  try {
    const body = (await response.json()) as { title?: string; errors?: Record<string, string[]> }
    if (response.status !== 400 && body.title) title = body.title
    if (body.errors) fieldErrors = body.errors
    if (response.status === 400 && !body.errors && body.title) title = body.title
  } catch {
    // Respuesta sin cuerpo JSON: se usa el mensaje genérico.
  }
  if (response.status === 429) title = 'Demasiados intentos. Espera un minuto e inténtalo de nuevo.'
  return new ApiError(response.status, title, fieldErrors)
}

async function request<T>(path: string, init: { method?: string; body?: unknown; token?: string | null } = {}) {
  const headers: Record<string, string> = {}
  if (init.body !== undefined) headers['Content-Type'] = 'application/json'
  if (init.token) headers.Authorization = `Bearer ${init.token}`

  const response = await fetch(`${API_URL}${path}`, {
    method: init.method ?? 'GET',
    headers,
    // Necesario para enviar y recibir la cookie HttpOnly del refresh token.
    credentials: 'include',
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  })
  if (!response.ok) throw await toApiError(response)
  if (response.status === 204 || response.status === 202) return undefined as T
  return (await response.json()) as T
}

export const authApi = {
  register: (body: { fullName: string; email: string; password: string }) =>
    request<AuthResponse>('/api/auth/register', { method: 'POST', body }),
  login: (body: { email: string; password: string }) =>
    request<AuthResponse>('/api/auth/login', { method: 'POST', body }),
  refresh: () => request<AuthResponse>('/api/auth/refresh', { method: 'POST' }),
  logout: () => request<void>('/api/auth/logout', { method: 'POST' }),
  me: (token: string) => request<User>('/api/auth/me', { token }),
  forgotPassword: (email: string) => request<void>('/api/auth/forgot-password', { method: 'POST', body: { email } }),
  resetPassword: (body: { email: string; token: string; newPassword: string }) =>
    request<void>('/api/auth/reset-password', { method: 'POST', body }),
}
