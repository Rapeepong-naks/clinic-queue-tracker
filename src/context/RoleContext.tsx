import { useReducer, type PropsWithChildren } from 'react'
import { RoleContext, type UserRole } from './useRole'

type RoleAction = { type: 'TOGGLE_ROLE' }

function roleReducer(state: UserRole, action: RoleAction): UserRole {
  if (action.type === 'TOGGLE_ROLE') {
    return state === 'PATIENT' ? 'STAFF' : 'PATIENT'
  }

  return state
}

export function RoleProvider({ children }: PropsWithChildren) {
  const [role, dispatch] = useReducer(roleReducer, 'PATIENT')

  function toggleRole() {
    dispatch({ type: 'TOGGLE_ROLE' })
  }

  return (
    <RoleContext.Provider value={{ role, toggleRole }}>
      {children}
    </RoleContext.Provider>
  )
}