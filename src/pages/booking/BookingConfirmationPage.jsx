import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import {
  getApprovedBookingReference,
  getPaymentRequestReference,
  lookupBookingPaymentRequest,
} from '../../api/booking-payment-requests'
import { publicErrorMessage } from '../../api/client'
import InnerPageHeader from '../../components/shared/layout/InnerPageHeader'
import PaymentRequestSummary from '../../features/booking/PaymentRequestSummary'

export default function BookingConfirmationPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const initialRequest = location.state?.paymentRequest
  const lookupEmail = location.state?.lookupEmail
  const [paymentRequest, setPaymentRequest] = useState(initialRequest)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  if (!paymentRequest || !lookupEmail) return <Navigate to="/manage-booking" replace />

  const reference = getPaymentRequestReference(paymentRequest)
  const bookingReference = getApprovedBookingReference(paymentRequest)

  const refresh = async () => {
    setBusy(true)
    setError('')
    try {
      setPaymentRequest(await lookupBookingPaymentRequest({ reference, email: lookupEmail }))
    } catch (requestError) {
      setError(publicErrorMessage(requestError, 'The latest request status could not be loaded.'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="inner-page-shell">
      <InnerPageHeader contentClassName="justify-between">
        <button
          className="ui-button ui-button-secondary min-h-9"
          type="button"
          onClick={() => navigate('/')}
        >
          Resort home
        </button>
      </InnerPageHeader>
      <main className="inner-page-container pt-28 pb-12">
        <div className="mx-auto max-w-[780px]">
          <p className="ui-eyebrow">Request received</p>
          <h1 className="mt-2 mb-3 text-[clamp(34px,5vw,50px)] text-ink">
            Save your payment-request reference
          </h1>
          <p className="mb-6 max-w-[680px] leading-[1.7] text-ink/65">
            Take a screenshot now. You need this reference and your email to check staff review
            status. The request is not a confirmed booking until it is approved.
          </p>
          <PaymentRequestSummary request={paymentRequest} />
          {error ? (
            <p className="ui-field-error mt-3" role="alert">
              {error}
            </p>
          ) : null}
          <div className="mt-5 flex flex-wrap gap-3">
            {paymentRequest.status === 'APPROVED' && bookingReference ? (
              <button
                type="button"
                className="ui-button ui-button-primary"
                onClick={() =>
                  navigate('/manage-booking', {
                    state: { credentials: { bookingReference, email: lookupEmail } },
                  })
                }
              >
                View confirmed booking
              </button>
            ) : (
              <button
                type="button"
                className="ui-button ui-button-primary"
                disabled={busy || !reference}
                onClick={refresh}
              >
                {busy ? 'Refreshing…' : 'Refresh review status'}
              </button>
            )}
            <button
              type="button"
              className="ui-button ui-button-secondary"
              onClick={() => window.print()}
            >
              Print or save
            </button>
          </div>
        </div>
      </main>
    </div>
  )
}
