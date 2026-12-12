import { useReducer, type PropsWithChildren } from 'react'
import {
  INITIAL_ROLE,
  roleReducer,
  type UserRole,
} from '../reducers/roleReducer'
import { RoleContext } from './useRole'

export function RoleProvider({ children }: PropsWithChildren) {
  const [role, dispatch] = useReducer(roleReducer, INITIAL_ROLE)

  function setRole(nextRole: UserRole) {
    dispatch({ type: 'SET_ROLE', payload: nextRole })
  }

  function toggleRole() {
    dispatch({ type: 'TOGGLE_ROLE' })
  }

  return (
    <RoleContext.Provider value={{ role, setRole, toggleRole }}>
      {children}
    </RoleContext.Provider>
  )
}