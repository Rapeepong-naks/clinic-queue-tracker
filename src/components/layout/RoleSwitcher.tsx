import { useRole } from '../../context/useRole'

export function RoleSwitcher() {
  const { role, setRole } = useRole()

  return (
    <div
      role="group"
      aria-label="สลับบทบาท"
      className="inline-flex rounded-md border border-slate-300 bg-slate-100 p-0.5 text-xs font-medium"
    >
      <button
        type="button"
        aria-pressed={role === 'PATIENT'}
        onClick={() => setRole('PATIENT')}
        className={`rounded px-2.5 py-1 transition ${
          role === 'PATIENT'
            ? 'bg-white text-blue-700 shadow-sm'
            : 'text-slate-600 hover:text-slate-900'
        }`}
      >
        ผู้ป่วย
      </button>

      <button
        type="button"
        aria-pressed={role === 'STAFF'}
        onClick={() => setRole('STAFF')}
        className={`rounded px-2.5 py-1 transition ${
          role === 'STAFF'
            ? 'bg-white text-blue-700 shadow-sm'
            : 'text-slate-600 hover:text-slate-900'
        }`}
      >
        เจ้าหน้าที่
      </button>
    </div>
  )
}