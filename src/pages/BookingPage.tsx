import { useState } from 'react'
import { useLoaderData, useNavigation, useRevalidator } from 'react-router'
import type { QueueTicket } from '../types/queue'
import { CLINIC_DEPARTMENTS } from '../features/booking/slots'
import { getSlotOptions } from '../features/booking/slotAvailability'

export function BookingPage() {
  const { queues } = useLoaderData() as { queues: QueueTicket[] }
  const navigation = useNavigation()
  const revalidator = useRevalidator()

  const department = CLINIC_DEPARTMENTS[0]
  const [appointmentDate, setAppointmentDate] = useState('2026-12-15')

  const isLoading =
    navigation.state === 'loading' || revalidator.state === 'loading'
  const slotOptions = getSlotOptions(queues, appointmentDate, department)
  const hasAvailableSlot = slotOptions.some((slot) => !slot.isBooked)

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">จองคิว</h1>
        <p className="mt-1 text-sm text-slate-600">
          แผนก{department} — เลือกวันที่เพื่อตรวจสอบช่วงเวลาที่ว่าง
        </p>
      </div>

      {isLoading && (
        <p className="rounded-md bg-slate-100 px-4 py-2 text-sm text-slate-700">
          กำลังโหลดข้อมูลช่วงเวลา...
        </p>
      )}

      <div>
        <label
          htmlFor="appointmentDate"
          className="block text-sm font-medium text-slate-700"
        >
          วันที่นัดหมาย
        </label>
        <input
          id="appointmentDate"
          type="date"
          value={appointmentDate}
          onChange={(e) => setAppointmentDate(e.target.value)}
          className="mt-1 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
        />
      </div>

      <div>
        <h2 className="mb-2 text-sm font-medium text-slate-700">
          ช่วงเวลาให้บริการ
        </h2>

        {!hasAvailableSlot ? (
          <div className="rounded-md border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            <p>ไม่มีช่วงเวลาว่างในวันที่เลือก</p>
            <button
              type="button"
              onClick={() => revalidator.revalidate()}
              className="mt-2 rounded bg-amber-700 px-3 py-1 text-white"
            >
              โหลดข้อมูลใหม่
            </button>
          </div>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {slotOptions.map((slot) => (
              <li
                key={slot.timeSlot}
                className={`rounded-md border px-4 py-3 text-sm ${
                  slot.isBooked
                    ? 'border-slate-200 bg-slate-100 text-slate-400'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-900'
                }`}
              >
                <div className="font-semibold">{slot.timeSlot}</div>
                <div className="text-xs">
                  {slot.isBooked ? 'ไม่ว่าง (ถูกจองแล้ว)' : 'ว่าง'}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}