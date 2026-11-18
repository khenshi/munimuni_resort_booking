import { useEffect, useRef, useState } from 'react'
import { listBookingChanges, withdrawBookingChange } from '../../api/booking-management'
import { formatMoney } from '../offers/utils/public-package'
import { formatManilaDateTime } from './format'
import BookingChangePaymentPanel from './BookingChangePaymentPanel'
import {
  canWithdrawRequest,
  requestKinds,
  requestStatuses,
  settlementAmounts,
} from './booking-changes'

export default function BookingRequestHistory({
  session,
  reservation,
  submissions,
  revision,
  refresh,
  onUnauthorized,
  onRecords,
  uncertainKind,
  onUncertainChange,
}) {
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [reload, setReload] = useState(0)
  const [page, setPage] = useState(1)
  const [confirmId, setConfirmId] = useState(null)
  const [busyId, setBusyId] = useState(null)
  const [notice, setNotice] = useState('')
  const [submittedProof, setSubmittedProof] = useState(null)
  const [bookingError, setBookingError] = useState('')
  const [refreshing, setRefreshing] = useState(false)
  const generation = useRef(0)
  const working = useRef(false)
  const token = session?.managementToken
  const canAct = reservation.status === 'CONFIRMED'
  const eligible = canAct || reservation.status === 'CANCELLED'
  const currentResult =
    result && result.token === token && result.revision === revision && result.reload === reload
      ? result
      : null

  useEffect(() => {
    const owner = ++generation.current
    if (!token || !eligible) return
    const load = async () => {
      try {
        const records = []
        let nextPage = 1
        let total = 0
        do {
          const response = await listBookingChanges(token, nextPage)
          if (owner !== generation.current) return
          if (
            response.page !== nextPage ||
            (!response.data.length && records.length < response.total)
          )
            throw new Error('Incomplete request history')
          records.push(...response.data)
          total = response.total
          nextPage += 1
        } while (records.length < total)
        if (owner !== generation.current) return
        const unique = [...new Map(records.map((item) => [item.id, item])).values()]
        if (unique.length !== total)
          throw new Error('Request history changed. Refresh to try again.')
        setResult({ token, revision, reload, records: unique })
        setPage(1)
        setError('')
        onRecords({ token, revision, records: unique })
      } catch (failure) {
        if (owner !== generation.current) return
        setResult(null)
        onRecords(null)
        setError(
          'Request history could not be loaded. Refresh to try again. Refund agreement details are unavailable until this succeeds.',
        )
        if (failure?.status === 401) onUnauthorized()
      }
    }
    void load()
    return () => {
      generation.current += 1
    }
  }, [token, eligible, revision, reload, onRecords, onUnauthorized])

  const withdraw = async (request) => {
    if (working.current || !token || !canWithdrawRequest(request)) return
    if (Date.parse(session.expiresAt) <= Date.now()) {
      onUnauthorized()
      return
    }
    working.current = true
    const owner = generation.current
    setBusyId(request.id)
    setError('')
    setNotice('')
    try {
      const response = await withdrawBookingChange(token, request.id)
      if (owner !== generation.current) return
      if (response.id !== request.id || response.status !== 'WITHDRAWN')
        throw new Error('Withdrawal not confirmed')
      setConfirmId(null)
      setNotice('Request withdrawn. Your booking has not been cancelled or changed.')
      onRecords(null)
      setReload((value) => value + 1)
      try {
        await refresh()
      } catch {
        setBookingError(
          'The request was withdrawn, but the latest booking could not be loaded. Refresh the booking before making another request.',
        )
      }
    } catch (failure) {
      if (owner !== generation.current) return
      onRecords(null)
      if (failure?.status === 401) onUnauthorized()
      else {
        setError(
          failure?.status === 409
            ? 'The request has changed. Refresh history to see its latest status.'
            : 'Withdrawal could not be confirmed. Refresh history before trying again.',
        )
        setResult(null)
      }
    } finally {
      working.current = false
      setBusyId(null)
    }
  }

  const refreshAll = async () => {
    if (working.current || refreshing) return
    onRecords(null)
    setResult(null)
    setError('')
    setBookingError('')
    setRefreshing(true)
    try {
      await refresh()
    } catch {
      setBookingError(
        'The latest booking could not be loaded. Refresh again before making another request.',
      )
    } finally {
      setReload((value) => value + 1)
      setRefreshing(false)
    }
  }

  const refreshAfterMutation = async () => {
    if (working.current || refreshing) return
    onRecords(null)
    setError('')
    setBookingError('')
    setRefreshing(true)
    try {
      await refresh()
    } catch {
      setBookingError(
        'The latest booking could not be loaded. Refresh again before making another request.',
      )
    } finally {
      setReload((value) => value + 1)
      setRefreshing(false)
    }
  }

  return (
    <section
      className="min-w-0 rounded-[20px] border border-ink/10 bg-white p-5 sm:p-6"
      aria-labelledby="request-history-heading"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="request-history-heading" className="m-0 font-body text-xl font-medium text-ink">
          Requests &amp; refunds
        </h2>
        {token && eligible ? (
          <button
            type="button"
            className="ui-button ui-button-secondary"
            disabled={Boolean(busyId) || refreshing}
            onClick={() => void refreshAll()}
          >
            {refreshing ? 'Refreshing…' : 'Refresh history'}
          </button>
        ) : null}
      </div>
      {!eligible ? (
        <p className="mt-3 text-sm text-ink/65">
          Online request and refund history is unavailable after this booking is closed. Contact the
          resort for agreed refunds, retained fees and any refund still owed.
        </p>
      ) : !token ? (
        <p className="mt-3 text-sm text-ink/65">
          Verify your email in the booking management panel to view requests and refund agreements.
        </p>
      ) : currentResult ? (
        <>
          {!currentResult.records.length ? (
            <p className="mt-4 text-sm text-ink/65">
              No booking requests or refund agreements recorded.
            </p>
          ) : (
            <div className="mt-5 grid gap-4">
              {currentResult.records.slice((page - 1) * 10, page * 10).map((request) => (
                <article
                  key={request.id}
                  className="min-w-0 rounded-xl border border-ink/10 p-4 sm:p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-body text-base font-semibold">
                        {requestKinds[request.kind]}
                      </h3>
                      <p className="mt-1 text-xs text-ink/55">
                        {formatManilaDateTime(request.createdAt)} · Booking version{' '}
                        {request.bookingVersion}
                        {request.source === 'STAFF' ? ' · From the resort' : ''}
                      </p>
                    </div>
                    <span className="rounded-full bg-ink/5 px-3 py-1.5 text-xs font-medium">
                      {requestStatuses[request.status]}
                    </span>
                  </div>
                  {request.status === 'PENDING' ? (
                    <p className="mt-3 text-sm text-ink/65">
                      Staff will review your request. Your current booking stays in effect.
                    </p>
                  ) : null}
                  {request.decidedAt ? (
                    <p className="mt-3 text-xs text-ink/65">
                      Decision recorded {formatManilaDateTime(request.decidedAt)}
                    </p>
                  ) : null}
                  {request.guestReason ? (
                    <p className="mt-3 whitespace-pre-wrap break-words text-sm text-ink/70">
                      Reason: {request.guestReason}
                    </p>
                  ) : null}
                  {request.guestMessage ? (
                    <p className="mt-3 whitespace-pre-wrap break-words text-sm">
                      {request.guestMessage}
                    </p>
                  ) : null}
                  {request.settlement ? (
                    <dl className="mt-4 grid grid-cols-2 gap-4 rounded-lg bg-ink/3 p-4 sm:grid-cols-4">
                      {settlementAmounts(request.settlement).map(([label, amount]) => (
                        <div key={label}>
                          <dt className="text-xs text-ink/60">{label}</dt>
                          <dd className="mt-1 text-base font-semibold">{formatMoney(amount)}</dd>
                        </div>
                      ))}
                    </dl>
                  ) : request.feeQuote &&
                    ['PENDING', 'AWAITING_CONTACT'].includes(request.status) ? (
                    <p className="mt-4 text-sm text-ink/65">
                      Requested fee: {formatMoney(request.feeQuote.appliedFee)} · Estimated refund:{' '}
                      {formatMoney(request.feeQuote.netRefund)}. Subject to staff approval; no
                      refund paid by submitting.
                    </p>
                  ) : request.status === 'APPROVED' ? (
                    <p className="mt-3 text-sm text-ink/65">
                      No refund agreement recorded for this request.
                    </p>
                  ) : null}
                  {canAct && request.status === 'AWAITING_PAYMENT' ? (
                    <BookingChangePaymentPanel
                      session={session}
                      request={request}
                      proofStatus={
                        submittedProof?.bookingChangeId === request.id &&
                        !submissions.some((proof) => proof.id === submittedProof.id)
                          ? submittedProof.status
                          : submissions.find((proof) => proof.bookingChangeId === request.id)
                              ?.status
                      }
                      onUnauthorized={onUnauthorized}
                      onRefresh={async (proof) => {
                        setSubmittedProof(proof)
                        await refreshAfterMutation()
                      }}
                      uncertainKind={uncertainKind}
                      onUncertainChange={onUncertainChange}
                    />
                  ) : null}
                  {canAct && canWithdrawRequest(request) ? (
                    <div className="mt-4">
                      {confirmId === request.id ? (
                        <div className="flex flex-wrap items-center gap-3">
                          <p className="w-full text-sm">
                            Withdraw this request? Your current booking will stay in place.
                          </p>
                          <button
                            type="button"
                            className="ui-button ui-button-secondary"
                            disabled={Boolean(busyId) || Boolean(uncertainKind)}
                            onClick={() => void withdraw(request)}
                          >
                            {busyId === request.id ? 'Withdrawing…' : 'Confirm withdrawal'}
                          </button>
                          <button
                            type="button"
                            className="ui-button ui-button-secondary"
                            disabled={Boolean(busyId)}
                            onClick={() => setConfirmId(null)}
                          >
                            Keep request
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="ui-button ui-button-secondary"
                          disabled={Boolean(busyId) || Boolean(uncertainKind)}
                          onClick={() => setConfirmId(request.id)}
                        >
                          Withdraw request
                        </button>
                      )}
                    </div>
                  ) : null}
                </article>
              ))}
            </div>
          )}
          {currentResult.records.length > 10 ? (
            <nav
              className="mt-4 flex flex-wrap items-center gap-3"
              aria-label="Request history pages"
            >
              <button
                type="button"
                className="ui-button ui-button-secondary"
                disabled={page === 1}
                onClick={() => setPage((value) => value - 1)}
              >
                Previous
              </button>
              <span className="text-sm">
                Page {page} of {Math.ceil(currentResult.records.length / 10)}
              </span>
              <button
                type="button"
                className="ui-button ui-button-secondary"
                disabled={page * 10 >= currentResult.records.length}
                onClick={() => setPage((value) => value + 1)}
              >
                Next
              </button>
            </nav>
          ) : null}
        </>
      ) : !error ? (
        <p className="mt-3 text-sm text-ink/65" role="status">
          Loading request history…
        </p>
      ) : null}
      {token &&
      reservation.paymentSummary?.refundedAmount !== undefined &&
      reservation.paymentSummary.refundedAmount !== '0.00' ? (
        <p className="mt-4 border-t border-ink/10 pt-4 text-sm text-ink/65">
          Total refunds paid for this booking:{' '}
          <strong className="text-ink">
            {formatMoney(reservation.paymentSummary.refundedAmount)}
          </strong>
        </p>
      ) : null}
      {notice ? (
        <p className="mt-3 text-sm" role="status">
          {notice}
        </p>
      ) : null}
      {bookingError ? (
        <p className="ui-field-error mt-3" role="alert">
          {bookingError}
        </p>
      ) : null}
      {error ? (
        <p className="ui-field-error mt-3" role="alert">
          {error}
        </p>
      ) : null}
    </section>
  )
}
