import { statusTone } from './status-utils'

/**
 * @typedef {import('./status-utils').StatusTone} StatusTone
 */

/** @type {Record<StatusTone, string>} */
const toneClasses = {
  success: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  warning: 'border-amber-200 bg-amber-50 text-amber-800',
  expired: 'border-orange-200 bg-orange-50 text-orange-800',
  danger: 'border-rose-200 bg-rose-50 text-rose-800',
  info: 'border-sky-200 bg-sky-50 text-sky-800',
  neutral: 'border-slate-200 bg-slate-50 text-slate-700',
  cyan: 'border-cyan/30 bg-cyan/10 text-cyan',
}

/**
 * @param {{
 *   children: React.ReactNode,
 *   tone?: StatusTone | string,
 *   className?: string
 * }} props
 */
export function StatusBadge({ children, tone = 'neutral', className = '' }) {
  const resolvedTone = tone in toneClasses ? tone : statusTone(tone)
  const toneClass = toneClasses[/** @type {StatusTone} */ (resolvedTone)] || toneClasses.neutral

  return (
    <span
      className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold leading-none ${toneClass} ${className}`}
    >
      {children}
    </span>
  )
}
