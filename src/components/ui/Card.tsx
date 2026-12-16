import type { PropsWithChildren } from 'react'

type CardProps = PropsWithChildren<{ className?: string }>

export function Card({ children, className = '' }: CardProps) {
  return (
    <div className={`rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-200/40 sm:p-6 ${className}`}>
      {children}
    </div>
  )
}
