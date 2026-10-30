import { getRateNotice } from './rate-notice'

export default function SeasonalRateNotice({ pricing, regularPackage }) {
  const label = getRateNotice(pricing, regularPackage)
  if (!label) return null
  return (
    <p className="mt-2 mb-3 block w-fit max-w-full rounded-full bg-amber-50 px-2.5 py-1 text-left text-[11px] leading-5 font-medium text-amber-900">
      {label}
    </p>
  )
}
