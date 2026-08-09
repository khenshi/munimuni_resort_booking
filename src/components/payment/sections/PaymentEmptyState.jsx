export default function PaymentEmptyState({ title, message, actionLabel, onAction }) {
  return (
    <div className="mt-[1.15rem] rounded-[20px] border border-ink/10 bg-white/90 p-5 text-left shadow-[0_18px_44px_rgba(22,32,51,.08)] max-[560px]:rounded-2xl max-[560px]:p-4">
      <h1 className="mb-5 font-display text-[clamp(1.35rem,2.2vw,1.8rem)] text-ink">{title}</h1>
      <p className="mt-[.55rem] text-ink-soft">{message}</p>
      <button
        type="button"
        onClick={onAction}
        className="mt-4 cursor-pointer rounded-xl border border-transparent bg-[#11263d] px-[1.1rem] py-[.82rem] font-body font-bold text-white transition-all hover:-translate-y-px hover:shadow-[0_12px_24px_rgba(17,38,61,.3)]"
      >
        {actionLabel}
      </button>
    </div>
  )
}
