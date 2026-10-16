import { useCallback, useEffect, useState } from 'react'
import { listActivePaymentAccounts } from '../../api/payment-accounts'
import { publicErrorMessage } from '../../api/client'

function methodLabel(method) {
  return method === 'BANK_TRANSFER' ? 'Bank transfer' : 'E-wallet'
}

export default function PaymentAccountInstructions() {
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
    <section className="col-span-full rounded-[16px] border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
      <h3 className="font-semibold">Payment instructions</h3>
      <p className="mt-2 leading-[1.6]">
        Use only the resort’s official payment details below. Confirm the recipient and amount
        before sending money. Never send card numbers or passwords.
      </p>
      {loading ? <p className="mt-3 text-amber-950/70">Loading payment accounts…</p> : null}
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
        <p className="mt-3 text-amber-950/70">
          Payment instructions are temporarily unavailable. Contact the resort before sending money.
        </p>
      ) : null}
      {!loading && !error && accounts.length ? (
        <div className="mt-3 grid gap-3">
          {accounts.map((account) => (
            <article
              className="rounded-xl border border-amber-900/15 bg-white/60 p-3"
              key={account.id}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h4 className="font-semibold">{account.institution}</h4>
                <span className="text-xs font-semibold text-amber-950/65">
                  {methodLabel(account.method)}
                </span>
              </div>
              <dl className="mt-2 grid gap-1 text-sm">
                <div className="flex flex-wrap gap-x-2">
                  <dt className="font-semibold">Account name</dt>
                  <dd className="m-0">{account.accountName}</dd>
                </div>
                <div className="flex flex-wrap gap-x-2">
                  <dt className="font-semibold">Account number</dt>
                  <dd className="m-0 break-all">{account.accountNumber}</dd>
                </div>
              </dl>
              {account.instructions ? (
                <p className="mt-2 leading-[1.6]">{account.instructions}</p>
              ) : null}
              {account.qr?.url ? (
                <img
                  className="mt-3 size-40 rounded-lg border border-amber-900/15 object-contain"
                  src={account.qr.url}
                  alt={`${account.institution} payment QR code`}
                  width={account.qr.width}
                  height={account.qr.height}
                  loading="lazy"
                />
              ) : null}
            </article>
          ))}
        </div>
      ) : null}
      <p className="mt-3 leading-[1.6]">
        Keep your transaction reference and receipt. Staff will review the proof before this booking
        becomes confirmed.
      </p>
    </section>
  )
}
