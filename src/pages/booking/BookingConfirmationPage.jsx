import { LandingFooter } from '../../components/landing'
import { useEffect, useState } from 'react'
import { readCheckoutRecovery, writeCheckoutRecovery } from '../../features/booking/checkout-hold'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import {
  getApprovedBookingReference,
  getPaymentRequestReference,
  lookupBookingPaymentRequest,
} from '../../api/booking-payment-requests'
import { publicErrorMessage } from '../../api/client'
import InnerPageHeader from '../../components/shared/layout/InnerPageHeader'
import PaymentRequestSummary from '../../features/booking/PaymentRequestSummary'
import PaymentRequestReceipt from '../../features/booking/PaymentRequestReceipt'

export default function BookingConfirmationPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const initialRequest = location.state?.paymentRequest
  const [paymentRequest, setPaymentRequest] = useState(initialRequest)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    if (
      paymentRequest?.reference &&
      readCheckoutRecovery()?.requestReference === paymentRequest.reference
    )
      writeCheckoutRecovery(null)
  }, [paymentRequest?.reference])
  if (!paymentRequest) return <Navigate to="/manage-booking" replace />

  const reference = getPaymentRequestReference(paymentRequest)
  const bookingReference = getApprovedBookingReference(paymentRequest)

  const pageTitle =
    paymentRequest.status === 'APPROVED'
      ? 'Initial payment approved'
      : paymentRequest.status === 'PENDING_REVIEW'
        ? 'Booking request received'
        : 'Your booking request'

  const refresh = async () => {
    setBusy(true)
    setError('')
    try {
      setPaymentRequest(await lookupBookingPaymentRequest({ reference }))
    } catch (requestError) {
      setError(publicErrorMessage(requestError, 'The latest request status could not be loaded.'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div
      className="inner-page-shell flex flex-col payment-request-document-page bg-[#fafbfc]"
      id="top"
    >
      <InnerPageHeader contentClassName="justify-between">
        <button
          className="ui-button ui-button-secondary min-h-9"
          type="button"
          onClick={() => navigate('/')}
        >
          Resort home
        </button>
      </InnerPageHeader>
      <main className="inner-page-container flex-1 pt-28 pb-16 max-[860px]:pt-24">
        <div className="mx-auto max-w-[1040px]">
          <header className="mb-5 max-w-[700px]">
            <h1 className="m-0 font-body text-[clamp(26px,3.5vw,36px)] leading-tight font-medium tracking-tight text-ink">
              {pageTitle}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-ink/65">
              {paymentRequest.status === 'APPROVED'
                ? 'Confirmation is also sent to your booking email. Keep your references to view the latest booking details here.'
                : paymentRequest.status === 'PENDING_REVIEW'
                  ? 'Once staff approves your booking, we’ll email your confirmation. Keep your reference to check its status here.'
                  : 'Save your reference to check the latest review status.'}
            </p>
          </header>
          <div className="grid items-start gap-5 min-[900px]:grid-cols-[minmax(0,1fr)_280px]">
            <PaymentRequestSummary request={paymentRequest} />
            <aside
              className="rounded-[20px] border border-ink/10 bg-white p-5 min-[900px]:sticky min-[900px]:top-24"
              aria-labelledby="request-actions-heading"
            >
              <h2 id="request-actions-heading" className="text-base font-semibold text-ink">
                Keep your reference
              </h2>
              <p className="mt-3 text-[13px] leading-relaxed text-ink/65">
                Take a screenshot or save a copy. Use your reference to return to this request in
                guest self-service.
              </p>
              {error ? (
                <p className="ui-field-error mt-3" role="alert">
                  {error}
                </p>
              ) : null}
              <div className="mt-5 grid gap-3 [&>button]:w-full">
                {paymentRequest.status === 'APPROVED' && bookingReference ? (
                  <button
                    type="button"
                    className="ui-button ui-button-primary"
                    onClick={() =>
                      navigate('/manage-booking', {
                        state: { credentials: { bookingReference } },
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
            </aside>
          </div>
        </div>
      </main>
      <LandingFooter />
      <PaymentRequestReceipt request={paymentRequest} />
    </div>
  )
}
