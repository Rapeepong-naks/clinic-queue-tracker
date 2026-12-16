import { useState } from 'react'
import {
  Form,
  useActionData,
  useLoaderData,
  useNavigation,
  useRevalidator,
} from 'react-router'
import type { BookingLoaderResult } from '../loaders/bookingLoader'
import { CLINIC_DEPARTMENTS } from '../features/booking/slots'
import { getSlotOptions } from '../features/booking/slotAvailability'
import type { BookingActionData } from '../actions/bookingAction'
import { getTodayDateString } from '../features/booking/bookingForm'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'


export function BookingPage() {
  const { queues, errorMessage } = useLoaderData() as BookingLoaderResult
  const actionData = useActionData() as BookingActionData | undefined
  const navigation = useNavigation()
  const revalidator = useRevalidator()

  const department = CLINIC_DEPARTMENTS[0]
  const today = getTodayDateString()
  const [appointmentDate, setAppointmentDate] = useState(
    actionData?.values?.appointmentDate ?? today,
  )
  const [selectedSlot, setSelectedSlot] = useState(
    actionData?.values?.timeSlot ?? '',
  )
  const [patientName, setPatientName] = useState(actionData?.values?.patientName ?? '')
  const [phone, setPhone] = useState(actionData?.values?.phone ?? '')
  const isLoading =
    navigation.state === 'loading' || revalidator.state === 'loading'
  const isSubmitting = navigation.state === 'submitting'
  const slotOptions = getSlotOptions(queues, appointmentDate, department)
  const availableSlots = slotOptions.filter((slot) => !slot.isBooked)

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">จองคิว</h1>
        <p className="mt-1 text-sm text-slate-600">
          แผนก{department} — เลือกวันที่ ช่วงเวลา และกรอกชื่อผู้ป่วย
        </p>
      </div>

      {isLoading && (
        <p className="rounded-md bg-slate-100 px-4 py-2 text-sm text-slate-700">
          กำลังโหลดข้อมูลช่วงเวลา...
        </p>
      )}

      {actionData?.formError && (
        <p className="rounded-md border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">
          {actionData.formError}
        </p>
      )}

      {errorMessage ? (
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
      ) : (
      <Card>
      <Form method="post" className="space-y-6">
        <input type="hidden" name="department" value={department} />
        <input type="hidden" name="timeSlot" value={selectedSlot} />

        <div>
          <label
            htmlFor="patientName"
            className="block text-sm font-medium text-slate-700"
          >
            ชื่อ-นามสกุลผู้ป่วย
          </label>
          <input
            id="patientName"
            name="patientName"
            type="text"
            value={patientName}
            onChange={(event) => setPatientName(event.target.value)}
            placeholder="เช่น สมหญิง มีสุข"
            aria-invalid={Boolean(actionData?.fieldErrors?.patientName)}
            aria-describedby={
              actionData?.fieldErrors?.patientName ? 'patientName-error' : undefined
            }
            className="mt-1 block w-full max-w-md rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
          />
          {actionData?.fieldErrors?.patientName && (
            <p id="patientName-error" className="mt-1 text-sm text-red-600">
              {actionData.fieldErrors.patientName}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="phone" className="block text-sm font-medium text-slate-700">
            เบอร์โทรศัพท์
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            aria-invalid={Boolean(actionData?.fieldErrors?.phone)}
            aria-describedby={actionData?.fieldErrors?.phone ? 'phone-error' : undefined}
            className="mt-1 block w-full max-w-md rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
          />
          {actionData?.fieldErrors?.phone && (
            <p id="phone-error" className="mt-1 text-sm text-red-600">
              {actionData.fieldErrors.phone}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="appointmentDate"
            className="block text-sm font-medium text-slate-700"
          >
            วันที่นัดหมาย
          </label>
          <input
            id="appointmentDate"
            name="appointmentDate"
            type="date"
            value={appointmentDate}
            onChange={(e) => {
              setAppointmentDate(e.target.value)
              setSelectedSlot('')
            }}
            className="mt-1 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
          />
          {actionData?.fieldErrors?.appointmentDate && (
            <p className="mt-1 text-sm text-red-600">
              {actionData.fieldErrors.appointmentDate}
            </p>
          )}
        </div>

        <div>
          <p className="mb-2 text-sm font-medium text-slate-700">
            เลือกช่วงเวลาให้บริการ
          </p>

          {availableSlots.length === 0 ? (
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
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {slotOptions.map((slot) => {
                const isSelected = selectedSlot === slot.timeSlot

                return (
                  <button
                    key={slot.timeSlot}
                    type="button"
                    disabled={slot.isBooked || isSubmitting}
                    onClick={() => setSelectedSlot(slot.timeSlot)}
                    className={`rounded-md border px-4 py-3 text-left text-sm ${
                      slot.isBooked
                        ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400'
                        : isSelected
                          ? 'border-blue-600 bg-blue-50 font-semibold text-blue-700'
                          : 'border-slate-300 bg-white hover:border-blue-400'
                    }`}
                  >
                    <div>{slot.timeSlot}</div>
                    <div className="text-xs">
                      {slot.isBooked ? 'เต็มแล้ว' : 'ว่าง'}
                    </div>
                  </button>
                )
              })}
            </div>
          )}

          {actionData?.fieldErrors?.timeSlot && (
            <p className="mt-2 text-sm text-red-600">
              {actionData.fieldErrors.timeSlot}
            </p>
          )}
        </div>

        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'กำลังบันทึกการจอง...' : 'ยืนยันการจองคิว'}
        </Button>
      </Form>
      </Card>
      )}
    </section>
  )
}
