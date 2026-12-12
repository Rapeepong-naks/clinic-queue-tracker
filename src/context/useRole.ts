import { createContext, useContext } from 'react'
import type { UserRole } from '../reducers/roleReducer'

export type RoleContextValue = {
  role: UserRole
  setRole: (role: UserRole) => void
  toggleRole: () => void
}

export const RoleContext = createContext<RoleContextValue | null>(null)

export function useRole() {
  const context = useContext(RoleContext)

  if (context === null) {
    throw new Error('useRole must be used inside RoleProvider')
  }

  return context
}