import { useRole } from '../../context/useRole'

export function RoleSwitcher() {
  const { role, toggleRole } = useRole()

  const currentRole = role === 'PATIENT' ? 'ผู้ป่วย' : 'เจ้าหน้าที่'
  const nextRole = role === 'PATIENT' ? 'เจ้าหน้าที่' : 'ผู้ป่วย'

  return (
    <div>
      <span>โหมดสาธิต: {currentRole}</span>
      <button type="button" onClick={toggleRole}>
        สลับเป็น{nextRole}
      </button>
    </div>
  )
}