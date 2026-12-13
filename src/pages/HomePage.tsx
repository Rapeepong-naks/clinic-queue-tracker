import { Link } from 'react-router'
import { useRole } from '../context/useRole'

export function HomePage() {
  const { role } = useRole()

  return (
    <section className="rounded-2xl bg-white p-8 shadow-sm ring-1 ring-slate-200 sm:p-12">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-600">
        MedQueue
      </p>
      <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
        ติดตามคิวคลินิก
      </h1>
      <p className="mt-4 max-w-xl text-lg leading-8 text-slate-600">
        จองคิวและติดตามสถานะการเข้ารับบริการของคุณ
      </p>

      <div className="mt-8 flex flex-wrap gap-3">
        {role === 'PATIENT' ? (
          <Link
            to="/book"
            className="rounded-md bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            จองคิวออนไลน์
          </Link>
        ) : (
          <Link
            to="/clinic/board"
            className="rounded-md bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            เปิดกระดานจัดการคิว
          </Link>
        )}
      </div>
    </section>
  )
}