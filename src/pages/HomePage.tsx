import { Link } from 'react-router'
import { useRole } from '../context/useRole'

export function HomePage() {
  const { role } = useRole()

  return (
    <div className="space-y-7 sm:space-y-10">
      <section className="relative isolate overflow-hidden rounded-[2rem] bg-gradient-to-br from-blue-800 via-blue-700 to-cyan-600 px-6 py-9 text-white shadow-2xl shadow-blue-200/70 sm:px-10 sm:py-12 lg:px-14 lg:py-14">
        <div aria-hidden="true" className="absolute -right-20 -top-28 -z-10 size-80 rounded-full border-[36px] border-white/10" />
        <div aria-hidden="true" className="absolute -bottom-40 right-1/4 -z-10 size-80 rounded-full bg-cyan-300/10 blur-2xl" />
        <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_.9fr]">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-blue-50 backdrop-blur">
              <span className="size-2 rounded-full bg-emerald-300 shadow-[0_0_0_4px_rgba(110,231,183,.15)]" />
              บริการคิวคลินิกออนไลน์
            </div>
            <h1 className="mt-6 max-w-xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-[3.5rem]">
              ดูแลทุกคิวให้เป็นเรื่องง่าย
            </h1>
            <p className="mt-5 max-w-lg text-base leading-8 text-blue-100 sm:text-lg">
              จองเวลาที่สะดวก ติดตามสถานะได้ตลอด และช่วยให้ทีมคลินิกจัดการคิวได้ชัดเจนขึ้น
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              {role === 'PATIENT' ? (
                <Link to="/book" className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-blue-800 shadow-lg shadow-blue-950/15 transition hover:-translate-y-0.5 hover:bg-blue-50">
                  จองคิวออนไลน์ <span aria-hidden="true">→</span>
                </Link>
              ) : (
                <Link to="/clinic/board" className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-blue-800 shadow-lg shadow-blue-950/15 transition hover:-translate-y-0.5 hover:bg-blue-50">
                  เปิดกระดานคิว <span aria-hidden="true">→</span>
                </Link>
              )}
              <span className="inline-flex items-center rounded-xl border border-white/25 px-4 py-3 text-sm font-medium text-white/90">
                {role === 'PATIENT' ? 'ใช้เวลาเพียงไม่กี่ขั้นตอน' : 'จัดการสถานะคิวได้ในหน้าเดียว'}
              </span>
            </div>
          </div>

          <div className="mx-auto w-full max-w-md rounded-3xl border border-white/30 bg-white/95 p-5 text-slate-800 shadow-2xl shadow-blue-950/20 sm:p-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">MedQueue Guide</p>
                <h2 className="mt-1 text-lg font-bold">ขั้นตอนการรับบริการ</h2>
              </div>
              <span className="grid size-11 place-items-center rounded-2xl bg-blue-50 text-xl text-blue-700">✦</span>
            </div>
            <ol className="mt-5 space-y-4">
              {[
                ['01', 'เลือกวันและเวลา', 'จองช่วงเวลาที่สะดวก'],
                ['02', 'รับหมายเลขคิว', 'เก็บลิงก์ตั๋วไว้ติดตาม'],
                ['03', 'ติดตามสถานะ', 'ตรวจสอบความคืบหน้าได้ทุกเมื่อ'],
              ].map(([number, title, description], index) => (
                <li key={number} className="flex items-start gap-3">
                  <span className={`grid size-9 shrink-0 place-items-center rounded-xl text-xs font-extrabold ${index === 0 ? 'bg-blue-600 text-white' : 'bg-blue-50 text-blue-700'}`}>
                    {number}
                  </span>
                  <div className="pt-0.5">
                    <p className="text-sm font-bold">{title}</p>
                    <p className="mt-0.5 text-xs text-slate-500">{description}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-5 rounded-2xl bg-slate-50 px-4 py-3 text-xs leading-5 text-slate-500">
              ข้อมูลคิวจะถูกบันทึกไว้ เพื่อให้เจ้าหน้าที่อัปเดตสถานะและให้คุณกลับมาตรวจสอบได้
            </div>
          </div>
        </div>
      </section>

      <section aria-label="จุดเด่นของระบบ" className="grid gap-4 sm:grid-cols-3">
        {[
          { number: '01', title: 'จองได้สะดวก', description: 'เลือกวันและช่วงเวลาจากรายการที่ยังว่าง' },
          { number: '02', title: 'รู้สถานะชัดเจน', description: 'ดูความคืบหน้าของคิวจากตั๋วของคุณ' },
          { number: '03', title: 'จัดการเป็นลำดับ', description: 'เจ้าหน้าที่อัปเดตคิวตามขั้นตอนบริการ' },
        ].map((item) => (
          <article key={item.number} className="rounded-2xl border border-slate-200/80 bg-white/85 p-5 shadow-sm shadow-slate-200/40 transition hover:-translate-y-0.5 hover:shadow-md sm:p-6">
            <span className="text-xs font-extrabold tracking-widest text-blue-600">{item.number}</span>
            <h2 className="mt-3 font-bold text-slate-900">{item.title}</h2>
            <p className="mt-1.5 text-sm leading-6 text-slate-500">{item.description}</p>
          </article>
        ))}
      </section>
    </div>
  )
}
