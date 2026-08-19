export default function PaymentEmptyState({ title, message, actionLabel, onAction }) {
  return (
    <div className="ui-surface max-w-[620px] p-6 text-left max-[560px]:p-4">
      <h2 className="font-display text-[28px] text-ink">{title}</h2>
      <p className="mt-2 leading-[1.65] text-ink/65">{message}</p>
      <button type="button" onClick={onAction} className="ui-button ui-button-primary mt-5">
        {actionLabel}
      </button>
    </div>
  )
}
