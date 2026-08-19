import InnerPageHeader from '../../shared/layout/InnerPageHeader'

export default function PaymentPageShell({ title, onBack, children }) {
  return (
    <div className="inner-page-shell">
      <InnerPageHeader brandLabel="Return to MuniMuni home" contentClassName="justify-between">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex min-h-9 cursor-pointer items-center rounded-lg border border-white/10 bg-white/[.07] px-3.5 py-2 font-body text-[13px] font-medium text-white/75 transition hover:bg-white/12 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan/80"
          >
            <span aria-hidden="true">←</span>&nbsp; Back to packages
          </button>
        ) : null}
      </InnerPageHeader>

      <main className="inner-page-container pt-28 pb-12 max-[860px]:pt-[104px] max-[560px]:pb-8">
        {title ? (
          <header className="mb-6">
            <p className="ui-eyebrow">Secure Checkout</p>
            <h1 className="mt-2 mb-0 font-display text-[clamp(34px,4vw,48px)] leading-tight text-ink">
              {title}
            </h1>
          </header>
        ) : null}
        {children}
      </main>
    </div>
  )
}
