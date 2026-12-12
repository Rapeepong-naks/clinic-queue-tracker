import { createContext, useContext } from 'react'

export type UserRole = 'PATIENT' | 'STAFF'

export type RoleContextValue = {
  role: UserRole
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