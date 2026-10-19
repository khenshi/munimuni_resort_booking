import { Link } from 'react-router-dom'

export default function BookingStateNotice({ title, message, actionTo, actionLabel, actionState }) {
  return (
    <div
      className="grid gap-2.5 rounded-[20px] border border-ink/10 bg-white p-6 shadow-[0_4px_20px_rgba(22,32,51,.035)]"
      role="status"
      aria-live="polite"
    >
      <h2 className="m-0 font-body text-2xl text-ink">{title}</h2>
      <p className="text-sm leading-relaxed text-ink/65">{message}</p>
      <Link to={actionTo} state={actionState} className="ui-button ui-button-primary mt-2 w-fit">
        {actionLabel}
      </Link>
    </div>
  )
}
