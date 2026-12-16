import { isRouteErrorResponse, Link, useRouteError } from 'react-router'
import { Card } from '../components/ui/Card'

export function RouteErrorPage() {
  const error = useRouteError()
  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : 'เกิดข้อผิดพลาดที่ไม่ทราบสาเหตุ'

  return (
    <Card className="mx-auto max-w-xl text-center">
      <h1 className="text-2xl font-bold">เปิดหน้านี้ไม่สำเร็จ</h1>
      <p className="mt-2 text-sm text-slate-600">{message}</p>
      <Link className="mt-4 inline-block text-sm font-semibold text-blue-700" to="/">
        กลับหน้าแรก
      </Link>
    </Card>
  )
}
