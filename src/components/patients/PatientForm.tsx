import { useState } from 'react'
import { Form } from 'react-router'
import type { Patient } from '../../types/queue'
import type { PatientActionData } from '../../actions/patientActions'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { FormField } from '../ui/FormField'

type PatientFormProps = {
  patient?: Patient
  actionData?: PatientActionData
  isSubmitting: boolean
}

export function PatientForm({ patient, actionData, isSubmitting }: PatientFormProps) {
  const [patientName, setPatientName] = useState(patient?.patientName ?? '')
  const [phone, setPhone] = useState(patient?.phone ?? '')

  return (
    <Card className="max-w-xl">
      {actionData?.errorMessage && <p className="mb-4 text-sm text-red-700" role="alert">{actionData.errorMessage}</p>}
      <Form method="post" className="space-y-4">
        <FormField id="patientName" label="ชื่อผู้ป่วย" error={actionData?.errors?.patientName}>
          <input
            id="patientName"
            name="patientName"
            maxLength={100}
            value={patientName}
            onChange={(event) => setPatientName(event.target.value)}
            aria-invalid={Boolean(actionData?.errors?.patientName)}
            aria-describedby={actionData?.errors?.patientName ? 'patientName-error' : undefined}
            className="w-full rounded-md border border-slate-300 px-3 py-2"
          />
        </FormField>
        <FormField id="phone" label="เบอร์โทรศัพท์" error={actionData?.errors?.phone}>
          <input
            id="phone"
            name="phone"
            type="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            aria-invalid={Boolean(actionData?.errors?.phone)}
            aria-describedby={actionData?.errors?.phone ? 'phone-error' : undefined}
            className="w-full rounded-md border border-slate-300 px-3 py-2"
          />
        </FormField>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'กำลังบันทึก...' : patient ? 'บันทึกการแก้ไข' : 'เพิ่มผู้ป่วย'}
        </Button>
      </Form>
    </Card>
  )
}
