import { z } from 'zod'
import { ApiError } from './api'

export const emailSchema = z.email('Ingresa un correo válido').max(254, 'Máximo 254 caracteres')

// Mismas reglas que la API: mínimo 8 caracteres, al menos una letra y un número.
export const passwordSchema = z
  .string()
  .min(8, 'Mínimo 8 caracteres')
  .max(128, 'Máximo 128 caracteres')
  .regex(/\p{L}/u, 'Incluye al menos una letra')
  .regex(/\d/, 'Incluye al menos un número')

/** Mensaje general de un error de la API, o `undefined` si ya se mostró por campo. */
export function apiMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : 'No se pudo conectar con el servidor. Inténtalo de nuevo.'
}
