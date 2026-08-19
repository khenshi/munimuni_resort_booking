import {
  PaymentBookingSummary,
  PaymentEmptyState,
  PaymentPageShell,
  PaymentPaymentForm,
  PaymentSuccessState,
  usePaymentPageLogic,
} from '../../components/payment'
export default function PaymentPage() {
  const {
    checkoutMode,
    bookingData,
    paymentMethod,
    setPaymentMethod,
    paymentOption,
    setPaymentOption,
    isProcessing,
    transactionSummary,
    errorMessage,
    totalAmount,
    paymentAmount,
    remainingBalanceAfterPayment,
    formatCurrency,
    handlePayment,
    goToHome,
    goToPackages,
  } = usePaymentPageLogic()

  if (transactionSummary) {
    return (
      <PaymentPageShell title="Payment Successful">
        <PaymentSuccessState
          transactionSummary={transactionSummary}
          bookingData={bookingData}
          paymentMethod={paymentMethod}
          formatCurrency={formatCurrency}
          onReturnHome={goToHome}
        />
      </PaymentPageShell>
    )
  }

  if (!bookingData) {
    return (
      <PaymentPageShell title="No Booking Selected" onBack={goToPackages}>
        <PaymentEmptyState
          title="No Booking Selected"
          message="Choose a package first so we can prepare your payment summary."
          actionLabel="Go to Packages"
          onAction={goToPackages}
        />
      </PaymentPageShell>
    )
  }

  return (
    <PaymentPageShell title="Complete Your Payment" onBack={goToPackages}>
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(290px,360px)] items-start gap-6 max-[920px]:grid-cols-1">
        <PaymentPaymentForm
          checkoutMode={checkoutMode}
          paymentOption={paymentOption}
          setPaymentOption={setPaymentOption}
          paymentMethod={paymentMethod}
          setPaymentMethod={setPaymentMethod}
          paymentAmount={paymentAmount}
          remainingBalanceAfterPayment={remainingBalanceAfterPayment}
          errorMessage={errorMessage}
          isProcessing={isProcessing}
          onSubmit={handlePayment}
          formatCurrency={formatCurrency}
        />

        <div className="sticky top-[108px] max-[920px]:static max-[920px]:order-first">
          <PaymentBookingSummary
            bookingData={bookingData}
            totalAmount={totalAmount}
            formatCurrency={formatCurrency}
          />
        </div>
      </div>
    </PaymentPageShell>
  )
}
