import { Navigate, Outlet, useLocation } from 'react-router'
import { useSession } from '../sessionContext'

function Loading() {
  return (
    <div role="status" className="grid min-h-screen place-items-center bg-sidebar text-sm text-fg-muted">
      Cargando…
    </div>
  )
}

/** Protege las rutas privadas: sin sesión redirige a /login. */
export function RequireAuth() {
  const { status } = useSession()
  const location = useLocation()
  if (status === 'loading') return <Loading />
  if (status === 'anonymous') return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return <Outlet />
}

/** Las pantallas de acceso no se muestran a quien ya tiene sesión. */
export function PublicOnly() {
  const { status } = useSession()
  if (status === 'loading') return <Loading />
  if (status === 'authenticated') return <Navigate to="/" replace />
  return <Outlet />
}
