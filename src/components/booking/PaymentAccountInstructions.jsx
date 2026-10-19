import { useCallback, useEffect, useState } from 'react'
import { listActivePaymentAccounts } from '../../api/payment-accounts'
import { publicErrorMessage } from '../../api/client'

function methodLabel(method) {
  return method === 'BANK_TRANSFER' ? 'Bank transfer' : 'E-wallet'
}

function PaymentQr({ account }) {
  const [failed, setFailed] = useState(false)
  if (failed)
    return (
      <div className="text-xs leading-relaxed text-ink/60" role="status">
        <p>QR unavailable. Use the account details.</p>
        <button
          type="button"
          className="min-h-11 cursor-pointer font-medium text-ocean underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan"
          onClick={() => setFailed(false)}
        >
          Retry QR code
        </button>
      </div>
    )
  return (
    <img
      className="size-32 rounded-[10px] border border-ink/10 bg-white object-contain"
      src={account.qr.url}
      alt={`${account.institution} payment QR code`}
      width="128"
      height="128"
      loading="lazy"
      onError={() => setFailed(true)}
    />
  )
}

function PaymentAccountDetails({ account, compact = false }) {
  return (
    <div
      className={
        compact && account.qr?.url
          ? 'grid items-start gap-4 min-[480px]:grid-cols-[minmax(0,1fr)_128px]'
          : 'grid gap-3'
      }
    >
      <dl
        className={`grid content-start gap-3 text-[13px] ${compact && !account.qr?.url ? 'min-[480px]:grid-cols-2' : ''}`}
      >
        <div className="grid gap-0.5">
          <dt className="text-xs text-ink/55">Account name</dt>
          <dd className="m-0 font-medium">{account.accountName}</dd>
        </div>
        <div className="grid gap-0.5">
          <dt className="text-xs text-ink/55">Account number</dt>
          <dd className="m-0 font-medium break-all">{account.accountNumber}</dd>
        </div>
      </dl>
      {account.qr?.url ? <PaymentQr key={account.qr.url} account={account} /> : null}
      {account.instructions ? (
        <p className="col-span-full text-xs leading-relaxed text-ink/60">{account.instructions}</p>
      ) : null}
    </div>
  )
}

export default function PaymentAccountInstructions({ compact = false }) {
  const [accounts, setAccounts] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [selectedAccountId, setSelectedAccountId] = useState(null)
  const selectedAccount =
    accounts.find((account) => account.id === selectedAccountId) ?? accounts[0]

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
        {compact ? 'Pay to a resort account' : 'Payment instructions'}
      </h3>
      {!compact ? (
        <p className="mt-1 text-xs leading-relaxed text-ink/60">
          Use one of the resort accounts below. Confirm the recipient before sending.
        </p>
      ) : null}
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
      {!loading && !error && selectedAccount && compact ? (
        <div className="mt-3 overflow-hidden rounded-[14px] border border-ink/10">
          {accounts.length > 1 ? (
            <fieldset className="m-0 border-0 border-b border-solid border-ink/10 bg-sand-soft/30 p-2">
              <legend className="sr-only">Choose a payment account</legend>
              <div className="flex flex-wrap gap-2">
                {accounts.map((account) => (
                  <label key={account.id} className="relative min-w-0 flex-1 cursor-pointer">
                    <input
                      type="radio"
                      name="paymentDestination"
                      className="peer sr-only"
                      value={account.id}
                      checked={account.id === selectedAccount.id}
                      onChange={() => setSelectedAccountId(account.id)}
                    />
                    <span className="flex min-h-11 items-center justify-center rounded-[8px] border border-transparent px-3 py-2 text-center text-[13px] font-medium break-words text-ink/60 transition-colors duration-150 peer-checked:border-ink/15 peer-checked:bg-white peer-checked:text-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-cyan hover:text-ink">
                      {account.institution}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          ) : null}
          <div className="p-4" aria-live="polite">
            <p className="mb-3 text-xs text-ink/55">
              {methodLabel(selectedAccount.method)}
              {accounts.length === 1 ? ` · ${selectedAccount.institution}` : ''}
            </p>
            <PaymentAccountDetails key={selectedAccount.id} account={selectedAccount} compact />
          </div>
        </div>
      ) : !loading && !error && accounts.length ? (
        <div className="mt-3 grid items-start gap-3">
          {accounts.map((account) => (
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
              <div className="mt-3">
                <PaymentAccountDetails account={account} />
              </div>
            </article>
          ))}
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
