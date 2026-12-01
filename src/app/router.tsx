import { createBrowserRouter } from 'react-router'
import { PublicOnly, RequireAuth } from '@/features/auth/components/RouteGuards'
import { ForgotPasswordPage } from '@/features/auth/pages/ForgotPasswordPage'
import { LoginPage } from '@/features/auth/pages/LoginPage'
import { RegisterPage } from '@/features/auth/pages/RegisterPage'
import { ResetPasswordPage } from '@/features/auth/pages/ResetPasswordPage'
import { DashboardPage } from '@/features/dashboard/pages/DashboardPage'
import { BoardPage } from '@/features/kanban/pages/BoardPage'
import { TeamPage } from '@/features/organizations/pages/TeamPage'
import { ProjectsPage } from '@/features/projects/pages/ProjectsPage'
import { TaskPage } from '@/features/tasks/pages/TaskPage'
import { AppLayout } from './layout/AppLayout'

export const router = createBrowserRouter([
  {
    element: <PublicOnly />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
      { path: '/forgot-password', element: <ForgotPasswordPage /> },
    ],
  },
  // El enlace de recuperación debe abrirse aunque haya otra sesión iniciada.
  { path: '/reset-password', element: <ResetPasswordPage /> },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <DashboardPage /> },
          { path: 'projects', element: <ProjectsPage /> },
          { path: 'projects/:projectId', element: <BoardPage /> },
          { path: 'tasks/:taskId', element: <TaskPage /> },
          { path: 'team', element: <TeamPage /> },
        ],
      },
    ],
  },
])
