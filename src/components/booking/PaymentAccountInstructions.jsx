import { useCallback, useEffect, useState } from 'react'
import { listActivePaymentAccounts } from '../../api/payment-accounts'
import { publicErrorMessage } from '../../api/client'

function methodLabel(method) {
  return method === 'BANK_TRANSFER' ? 'Bank transfer' : 'E-wallet'
}

function PaymentAccountDetails({ account }) {
  return (
    <>
      <dl className="mt-2 grid gap-3 text-[13px]">
        <div className="grid gap-0.5">
          <dt className="text-xs text-ink/55">Account name</dt>
          <dd className="m-0 font-medium">{account.accountName}</dd>
        </div>
        <div className="grid gap-0.5">
          <dt className="text-xs text-ink/55">Account number</dt>
          <dd className="m-0 font-medium break-all">{account.accountNumber}</dd>
        </div>
      </dl>
      {account.instructions ? (
        <p className="mt-3 text-xs leading-relaxed text-ink/65">{account.instructions}</p>
      ) : null}
      {account.qr?.url ? (
        <img
          className="mt-3 size-40 rounded-lg border border-ink/10 object-contain"
          src={account.qr.url}
          alt={`${account.institution} payment QR code`}
          width={account.qr.width}
          height={account.qr.height}
          loading="lazy"
        />
      ) : null}
    </>
  )
}

export default function PaymentAccountInstructions({ compact = false }) {
  const [accounts, setAccounts] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const loadAccounts = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setAccounts(await listActivePaymentAccounts())
    } catch (requestError) {
      setAccounts([])
      setError(publicErrorMessage(requestError, 'Payment instructions could not be loaded.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadAccounts()
  }, [loadAccounts])

  return (
    <section
      className={
        compact
          ? 'min-w-0 text-sm text-ink'
          : 'col-span-full border-y border-ink/10 py-5 text-sm text-ink'
      }
    >
      <h3 className={compact ? 'text-[15px] font-semibold' : 'font-semibold'}>
        {compact ? 'Send your payment' : 'Payment instructions'}
      </h3>
      <p className="mt-1 text-xs leading-relaxed text-ink/60">
        Use one of the resort accounts below. Confirm the recipient before sending.
      </p>
      {loading ? <p className="mt-3 text-ink/60">Loading payment accounts…</p> : null}
      {!loading && error ? (
        <div className="mt-3 grid gap-2">
          <p role="alert">{error}</p>
          <button
            className="ui-button ui-button-secondary w-fit"
            type="button"
            onClick={loadAccounts}
          >
            Retry payment instructions
          </button>
        </div>
      ) : null}
      {!loading && !error && !accounts.length ? (
        <p className="mt-3 text-ink/60">
          Payment instructions are temporarily unavailable. Contact the resort before sending money.
        </p>
      ) : null}
      {!loading && !error && accounts.length ? (
        <div className={`mt-3 grid items-start gap-3 ${compact ? 'min-[560px]:grid-cols-2' : ''}`}>
          {accounts.map((account) =>
            compact ? (
              <details
                open
                className="group/account min-w-0 rounded-[14px] border border-ink/10 px-4 py-2"
                key={account.id}
              >
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 text-[13px] focus-visible:rounded-lg focus-visible:outline-2 focus-visible:outline-cyan [&::-webkit-details-marker]:hidden">
                  <span className="min-w-0 font-medium">{account.institution}</span>
                  <span className="flex shrink-0 items-center gap-2 text-[11px] text-ink/55">
                    {methodLabel(account.method)}
                    <span className="group-open/account:rotate-180" aria-hidden="true">
                      ⌄
                    </span>
                  </span>
                </summary>
                <div className="border-t border-ink/10 pt-2 pb-3">
                  <PaymentAccountDetails account={account} />
                </div>
              </details>
            ) : (
              <article
                className="rounded-xl border border-ink/10 bg-sand-soft/40 p-4"
                key={account.id}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h4 className="font-semibold">{account.institution}</h4>
                  <span className="text-xs font-semibold text-ink/55">
                    {methodLabel(account.method)}
                  </span>
                </div>
                <PaymentAccountDetails account={account} />
              </article>
            ),
          )}
        </div>
      ) : null}
      {!compact ? (
        <p className="mt-3 leading-[1.6]">
          Keep your transaction reference and receipt for staff review.
        </p>
      ) : null}
    </section>
  )
}
