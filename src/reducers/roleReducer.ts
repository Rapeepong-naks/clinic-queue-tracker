export type UserRole = 'PATIENT' | 'STAFF'

export type RoleAction =
  | { type: 'SET_ROLE'; payload: UserRole }
  | { type: 'TOGGLE_ROLE' }

export const INITIAL_ROLE: UserRole = 'PATIENT'

export function roleReducer(state: UserRole, action: RoleAction): UserRole {
  switch (action.type) {
    case 'SET_ROLE':
      return action.payload
    case 'TOGGLE_ROLE':
      return state === 'PATIENT' ? 'STAFF' : 'PATIENT'
    default:
      return state
  }
}