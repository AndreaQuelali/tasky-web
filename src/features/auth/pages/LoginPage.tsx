import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useLocation, useNavigate } from 'react-router'
import { z } from 'zod'
import { Button } from '@/shared/ui/Button'
import { TextField } from '@/shared/ui/TextField'
import { AuthShell, FormError } from '../components/AuthShell'
import { useSession } from '../sessionContext'
import { apiMessage, emailSchema } from '../validation'

const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Ingresa tu contraseña'),
})

type LoginValues = z.infer<typeof loginSchema>

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useSession()
  const [formError, setFormError] = useState<string>()
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) })

  const onSubmit = handleSubmit(async ({ email, password }) => {
    setFormError(undefined)
    try {
      await login(email, password)
      const from = (location.state as { from?: string } | null)?.from
      await navigate(from ?? '/', { replace: true })
    } catch (error) {
      setFormError(apiMessage(error))
    }
  })

  return (
    <AuthShell>
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <h1 className="text-center text-[22px] font-semibold tracking-tight">Inicia sesión en TASKY</h1>
        <FormError message={formError} />
        <TextField
          label="Correo electrónico"
          type="email"
          autoComplete="email"
          placeholder="tu@correo.com"
          error={errors.email?.message}
          {...register('email')}
        />
        <div className="flex flex-col gap-1.5">
          <TextField
            label="Contraseña"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            error={errors.password?.message}
            {...register('password')}
          />
          <Link to="/forgot-password" className="self-end text-xs text-accent hover:underline">
            ¿Olvidaste tu contraseña?
          </Link>
        </div>
        <Button type="submit" disabled={isSubmitting}>
          Continuar
        </Button>
        <p className="text-center text-[13px] text-fg-muted">
          ¿No tienes cuenta?{' '}
          <Link to="/register" className="font-medium text-accent hover:underline">
            Crear cuenta
          </Link>
        </p>
      </form>
    </AuthShell>
  )
}
