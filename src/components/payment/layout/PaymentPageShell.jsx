export default function PaymentPageShell({ title, onBack, children }) {
  return (
    <div className="min-h-screen bg-[#f6f7f3] px-4 pt-8 pb-12 max-[860px]:pt-[1.2rem] max-[560px]:px-[.7rem]">
      <div className="mx-auto max-w-[1020px]">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="cursor-pointer rounded-full border border-border-soft bg-white/85 px-4 py-[.55rem] font-body font-semibold text-ink transition-all hover:-translate-y-px hover:border-cyan/45 hover:shadow-[0_10px_20px_rgba(0,169,216,.16)]"
          >
            Back to Packages
          </button>
        )}
        {title ? (
          <h1 className="mt-4 mb-[1.4rem] font-display text-[clamp(2rem,4vw,2.8rem)] tracking-[.4px] text-[#13263e] max-[560px]:mb-4 max-[560px]:text-[1.85rem]">
            {title}
          </h1>
        ) : null}
        {children}
      </div>
    </div>
  )
}
