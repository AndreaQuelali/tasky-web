import { zodResolver } from '@hookform/resolvers/zod'
import { Mail } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router'
import { z } from 'zod'
import { Button } from '@/shared/ui/Button'
import { TextField } from '@/shared/ui/TextField'
import { authApi } from '../api'
import { AuthShell, FormError } from '../components/AuthShell'
import { apiMessage, emailSchema } from '../validation'

const schema = z.object({ email: emailSchema })
type Values = z.infer<typeof schema>

export function ForgotPasswordPage() {
  const [sent, setSent] = useState(false)
  const [formError, setFormError] = useState<string>()
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) })

  const onSubmit = handleSubmit(async ({ email }) => {
    setFormError(undefined)
    try {
      await authApi.forgotPassword(email)
      setSent(true)
    } catch (error) {
      setFormError(apiMessage(error))
    }
  })

  if (sent) {
    return (
      <AuthShell>
        <div className="flex flex-col items-center gap-4 text-center">
          <span className="grid size-11 place-items-center rounded-xl bg-accent/15">
            <Mail className="size-5 text-accent" aria-hidden />
          </span>
          <h1 className="text-[22px] font-semibold tracking-tight">Revisa tu correo</h1>
          <p className="text-[13px] leading-relaxed text-fg-muted">
            Si el correo está registrado, recibirás un enlace para restablecer tu contraseña.
          </p>
          <Link to="/login" className="text-sm font-medium text-accent hover:underline">
            Volver a iniciar sesión
          </Link>
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell>
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5 text-center">
          <h1 className="text-[22px] font-semibold tracking-tight">Recupera tu contraseña</h1>
          <p className="text-[13px] text-fg-muted">Te enviaremos un enlace para crear una nueva.</p>
        </div>
        <FormError message={formError} />
        <TextField
          label="Correo electrónico"
          type="email"
          autoComplete="email"
          placeholder="tu@correo.com"
          error={errors.email?.message}
          {...register('email')}
        />
        <Button type="submit" disabled={isSubmitting}>
          Enviar enlace
        </Button>
        <Link to="/login" className="text-center text-[13px] font-medium text-accent hover:underline">
          Volver a iniciar sesión
        </Link>
      </form>
    </AuthShell>
  )
}
