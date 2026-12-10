import { Link } from 'react-router'

export function NotFoundPage() {
  return (
    <section className="py-16 text-center">
      <h1 className="text-3xl font-bold">ไม่พบหน้าที่ต้องการ</h1>
      <p className="mt-3 text-slate-600">ตรวจสอบ URL หรือลองกลับไปหน้าแรก</p>
      <Link className="mt-6 inline-block font-semibold text-blue-700" to="/">
        กลับหน้าแรก
      </Link>
    </section>
  )
}
