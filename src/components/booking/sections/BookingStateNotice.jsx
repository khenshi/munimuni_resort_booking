import { Link } from 'react-router-dom'

export default function BookingStateNotice({ title, message, actionTo, actionLabel, actionState }) {
  return (
    <div
      className="grid gap-2.5 rounded-[18px] border border-ink/10 bg-white p-4 shadow-[0_16px_40px_rgba(0,0,0,.08)]"
      role="status"
      aria-live="polite"
    >
      <h2 className="m-0 text-ink">{title}</h2>
      <p className="text-ink/75">{message}</p>
      <Link
        to={actionTo}
        state={actionState}
        className="inline-flex min-h-[38px] w-fit cursor-pointer items-center justify-center rounded-[10px] border border-transparent bg-cyan px-3.5 py-2 text-white no-underline"
      >
        {actionLabel}
      </Link>
    </div>
  )
}
