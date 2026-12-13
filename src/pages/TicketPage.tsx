import {
  Form,
  Link,
  useActionData,
  useLoaderData,
  useNavigation,
  useRevalidator,
} from "react-router";
import { getTicketStatusMeta } from "../features/ticket/ticketStatus";
import { canCancelTicket } from "../features/ticket/ticketCancellation";
import type { TicketLoaderResult } from "../loaders/ticketLoader";
import type { TicketCancelActionData } from "../actions/ticketCancelAction";
import { useState } from "react";

export function TicketPage() {
  const { ticket, notFound, errorMessage } =
    useLoaderData() as TicketLoaderResult;
  const actionData = useActionData() as TicketCancelActionData | undefined;
  const navigation = useNavigation();
  const revalidator = useRevalidator();

  const isLoading =
    navigation.state === "loading" || revalidator.state === "loading";
  const isCancelling = navigation.state === "submitting";
  const allowCancel = ticket ? canCancelTicket(ticket.status) : false;
  const [isConfirmingCancel, setIsConfirmingCancel] = useState(false);

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">รายละเอียดตั๋วคิว</h1>
          <p className="mt-1 text-sm text-slate-600">
            ตรวจสอบหมายเลขคิวและสถานะการเข้ารับบริการ
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={isLoading || isCancelling}
            onClick={() => revalidator.revalidate()}
            className="rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            {isLoading ? "กำลังอัปเดต..." : "รีเฟรชสถานะ"}
          </button>

          <Link
            to="/book"
            className="rounded-md bg-blue-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            จองคิวเพิ่ม
          </Link>
        </div>
      </div>

      {isLoading && (
        <p className="rounded-md bg-slate-100 px-4 py-2 text-sm text-slate-700">
          กำลังโหลดข้อมูลล่าสุด...
        </p>
      )}

      {actionData?.error && (
        <p className="rounded-md border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">
          {actionData.error}
        </p>
      )}

      {actionData?.ok && (
        <p className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-800">
          ยกเลิกการจองเรียบร้อยแล้ว ช่วงเวลานี้ถูกคืนสถานะว่างให้จองใหม่ได้
        </p>
      )}

      {errorMessage && (
        <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <p>{errorMessage}</p>
          <button
            type="button"
            onClick={() => revalidator.revalidate()}
            className="mt-2 rounded bg-red-700 px-3 py-1 text-white"
          >
            ลองใหม่อีกครั้ง
          </button>
        </div>
      )}

      {notFound && (
        <div className="rounded-md border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
          <p className="font-semibold">ไม่พบตั๋วคิวที่ต้องการ</p>
          <p className="mt-1 text-amber-800">
            รหัสตั๋วอาจไม่ถูกต้องหรือถูกลบออกจากระบบแล้ว
          </p>
          <div className="mt-4 flex gap-3">
            <Link
              to="/book"
              className="rounded-md bg-amber-800 px-4 py-2 text-white hover:bg-amber-900"
            >
              กลับไปหน้าจองคิว
            </Link>
            <Link
              to="/"
              className="rounded-md border border-amber-300 bg-white px-4 py-2 text-amber-900 hover:bg-amber-100"
            >
              กลับหน้าแรก
            </Link>
          </div>
        </div>
      )}

      {ticket && (
        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                หมายเลขคิว
              </p>
              <p className="mt-1 text-2xl font-bold text-slate-900">
                {ticket.ticketNumber}
              </p>
            </div>

            <span
              className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${
                getTicketStatusMeta(ticket.status).badgeClassName
              }`}
            >
              {getTicketStatusMeta(ticket.status).label}
            </span>
          </div>

          <dl className="mt-5 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-slate-500">ชื่อผู้ป่วย</dt>
              <dd className="mt-0.5 font-medium text-slate-900">
                {ticket.patientName}
              </dd>
            </div>

            <div>
              <dt className="text-slate-500">แผนก</dt>
              <dd className="mt-0.5 font-medium text-slate-900">
                {ticket.department}
              </dd>
            </div>

            <div>
              <dt className="text-slate-500">วันที่นัดหมาย</dt>
              <dd className="mt-0.5 font-medium text-slate-900">
                {ticket.appointmentDate}
              </dd>
            </div>

            <div>
              <dt className="text-slate-500">ช่วงเวลา</dt>
              <dd className="mt-0.5 font-medium text-slate-900">
                {ticket.timeSlot}
              </dd>
            </div>
          </dl>

          {allowCancel && (
            <div className="mt-6 border-t border-slate-100 pt-4">
              {!isConfirmingCancel ? (
                <button
                  type="button"
                  onClick={() => setIsConfirmingCancel(true)}
                  className="rounded-md border border-rose-300 bg-rose-50 px-4 py-2 text-sm font-medium text-rose-700 hover:bg-rose-100"
                >
                  ยกเลิกการจอง
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-3 rounded-md border border-rose-200 bg-rose-50 p-3">
                  <p className="text-sm font-medium text-rose-800">
                    ยืนยันการยกเลิกคิว {ticket.ticketNumber} ใช่หรือไม่?
                  </p>
                  <Form method="post" className="flex items-center gap-2">
                    <button
                      type="submit"
                      disabled={isCancelling}
                      className="rounded-md bg-rose-600 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isCancelling ? 'กำลังยกเลิก...' : 'ยืนยันยกเลิก'}
                    </button>
                    <button
                      type="button"
                      disabled={isCancelling}
                      onClick={() => setIsConfirmingCancel(false)}
                      className="rounded-md border border-slate-300 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                    >
                      ไม่ยกเลิก
                    </button>
                  </Form>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
