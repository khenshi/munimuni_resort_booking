import { BrowserRouter, Navigate, Routes, Route } from 'react-router-dom'
import { useCallback, useState } from 'react'
import ScrollToTop from './components/shared/ScrollToTop'
import CheckoutNavigationReminder from './components/booking/CheckoutNavigationReminder'
import LandingPage from './pages/landing/LandingPage'
import BookingPage from './pages/booking/BookingPage'
import PackagesPage from './pages/packages/PackagesPage'
import PackageOfferDetailsPage from './pages/packages/PackageOfferDetailsPage'
import PoliciesAgreementsPage from './pages/content/PoliciesAgreementsPage'
import FAQPage from './pages/content/FAQPage'
import { PackagesLayout } from './components/packages/packages-list-page'
import NotFoundPage from './pages/content/NotFoundPage'
import BookingConfirmationPage from './pages/booking/BookingConfirmationPage'
import ManageBookingPage from './pages/booking/ManageBookingPage'

export default function App() {
  const [checkoutReminder, setCheckoutReminder] = useState(null)
  const dismissCheckoutReminder = useCallback(() => setCheckoutReminder(null), [])

  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route
          path="/booking"
          element={
            <BookingPage
              onCheckoutNavigation={(expiresAt) =>
                setCheckoutReminder({ expiresAt, createdAt: Date.now() })
              }
            />
          }
        />
        <Route path="/booking-confirmation" element={<BookingConfirmationPage />} />
        <Route path="/manage-booking/*" element={<ManageBookingPage />} />
        <Route path="/payment" element={<Navigate to="/manage-booking" replace />} />
        <Route path="/packages" element={<PackagesLayout />}>
          <Route index element={<PackagesPage />} />
          <Route path="offers/:offerType/:offerId" element={<PackageOfferDetailsPage />} />
        </Route>
        <Route path="/policies" element={<PoliciesAgreementsPage />} />
        <Route path="/faq" element={<FAQPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      {checkoutReminder ? (
        <CheckoutNavigationReminder
          key={checkoutReminder.createdAt}
          expiresAt={checkoutReminder.expiresAt}
          onDismiss={dismissCheckoutReminder}
        />
      ) : null}
    </BrowserRouter>
  )
}
