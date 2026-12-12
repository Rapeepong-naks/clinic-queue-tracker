import { Navigate, Outlet } from 'react-router'
import { useRole } from '../../context/useRole'
import type { UserRole } from '../../reducers/roleReducer'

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