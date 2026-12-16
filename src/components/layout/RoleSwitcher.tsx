import { useRole } from '../../context/useRole'

export function RoleSwitcher() {
  const { role, setRole } = useRole()

  return (
    <div
      role="group"
      aria-label="สลับบทบาท"
      className="inline-flex rounded-full border border-slate-200 bg-slate-100/80 p-1 text-xs font-semibold"
    >
      <button
        type="button"
        aria-pressed={role === 'PATIENT'}
        onClick={() => setRole('PATIENT')}
        className={`rounded-full px-3 py-1.5 transition-colors ${
          role === 'PATIENT'
            ? 'bg-white text-blue-700 shadow-sm ring-1 ring-slate-200'
            : 'text-slate-600 hover:text-slate-900'
        }`}
      >
        ผู้ป่วย
      </button>

      <button
        type="button"
        aria-pressed={role === 'STAFF'}
        onClick={() => setRole('STAFF')}
        className={`rounded-full px-3 py-1.5 transition-colors ${
          role === 'STAFF'
            ? 'bg-white text-blue-700 shadow-sm ring-1 ring-slate-200'
            : 'text-slate-600 hover:text-slate-900'
        }`}
      >
        เจ้าหน้าที่
      </button>
    </div>
  )
}
