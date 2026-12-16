import { useState } from 'react'
import { Form, useActionData, useLoaderData, useNavigation, useRevalidator } from 'react-router'
import type { BookingActionData } from '../actions/bookingAction'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { FormField } from '../components/ui/FormField'
import { CLINIC_DEPARTMENTS } from '../features/booking/slots'
import { getSlotOptions } from '../features/booking/slotAvailability'
import { getMaxBookingDateString, getTodayDateString } from '../features/booking/bookingForm'
import type { BookingLoaderResult } from '../loaders/bookingLoader'

const inputClassName = 'w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50'

export function BookingPage() {
  const { queues, errorMessage } = useLoaderData() as BookingLoaderResult
  const actionData = useActionData() as BookingActionData | undefined
  const navigation = useNavigation()
  const revalidator = useRevalidator()
  const department = CLINIC_DEPARTMENTS[0]
  const today = getTodayDateString()
  const lastBookableDate = getMaxBookingDateString()
  const [appointmentDate, setAppointmentDate] = useState(actionData?.values?.appointmentDate ?? today)
  const [selectedSlot, setSelectedSlot] = useState(actionData?.values?.timeSlot ?? '')
  const [patientName, setPatientName] = useState(actionData?.values?.patientName ?? '')
  const [phone, setPhone] = useState(actionData?.values?.phone ?? '')
  const isLoading = navigation.state === 'loading' || revalidator.state === 'loading'
  const isSubmitting = navigation.state === 'submitting'
  const slotOptions = getSlotOptions(queues, appointmentDate, department)
  const availableCount = slotOptions.filter((slot) => !slot.isBooked).length

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-700">นัดหมายออนไลน์</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">จองคิวคลินิก</h1>
          <p className="mt-2 text-sm leading-6 text-slate-500">เลือกวันและช่วงเวลาที่สะดวก แล้วกรอกข้อมูลสำหรับติดต่อ</p>
        </div>
        <div className="rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700">
          {isLoading ? 'กำลังอัปเดตเวลาว่าง…' : `วันที่เลือกมีเวลาให้จอง ${availableCount} ช่วง`}
        </div>
      </header>

      {actionData?.formError && (
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700" role="alert">
          {actionData.formError}
        </p>
      )}

      {errorMessage ? (
        <Card className="border-rose-200 bg-rose-50/70">
          <p className="font-semibold text-rose-800" role="alert">{errorMessage}</p>
          <Button className="mt-4" type="button" variant="secondary" onClick={() => revalidator.revalidate()}>
            ลองโหลดอีกครั้ง
          </Button>
        </Card>
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <Card className="p-5 sm:p-7">
            <Form method="post" className="space-y-6">
              <input type="hidden" name="department" value={department} />
              <input type="hidden" name="timeSlot" value={selectedSlot} />

              <div className="grid gap-5 sm:grid-cols-2">
                <FormField id="patientName" label="ชื่อ-นามสกุลผู้ป่วย" error={actionData?.fieldErrors?.patientName}>
                  <input
                    id="patientName"
                    name="patientName"
                    type="text"
                    maxLength={100}
                    autoComplete="name"
                    value={patientName}
                    onChange={(event) => setPatientName(event.target.value)}
                    placeholder="เช่น สมหญิง มีสุข"
                    aria-invalid={Boolean(actionData?.fieldErrors?.patientName)}
                    aria-describedby={actionData?.fieldErrors?.patientName ? 'patientName-error' : undefined}
                    className={inputClassName}
                  />
                </FormField>
                <FormField id="phone" label="เบอร์โทรศัพท์" error={actionData?.fieldErrors?.phone}>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    placeholder="0812345678"
                    aria-invalid={Boolean(actionData?.fieldErrors?.phone)}
                    aria-describedby={actionData?.fieldErrors?.phone ? 'phone-error' : undefined}
                    className={inputClassName}
                  />
                </FormField>
              </div>

              <FormField id="appointmentDate" label="วันที่ต้องการนัดหมาย" error={actionData?.fieldErrors?.appointmentDate}>
                <input
                  id="appointmentDate"
                  name="appointmentDate"
                  type="date"
                  min={today}
                  max={lastBookableDate}
                  value={appointmentDate}
                  onChange={(event) => {
                    setAppointmentDate(event.target.value)
                    setSelectedSlot('')
                  }}
                  aria-invalid={Boolean(actionData?.fieldErrors?.appointmentDate)}
                  className={`${inputClassName} sm:max-w-xs`}
                />
              </FormField>

              <div>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-bold text-slate-800">เลือกช่วงเวลา</h2>
                    <p className="mt-0.5 text-xs text-slate-500">เลือกหนึ่งช่วงสำหรับแผนก{department}</p>
                  </div>
                  <button type="button" onClick={() => revalidator.revalidate()} disabled={isLoading} className="text-xs font-semibold text-blue-700 hover:text-blue-900 disabled:opacity-50">
                    รีเฟรชเวลาว่าง
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {slotOptions.map((slot) => {
                    const isSelected = selectedSlot === slot.timeSlot
                    return (
                      <button
                        key={slot.timeSlot}
                        type="button"
                        aria-pressed={isSelected}
                        disabled={slot.isBooked || isSubmitting}
                        onClick={() => setSelectedSlot(slot.timeSlot)}
                        className={`rounded-xl border px-3 py-3 text-left transition ${slot.isBooked
                          ? 'cursor-not-allowed border-slate-100 bg-slate-50 text-slate-400'
                          : isSelected
                            ? 'border-blue-600 bg-blue-50 text-blue-800 shadow-sm ring-2 ring-blue-100'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50/50'
                        }`}
                      >
                        <span className="flex items-center justify-between gap-2">
                          <span className="font-bold">{slot.timeSlot}</span>
                          <span className={`size-2 rounded-full ${slot.isBooked ? 'bg-slate-300' : isSelected ? 'bg-blue-600' : 'bg-emerald-500'}`} />
                        </span>
                        <span className="mt-1 block text-[11px] font-medium">{slot.isBooked ? 'ถูกจองแล้ว' : isSelected ? 'เลือกแล้ว' : 'ว่าง'}</span>
                      </button>
                    )
                  })}
                </div>
                {actionData?.fieldErrors?.timeSlot && (
                  <p className="mt-2 text-sm font-medium text-rose-600" role="alert">{actionData.fieldErrors.timeSlot}</p>
                )}
                {availableCount === 0 && (
                  <p className="mt-3 rounded-xl bg-amber-50 px-3.5 py-3 text-sm text-amber-800">วันดังกล่าวเต็มแล้ว ลองเลือกวันอื่นได้เลย</p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                <p className="text-xs text-slate-500">ตรวจสอบข้อมูลให้ถูกต้องก่อนยืนยัน</p>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? 'กำลังบันทึก…' : 'ยืนยันการจอง'} <span aria-hidden="true">→</span>
                </Button>
              </div>
            </Form>
          </Card>

          <aside className="space-y-4 lg:sticky lg:top-24">
            <Card className="bg-gradient-to-br from-white to-blue-50/80">
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-2xl bg-blue-700 text-white shadow-lg shadow-blue-200" aria-hidden="true">✓</span>
                <div>
                  <p className="text-xs font-semibold text-slate-500">สรุปการนัดหมาย</p>
                  <h2 className="font-bold text-slate-900">{department}</h2>
                </div>
              </div>
              <dl className="mt-5 divide-y divide-blue-100/80 text-sm">
                <div className="flex justify-between gap-3 py-3">
                  <dt className="text-slate-500">วันที่</dt>
                  <dd className="font-semibold text-slate-800">{appointmentDate || 'ยังไม่เลือก'}</dd>
                </div>
                <div className="flex justify-between gap-3 py-3">
                  <dt className="text-slate-500">เวลา</dt>
                  <dd className="font-semibold text-slate-800">{selectedSlot || 'ยังไม่เลือก'}</dd>
                </div>
              </dl>
            </Card>
            <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-4 text-xs leading-5 text-blue-900/75">
              หลังจองสำเร็จ ระบบจะแสดงตั๋วคิวพร้อมลิงก์สำหรับติดตามสถานะ
            </div>
          </aside>
        </div>
      )}
    </section>
  )
}
