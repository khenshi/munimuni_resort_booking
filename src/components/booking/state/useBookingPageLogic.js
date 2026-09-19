import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { getPackage } from '../../../api/packages'
import { quoteReservation } from '../../../api/reservations'
import { submitBookingPaymentRequest } from '../../../api/booking-payment-requests'
import { publicErrorMessage } from '../../../api/client'
import { toOffer } from '../../../features/offers/utils/public-package'
import { addDaysToISODate, getTodayISODate } from '../../../features/offers/utils/availability'
import {
  createInitialBookingFormData,
  getGuestCapacityHint,
  getGuestInfoErrors,
  getGuestValidationMessage,
  sanitizeGuestCountInput,
  sanitizePhoneInput,
} from '../utils/booking-form-utils'
import { getCheckInValidationMessage } from '../utils/booking-validation-utils'

export default function useBookingPageLogic() {
  const location = useLocation()
  const navigate = useNavigate()
  const query = new URLSearchParams(location.search)
  const offerType = query.get('offerType') ?? ''
  const offerId = query.get('offerId') ?? ''
  const stayTab = offerType === 'overnight' ? 'overnight' : 'daytour'
  const [selectedOffer, setSelectedOffer] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [isLoadingOffer, setIsLoadingOffer] = useState(Boolean(offerId))
  const [step, setStep] = useState(1)
  const [quote, setQuote] = useState(null)
  const [quoteError, setQuoteError] = useState('')
  const [quoteFieldErrors, setQuoteFieldErrors] = useState({})
  const [isCheckingAvailability, setIsCheckingAvailability] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const submissionKey = useRef(null)
  const prefilledCheckInDate = query.get('checkInDate') ?? ''
  const prefilledCheckOutDate = query.get('checkOutDate') ?? ''
  const prefilledGuests = query.get('guests') ?? ''
  const [formData, setFormData] = useState(() =>
    createInitialBookingFormData({
      prefilledCheckInDate,
      prefilledCheckOutDate,
      prefilledGuests,
      stayTab,
    }),
  )

  useEffect(() => {
    if (!offerId) return
    let active = true
    setIsLoadingOffer(true)
    getPackage(offerId)
      .then((item) => {
        if (active) setSelectedOffer(toOffer(item))
      })
      .catch((error) => {
        if (active)
          setLoadError(publicErrorMessage(error, 'The selected package could not be loaded.'))
      })
      .finally(() => {
        if (active) setIsLoadingOffer(false)
      })
    return () => {
      active = false
    }
  }, [offerId])

  const todayISODate = getTodayISODate()
  const minCheckInDate = todayISODate
  const maxAllowedGuests = selectedOffer?.maxGuests ?? 1000
  const checkInValidationMessage = getCheckInValidationMessage(formData.checkInDate, todayISODate)
  const guestValidationMessage = getGuestValidationMessage(formData.guests, maxAllowedGuests)
  const guestInfoErrors = { ...getGuestInfoErrors(formData), ...quoteFieldErrors, ...fieldErrors }
  const hasGuestInfoErrors = Object.values(guestInfoErrors).some(Boolean)
  const isOvernight = selectedOffer?.type === 'OVERNIGHT'
  const endDateError =
    isOvernight && (!formData.checkOutDate || formData.checkOutDate <= formData.checkInDate)
      ? 'Check-out must be after check-in.'
      : ''
  const paymentProofError = formData.paymentProof
    ? !['image/jpeg', 'image/png', 'image/webp'].includes(formData.paymentProof.type)
      ? 'Use a JPEG, PNG, or WebP image.'
      : formData.paymentProof.size > 5 * 1024 * 1024
        ? 'The image must be 5 MB or smaller.'
        : ''
    : ''

  useEffect(() => {
    const guestCount = Number(formData.guests)
    if (
      !selectedOffer ||
      !formData.checkInDate ||
      !Number.isInteger(guestCount) ||
      guestCount < 1 ||
      checkInValidationMessage ||
      endDateError
    ) {
      setQuote(null)
      setQuoteError('')
      setQuoteFieldErrors({})
      return
    }
    let active = true
    const timeout = window.setTimeout(async () => {
      setIsCheckingAvailability(true)
      setQuoteError('')
      try {
        const result = await quoteReservation({
          packageId: selectedOffer.apiId,
          startDate: formData.checkInDate,
          endDate: isOvernight ? formData.checkOutDate : undefined,
          guestCount: guestCount,
        })
        if (active) {
          setQuote(result)
          setQuoteFieldErrors({})
        }
      } catch (error) {
        if (active) {
          const apiFields = error?.fieldErrors ?? {}
          setQuote(null)
          setQuoteFieldErrors({
            checkInDate: apiFields.startDate,
            checkOutDate: apiFields.endDate,
            guests: apiFields.guestCount,
          })
          setQuoteError(publicErrorMessage(error, 'The reservation estimate could not be loaded.'))
        }
      } finally {
        if (active) setIsCheckingAvailability(false)
      }
    }, 350)
    return () => {
      active = false
      window.clearTimeout(timeout)
    }
  }, [
    selectedOffer,
    formData.checkInDate,
    formData.checkOutDate,
    formData.guests,
    checkInValidationMessage,
    endDateError,
    isOvernight,
  ])

  const onChange = (key, value) => {
    submissionKey.current = null
    const invalidatesReview = [
      'checkInDate',
      'checkOutDate',
      'guests',
      'specialRequest',
      'firstName',
      'lastName',
      'phone',
      'email',
      'address',
    ].includes(key)
    setFieldErrors((current) => {
      if (!current[key]) return current
      const next = { ...current }
      delete next[key]
      return next
    })
    if (key === 'guests') value = sanitizeGuestCountInput(value, maxAllowedGuests)
    if (key === 'phone') value = sanitizePhoneInput(value)
    setFormData((previous) => {
      if (key === 'checkInDate' && isOvernight) {
        const currentNights =
          previous.checkInDate && previous.checkOutDate
            ? Math.max(
                1,
                Math.round(
                  (new Date(`${previous.checkOutDate}T00:00:00`) -
                    new Date(`${previous.checkInDate}T00:00:00`)) /
                    86400000,
                ),
              )
            : 1
        return {
          ...previous,
          checkInDate: value,
          checkOutDate: addDaysToISODate(value, currentNights),
          termsAccepted: false,
        }
      }
      return {
        ...previous,
        [key]: value,
        ...(invalidatesReview ? { termsAccepted: false } : {}),
      }
    })
  }

  const canProceed = useMemo(() => {
    if (step === 1) return Boolean(quote?.availability.available && !isCheckingAvailability)
    if (step === 2) {
      return (
        Boolean(
          formData.firstName.trim() &&
          formData.lastName.trim() &&
          formData.phone.trim() &&
          formData.email.trim(),
        ) && !hasGuestInfoErrors
      )
    }
    if (step === 3) {
      return Boolean(formData.termsAccepted)
    }
    if (step === 4) {
      const file = formData.paymentProof
      return Boolean(
        quote?.availability.available &&
        quote?.pricing?.totalAmount &&
        formData.termsAccepted &&
        formData.paymentMethod &&
        file &&
        !paymentProofError,
      )
    }
    return false
  }, [step, quote, isCheckingAvailability, formData, hasGuestInfoErrors, paymentProofError])

  const submitBooking = async (event) => {
    if (event?.preventDefault) event.preventDefault()
    if (step !== 4 || !canProceed || !selectedOffer || !quote || isSubmitting) return
    setSubmitError('')
    setFieldErrors({})
    setIsSubmitting(true)
    const requiredAmount = quote.payment?.requiredAmount ?? quote.pricing.totalAmount
    submissionKey.current ||= crypto.randomUUID()
    const payload = {
      packageId: selectedOffer.apiId,
      startDate: formData.checkInDate,
      ...(isOvernight ? { endDate: formData.checkOutDate } : {}),
      guestCount: Number(formData.guests),
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      specialRequests: formData.specialRequest.trim() || null,
      quotedTotalAmount: quote.pricing.totalAmount,
      amount: requiredAmount,
      method: formData.paymentMethod,
      externalReference: formData.externalReference.trim() || null,
      idempotencyKey: submissionKey.current,
      file: formData.paymentProof,
    }
    try {
      const paymentRequest = await submitBookingPaymentRequest(payload)
      submissionKey.current = null
      navigate('/booking-confirmation', {
        replace: true,
        state: { paymentRequest, lookupEmail: payload.email },
      })
    } catch (error) {
      const apiFields = error?.fieldErrors ?? {}
      setFieldErrors({
        firstName: apiFields.firstName,
        lastName: apiFields.lastName,
        email: apiFields.email,
        phone: apiFields.phone,
        checkInDate: apiFields.startDate,
        checkOutDate: apiFields.endDate,
        guests: apiFields.guestCount,
        specialRequest: apiFields.specialRequests,
        amount: apiFields.amount ?? apiFields.quotedTotalAmount,
        method: apiFields.method,
        externalReference: apiFields.externalReference,
        file: apiFields.file,
      })
      setSubmitError(publicErrorMessage(error, 'Your booking and payment could not be submitted.'))
      if (error?.status === 409) {
        submissionKey.current = null
        setStep(1)
        try {
          setQuote(
            await quoteReservation({
              packageId: selectedOffer.apiId,
              startDate: formData.checkInDate,
              endDate: isOvernight ? formData.checkOutDate : undefined,
              guestCount: Number(formData.guests),
            }),
          )
        } catch {
          setQuote(null)
        }
      } else if (apiFields.startDate || apiFields.endDate || apiFields.guestCount) {
        setStep(1)
      } else if (apiFields.firstName || apiFields.lastName || apiFields.email || apiFields.phone) {
        setFormData((previous) => ({ ...previous, termsAccepted: false }))
        setStep(2)
      } else if (
        apiFields.amount ||
        apiFields.quotedTotalAmount ||
        apiFields.method ||
        apiFields.externalReference ||
        apiFields.file
      ) {
        setStep(4)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const unavailableReasons = quote?.availability.unavailableReasons ?? []
  const reasonLabels = {
    GUEST_LIMIT_EXCEEDED: 'The guest count exceeds this package limit.',
    DAY_TOUR_CAPACITY_EXCEEDED: 'The resort has reached its day-tour capacity.',
    ACCOMMODATION_UNAVAILABLE: 'The required accommodation is unavailable for these dates.',
  }

  return {
    detailsTo: offerId ? `/packages/offers/${offerType}/${offerId}` : '/packages',
    pageHeading: 'Book Your Stay',
    selectedOffer,
    isLoadingOffer,
    loadError,
    prefilledCheckInDate,
    isMissingPrefilledDate: false,
    prefilledDateUnavailable: false,
    formData,
    step,
    setStep,
    submitBooking,
    canProceed,
    onChange,
    minCheckInDate,
    checkInValidationMessage,
    guestValidationMessage,
    guestInfoErrors,
    paymentErrors: {
      amount: fieldErrors.amount,
      method: fieldErrors.method,
      externalReference: fieldErrors.externalReference,
      file: fieldErrors.file || paymentProofError,
    },
    guestCapacityHint: getGuestCapacityHint(selectedOffer, formData.checkInDate, maxAllowedGuests),
    maxAllowedGuests,
    quote,
    activeDateUnavailable: quote?.availability.available === false,
    availabilityMessage:
      quoteError || unavailableReasons.map((reason) => reasonLabels[reason]).join(' '),
    isCheckingAvailability,
    endDateError,
    submitError,
    isSubmitting,
  }
}
