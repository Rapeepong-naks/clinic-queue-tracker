import type { PropsWithChildren } from 'react'

type FormFieldProps = PropsWithChildren<{
  id: string
  label: string
  error?: string
}>

export function FormField({ id, label, error, children }: FormFieldProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-slate-700">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm font-medium text-rose-600" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
