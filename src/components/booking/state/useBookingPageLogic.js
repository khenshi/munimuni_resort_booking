import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { getPackage } from '../../../api/packages'
import { createReservation, quoteReservation } from '../../../api/reservations'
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
  const minCheckInDate = addDaysToISODate(todayISODate, 1)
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
        }
      }
      return { ...previous, [key]: value }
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
    return Boolean(formData.termsAccepted)
  }, [step, quote, isCheckingAvailability, formData, hasGuestInfoErrors])

  const submitBooking = async (event) => {
    if (event?.preventDefault) event.preventDefault()
    if (step !== 3 || !canProceed || !selectedOffer || isSubmitting) return
    setSubmitError('')
    setFieldErrors({})
    setIsSubmitting(true)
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
    }
    try {
      const reservation = await createReservation(payload)
      navigate('/booking-confirmation', {
        replace: true,
        state: { reservation, lookupEmail: payload.email },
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
      })
      setSubmitError(publicErrorMessage(error, 'Your reservation could not be created.'))
      if (error?.status === 409) {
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
  const remainingDayTourCapacity = Number(quote?.availability?.dayTourCapacity?.remaining)
  const hasRemainingDayTourCapacity = Number.isFinite(remainingDayTourCapacity)
  const dayTourCapacityMessage =
    unavailableReasons.includes('DAY_TOUR_CAPACITY_EXCEEDED') && hasRemainingDayTourCapacity
      ? `Only ${remainingDayTourCapacity} guest${remainingDayTourCapacity === 1 ? '' : 's'} can still be accommodated for this date. Please reduce your guest count or select another date.`
      : ''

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
    guestCapacityHint: getGuestCapacityHint(selectedOffer, formData.checkInDate, maxAllowedGuests),
    maxAllowedGuests,
    quote,
    activeDateUnavailable: quote?.availability.available === false,
    availabilityMessage:
      quoteError ||
      dayTourCapacityMessage ||
      unavailableReasons
        .map((reason) => reasonLabels[reason])
        .filter(Boolean)
        .join(' '),
    isCheckingAvailability,
    endDateError,
    submitError,
    isSubmitting,
  }
}
