import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { z } from 'zod'
import { Button } from '@/shared/ui/Button'
import { TextField } from '@/shared/ui/TextField'
import { ApiError, authApi } from '../api'
import { AuthShell, FormError } from '../components/AuthShell'
import { apiMessage, passwordSchema } from '../validation'

const schema = z
  .object({ newPassword: passwordSchema, confirm: z.string() })
  .refine((v) => v.newPassword === v.confirm, { path: ['confirm'], message: 'Las contraseñas no coinciden' })

type Values = z.infer<typeof schema>

export function ResetPasswordPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const email = params.get('email')
  const token = params.get('token')
  const [formError, setFormError] = useState<string>()
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) })

  if (!email || !token) {
    return (
      <AuthShell>
        <div className="flex flex-col items-center gap-4 text-center">
          <h1 className="text-[22px] font-semibold tracking-tight">Enlace no válido</h1>
          <p className="text-[13px] text-fg-muted">El enlace está incompleto o expiró. Solicita uno nuevo.</p>
          <Link to="/forgot-password" className="text-sm font-medium text-accent hover:underline">
            Solicitar otro enlace
          </Link>
        </div>
      </AuthShell>
    )
  }

  const onSubmit = handleSubmit(async ({ newPassword }) => {
    setFormError(undefined)
    try {
      await authApi.resetPassword({ email, token, newPassword })
      await navigate('/login', { replace: true })
    } catch (error) {
      const passwordErrors = error instanceof ApiError ? error.fieldErrors.newPassword : undefined
      setFormError(passwordErrors?.[0] ?? apiMessage(error))
    }
  })

  return (
    <AuthShell>
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <h1 className="text-center text-[22px] font-semibold tracking-tight">Nueva contraseña</h1>
        <FormError message={formError} />
        <TextField
          label="Nueva contraseña"
          type="password"
          autoComplete="new-password"
          placeholder="Mínimo 8 caracteres"
          error={errors.newPassword?.message}
          {...register('newPassword')}
        />
        <TextField
          label="Confirmar contraseña"
          type="password"
          autoComplete="new-password"
          error={errors.confirm?.message}
          {...register('confirm')}
        />
        <Button type="submit" disabled={isSubmitting}>
          Restablecer contraseña
        </Button>
      </form>
    </AuthShell>
  )
}
