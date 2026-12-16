import { NavLink, Outlet } from 'react-router'
import { useRole } from '../../context/useRole'
import { RoleSwitcher } from './RoleSwitcher'

const linkClassName = ({ isActive }: { isActive: boolean }) =>
  `rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
    isActive ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
  }`

export function AppLayout() {
  const { role } = useRole()

  return (
    <div className="min-h-screen text-slate-900">
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 shadow-sm shadow-slate-200/30 backdrop-blur-xl">
        <nav
          aria-label="เมนูหลัก"
          className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-3 sm:px-6"
        >
          <NavLink className="mr-auto flex items-center gap-2.5 py-1 text-lg font-extrabold tracking-tight text-slate-900" to="/">
            <span className="grid size-10 place-items-center rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-lg shadow-blue-200">
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 fill-none stroke-current" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 4v16M4 12h16" />
              </svg>
            </span>
            <span>Med<span className="text-blue-700">Queue</span><span className="ml-2 hidden rounded-full bg-slate-100 px-2 py-0.5 align-middle text-[10px] font-bold uppercase tracking-wider text-slate-500 sm:inline">Clinic</span></span>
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

      <main className="mx-auto max-w-6xl px-4 py-7 sm:px-6 sm:py-10">
        <Outlet />
      </main>
      <footer className="mx-auto max-w-6xl px-4 pb-8 text-xs text-slate-400 sm:px-6">
        MedQueue · ระบบจำลองการจองและติดตามคิวคลินิก
      </footer>
    </div>
  )
}
