import { NavLink, Outlet } from 'react-router'
import { useRole } from '../../context/useRole'
import { RoleSwitcher } from './RoleSwitcher'

const linkClassName = ({ isActive }: { isActive: boolean }) =>
  `rounded-md px-3 py-2 text-sm font-medium ${
    isActive ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:text-slate-900'
  }`

export function AppLayout() {
  const { role } = useRole()

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <nav
          aria-label="เมนูหลัก"
          className="mx-auto flex max-w-5xl flex-wrap items-center gap-2 px-4 py-3 sm:px-6 sm:py-4"
        >
          <NavLink className="mr-auto text-lg font-bold text-blue-700" to="/">
            MedQueue
          </NavLink>

          {role === 'PATIENT' && (
            <NavLink className={linkClassName} to="/book">
              จองคิว
            </NavLink>
          )}

          {role === 'STAFF' && (
            <>
              <NavLink className={linkClassName} to="/clinic/board">
                กระดานคิว
              </NavLink>
              <NavLink className={linkClassName} to="/clinic/patients">
                ผู้ป่วย
              </NavLink>
            </>
          )}

          <RoleSwitcher />
        </nav>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-10">
        <Outlet />
      </main>
    </div>
  )
}
