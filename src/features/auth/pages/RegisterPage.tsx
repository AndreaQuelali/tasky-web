import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router'
import { z } from 'zod'
import { Button } from '@/shared/ui/Button'
import { TextField } from '@/shared/ui/TextField'
import { ApiError } from '../api'
import { AuthShell, FormError } from '../components/AuthShell'
import { useSession } from '../sessionContext'
import { apiMessage, emailSchema, passwordSchema } from '../validation'

const registerSchema = z.object({
  fullName: z.string().trim().min(1, 'Ingresa tu nombre').max(100, 'Máximo 100 caracteres'),
  email: emailSchema,
  password: passwordSchema,
})

type RegisterValues = z.infer<typeof registerSchema>

export function RegisterPage() {
  const navigate = useNavigate()
  const { register: signUp } = useSession()
  const [formError, setFormError] = useState<string>()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({ resolver: zodResolver(registerSchema) })

  const onSubmit = handleSubmit(async ({ fullName, email, password }) => {
    setFormError(undefined)
    try {
      await signUp(fullName, email, password)
      await navigate('/', { replace: true })
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        setError('email', { message: 'Este correo ya está registrado' })
      } else if (error instanceof ApiError && Object.keys(error.fieldErrors).length > 0) {
        for (const [field, messages] of Object.entries(error.fieldErrors)) {
          if (field === 'fullName' || field === 'email' || field === 'password') {
            setError(field, { message: messages[0] })
          }
        }
      } else {
        setFormError(apiMessage(error))
      }
    }
  })

  return (
    <AuthShell>
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <h1 className="text-center text-[22px] font-semibold tracking-tight">Crea tu cuenta</h1>
        <FormError message={formError} />
        <TextField
          label="Nombre completo"
          autoComplete="name"
          placeholder="Tu nombre"
          error={errors.fullName?.message}
          {...register('fullName')}
        />
        <TextField
          label="Correo electrónico"
          type="email"
          autoComplete="email"
          placeholder="tu@correo.com"
          error={errors.email?.message}
          {...register('email')}
        />
        <TextField
          label="Contraseña"
          type="password"
          autoComplete="new-password"
          placeholder="Mínimo 8 caracteres"
          error={errors.password?.message}
          {...register('password')}
        />
        <Button type="submit" disabled={isSubmitting}>
          Crear cuenta
        </Button>
        <p className="text-center text-[13px] text-fg-muted">
          ¿Ya tienes cuenta?{' '}
          <Link to="/login" className="font-medium text-accent hover:underline">
            Inicia sesión
          </Link>
        </p>
      </form>
    </AuthShell>
  )
}
