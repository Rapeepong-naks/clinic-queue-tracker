import { Navigate, Outlet } from 'react-router'
import { useRole, type UserRole } from '../../context/useRole'

type RequireRoleProps = {
  allowedRole: UserRole
}

export function RequireRole({ allowedRole }: RequireRoleProps) {
  const { role } = useRole()

  if (role !== allowedRole) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}