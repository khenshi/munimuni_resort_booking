import useTodayISODate from '../../../features/offers/hooks/useTodayISODate'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import useCheckoutHold from './useCheckoutHold'
import {
  formFromCheckoutHold,
  isActiveCheckoutHold,
  quoteFromCheckoutHold,
} from '../../../features/booking/checkout-hold'
import { listBookingExtras } from '../../../api/booking-extras'
import { getPackage } from '../../../api/packages'
import { quoteReservation } from '../../../api/reservations'
import { submitBookingPaymentRequest } from '../../../api/booking-payment-requests'
import { publicErrorMessage } from '../../../api/client'
import { formatMoney, toOffer } from '../../../features/offers/utils/public-package'
import {
  addDaysToISODate,
  isValidISODate,
  getTodayISODate,
  getStayDateError,
} from '../../../features/offers/utils/availability'
import {
  createInitialBookingFormData,
  getGuestCapacityHint,
  getGuestInfoErrors,
  getGuestValidationMessage,
  sanitizePhoneInput,
} from '../utils/booking-form-utils'
import { getCheckInValidationMessage } from '../utils/booking-validation-utils'
import {
  canonicalSelectedExtras,
  currentQuote,
  getSubmissionAttempt,
} from '../utils/booking-request-utils'
import { reconcileSelectedExtras } from '../utils/booking-extras-utils'
import {
  buildBookingPaymentPayload,
  buildCheckoutHoldPayload,
  getImmediatePaymentRejection,
  getInitialPayment,
  getPaymentProofError,
  getPaymentReferenceError,
} from '../../../features/booking/payment'

export default function useBookingPageLogic() {
  const location = useLocation()
  const query = new URLSearchParams(location.search)
  const offerType = query.get('offerType') ?? ''
  const offerId = query.get('offerId') ?? ''
  const stayTab = offerType === 'overnight' ? 'overnight' : 'daytour'
  const [selectedOffer, setSelectedOffer] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [isLoadingOffer, setIsLoadingOffer] = useState(Boolean(offerId))
  const [step, setStep] = useState(1)
  const [quoteRecord, setQuoteRecord] = useState(null)
  const [quoteRevision, setQuoteRevision] = useState(0)
  const [quoteError, setQuoteError] = useState('')
  const [quoteFieldErrors, setQuoteFieldErrors] = useState({})
  const [quoteInputError, setQuoteInputError] = useState('')
  const [isCheckingAvailability, setIsCheckingAvailability] = useState(false)
  const [bookingExtras, setBookingExtras] = useState([])
  const [extrasCatalogType, setExtrasCatalogType] = useState(null)
  const [isLoadingExtras, setIsLoadingExtras] = useState(false)
  const [extrasError, setExtrasError] = useState('')
  const [extrasReloadKey, setExtrasReloadKey] = useState(0)
  const [areExtraQuantitiesValid, setAreExtraQuantitiesValid] = useState(true)
  const [submitError, setSubmitError] = useState(null)
  const [rejectedPaymentRequest, setRejectedPaymentRequest] = useState(null)
  const [fieldErrors, setFieldErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const submissionKey = useRef(null)
  const submissionInFlight = useRef(false)
  const loadedOfferId = useRef(null)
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

  const restoreHold = useCallback(
    (hold) => {
      loadedOfferId.current = offerId
      const pkg = hold.booking.package
      setSelectedOffer((previous) => ({
        ...(previous?.apiId === pkg.id ? previous : {}),
        ...pkg,
        apiId: pkg.id,
        slug: offerId,
        title: pkg.name,
        priceLabel: `${formatMoney(pkg.basePrice ?? pkg.entrancePricePerGuest)}${pkg.type === 'OVERNIGHT' ? ' / night' : pkg.pricingMode === 'PER_PERSON' ? ' / guest' : ''}`,
        requirements: (pkg.accommodationRequirements || []).map((requirement) => ({
          quantity: requirement.quantity,
          accommodationType: { name: requirement.accommodationTypeName },
        })),
        offerType: pkg.type === 'OVERNIGHT' ? 'overnight' : 'daytour',
      }))
      setFormData((previous) => ({ ...previous, ...formFromCheckoutHold(hold) }))
      setIsLoadingOffer(false)
      setIsCheckingAvailability(false)
      setIsLoadingExtras(false)
      setStep(4)
    },
    [offerId],
  )
  const checkout = useCheckoutHold({ offerId, offerType, onRestore: restoreHold })
  const { hold, isRestoring } = checkout

  useEffect(() => {
    if (!offerId || hold || isRestoring || checkout.error) return
    let active = true
    setSelectedOffer(null)
    setLoadError('')
    setQuoteRecord(null)
    submissionKey.current = null
    if (loadedOfferId.current !== offerId) {
      loadedOfferId.current = offerId
      setFormData((previous) => ({ ...previous, selectedExtras: [], termsAccepted: false }))
    }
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
  }, [offerId, hold, isRestoring, checkout.error])

  const todayISODate = useTodayISODate()
  const minCheckInDate = todayISODate
  const maxAllowedGuests = selectedOffer?.maxGuests ?? 1000
  const checkInValidationMessage = getCheckInValidationMessage(formData.checkInDate, todayISODate)
  const guestValidationMessage = getGuestValidationMessage(formData.guests, maxAllowedGuests)
  const guestInfoErrors = {
    ...getGuestInfoErrors(formData),
    ...Object.fromEntries(
      Object.entries({ ...quoteFieldErrors, ...fieldErrors }).filter(([, message]) =>
        Boolean(message),
      ),
    ),
  }
  const hasGuestInfoErrors = ['firstName', 'lastName', 'phone', 'email'].some((key) =>
    Boolean(guestInfoErrors[key]),
  )
  const hasValidGuestInfo =
    Boolean(
      formData.firstName.trim() &&
      formData.lastName.trim() &&
      formData.phone.trim() &&
      formData.email.trim(),
    ) && !hasGuestInfoErrors
  const isOvernight = selectedOffer?.type === 'OVERNIGHT'
  const packageType = selectedOffer?.type === 'DAY_TOUR' || isOvernight ? selectedOffer.type : null
  const endDateError =
    isOvernight &&
    (!isValidISODate(formData.checkOutDate) || formData.checkOutDate <= formData.checkInDate)
      ? 'Check-out must be after check-in.'
      : ''
  const paymentProofError = formData.paymentProof ? getPaymentProofError(formData.paymentProof) : ''
  const paymentReferenceError = getPaymentReferenceError(formData.externalReference)

  const currentSelections = useMemo(
    () =>
      extrasCatalogType === packageType
        ? reconcileSelectedExtras(formData.selectedExtras, bookingExtras)
        : [],
    [bookingExtras, extrasCatalogType, formData.selectedExtras, packageType],
  )
  const quoteInput = useMemo(
    () => ({
      packageId: selectedOffer?.apiId,
      startDate: formData.checkInDate,
      ...(isOvernight ? { endDate: formData.checkOutDate } : {}),
      guestCount: Number(formData.guests),
      selectedExtras: canonicalSelectedExtras(currentSelections),
      ...(formData.voucherCode.trim()
        ? { voucherCode: formData.voucherCode.trim().toUpperCase() }
        : {}),
    }),
    [
      selectedOffer,
      formData.checkInDate,
      formData.checkOutDate,
      formData.guests,
      currentSelections,
      formData.voucherCode,
      isOvernight,
    ],
  )
  const quoteInputKey = JSON.stringify(quoteInput)
  const quote = hold
    ? quoteFromCheckoutHold(hold)
    : selectedOffer?.slug === offerId
      ? currentQuote(quoteRecord, quoteInputKey, quoteRevision)
      : null

  useEffect(() => {
    if (!packageType || hold || isRestoring) return
    let active = true
    setIsLoadingExtras(true)
    setExtrasError('')
    setExtrasCatalogType(null)
    listBookingExtras(packageType)
      .then(({ data }) => {
        if (!active) return
        const applicableExtras = data.filter((extra) =>
          extra.applicablePackageTypes.includes(packageType),
        )
        setBookingExtras(applicableExtras)
        setExtrasCatalogType(packageType)
        setFormData((previous) => {
          const selectedExtras = reconcileSelectedExtras(previous.selectedExtras, applicableExtras)
          if (JSON.stringify(selectedExtras) === JSON.stringify(previous.selectedExtras))
            return previous
          submissionKey.current = null
          return { ...previous, selectedExtras, termsAccepted: false }
        })
      })
      .catch((error) => {
        if (!active) return
        setBookingExtras([])
        setExtrasCatalogType(null)
        setExtrasError(publicErrorMessage(error, 'Available extras could not be loaded.'))
      })
      .finally(() => {
        if (active) setIsLoadingExtras(false)
      })
    return () => {
      active = false
    }
  }, [extrasReloadKey, packageType, hold, isRestoring])

  const retryBookingExtras = useCallback(() => setExtrasReloadKey((current) => current + 1), [])
  const onExtraQuantityValidityChange = useCallback((valid) => {
    setAreExtraQuantitiesValid(valid)
  }, [])

  useEffect(() => {
    if (hold || isRestoring) return
    const guestCount = Number(formData.guests)
    if (
      !selectedOffer ||
      !formData.checkInDate ||
      !Number.isInteger(guestCount) ||
      guestCount < 1 ||
      checkInValidationMessage ||
      guestValidationMessage ||
      endDateError
    ) {
      setQuoteRecord(null)
      setIsCheckingAvailability(false)
      setQuoteError('')
      if (!formData.voucherCode.trim()) setQuoteInputError('')
      setQuoteFieldErrors({})
      return
    }
    let active = true
    setIsCheckingAvailability(true)
    setQuoteRecord(null)
    setQuoteError('')
    setFormData((previous) => ({ ...previous, termsAccepted: false }))
    const timeout = window.setTimeout(async () => {
      setIsCheckingAvailability(true)
      setQuoteError('')
      try {
        const result = await quoteReservation(quoteInput)
        if (active) {
          setQuoteRecord({ inputKey: quoteInputKey, revision: quoteRevision, response: result })
          setQuoteFieldErrors({})
          setQuoteInputError('')
        }
      } catch (error) {
        if (active) {
          const apiFields = error?.fieldErrors ?? {}
          setQuoteRecord(null)
          setQuoteFieldErrors({
            checkInDate: apiFields.startDate,
            checkOutDate: apiFields.endDate,
            guests: apiFields.guestCount,
            selectedExtras: Object.entries(apiFields)
              .filter(([key]) => key.startsWith('selectedExtras'))
              .map(([, message]) => message)
              .join(' '),
          })
          setQuoteError(
            error?.status === 409 && error?.code === 'VOUCHER_UNAVAILABLE'
              ? 'This voucher is unavailable. Request a fresh quote before continuing.'
              : publicErrorMessage(error, 'The reservation estimate could not be loaded.'),
          )
          setQuoteInputError(
            formData.voucherCode.trim() && error?.status === 400
              ? publicErrorMessage(error, 'This voucher cannot be applied to this booking.')
              : '',
          )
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
    guestValidationMessage,
    endDateError,
    isOvernight,
    quoteInput,
    quoteInputKey,
    quoteRevision,
    formData.voucherCode,
    hold,
    isRestoring,
  ])

  const onChange = (key, value) => {
    if (submissionInFlight.current) return
    if (hold && !['paymentProof', 'externalReference', 'termsAccepted'].includes(key)) return
    if (key === 'selectedExtras') value = canonicalSelectedExtras(value)
    if (key === 'guests') value = String(value)
    if (key === 'phone') value = sanitizePhoneInput(value, { preserveLength: true })
    if (formData[key] === value) return
    if (!hold && key !== 'termsAccepted' && formData[key] !== value) submissionKey.current = null
    if (['checkInDate', 'checkOutDate', 'guests', 'selectedExtras', 'voucherCode'].includes(key))
      setQuoteRecord(null)
    if (key === 'voucherCode') setQuoteInputError('')
    if (
      key === 'termsAccepted' &&
      value &&
      (!quote?.availability.available || isCheckingAvailability)
    )
      return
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
      'selectedExtras',
      'voucherCode',
      'paymentOption',
    ].includes(key)
    const errorKey = key === 'paymentProof' ? 'file' : key
    if (key !== 'termsAccepted') {
      setSubmitError((current) =>
        current?.validation && (!current.fields.length || current.fields.includes(errorKey))
          ? null
          : current,
      )
    }
    setFieldErrors((current) => {
      if (!current[errorKey]) return current
      const next = { ...current }
      delete next[errorKey]
      return next
    })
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
    if (hold)
      return Boolean(
        step === 4 &&
        !checkout.isBusy &&
        !checkout.error &&
        (checkout.active || checkout.recovery?.proofKey) &&
        formData.termsAccepted &&
        formData.paymentProof &&
        !paymentProofError &&
        !paymentReferenceError &&
        !fieldErrors.file &&
        !fieldErrors.externalReference,
      )
    if (checkInValidationMessage || endDateError || guestValidationMessage) return false
    if (step === 1) {
      return Boolean(quote?.availability.available && !isCheckingAvailability)
    }
    if (step === 2) {
      return Boolean(
        quote?.availability.available &&
        !isCheckingAvailability &&
        extrasCatalogType === packageType &&
        !isLoadingExtras &&
        !extrasError &&
        areExtraQuantitiesValid,
      )
    }
    if (step === 3) return hasValidGuestInfo
    if (step === 4) {
      return Boolean(
        quote?.availability.available &&
        quote?.pricing?.totalAmount &&
        getInitialPayment(quote, formData.paymentOption).amount &&
        !isCheckingAvailability &&
        extrasCatalogType === packageType &&
        !isLoadingExtras &&
        !extrasError &&
        areExtraQuantitiesValid &&
        hasValidGuestInfo,
      )
    }
    return false
  }, [
    step,
    checkInValidationMessage,
    endDateError,
    guestValidationMessage,
    quote,
    isCheckingAvailability,
    formData,
    hasValidGuestInfo,
    paymentProofError,
    paymentReferenceError,
    fieldErrors.file,
    fieldErrors.externalReference,
    extrasCatalogType,
    packageType,
    isLoadingExtras,
    extrasError,
    areExtraQuantitiesValid,
    hold,
    checkout.isBusy,
    checkout.error,
    checkout.active,
    checkout.recovery,
  ])

  const submitBooking = async (event) => {
    if (event?.preventDefault) event.preventDefault()
    if (step !== 4 || !canProceed || !selectedOffer || !quote || submissionInFlight.current) return
    const dateError =
      !hold &&
      getStayDateError({
        checkInDate: formData.checkInDate,
        checkOutDate: formData.checkOutDate,
        isOvernight,
        today: getTodayISODate(),
      })
    if (dateError) {
      setQuoteRecord(null)
      setStep(1)
      setSubmitError({ message: dateError, validation: true, fields: [] })
      return
    }
    submissionInFlight.current = true
    setSubmitError(null)
    setFieldErrors({})
    setIsSubmitting(true)
    try {
      if (!hold) {
        await checkout.start(buildCheckoutHoldPayload(quoteInput, formData, quote))
        return
      }
      const latestHold = await checkout.refresh()
      if (!latestHold) return
      if (!isActiveCheckoutHold(latestHold) && !checkout.recovery?.proofKey) {
        setSubmitError({
          message:
            'Your payment window has ended. Do not send payment. Review your booking to start again.',
        })
        return
      }
      const payload = buildBookingPaymentPayload(latestHold, formData)
      if (checkout.recovery?.proofKey) {
        submissionKey.current = { key: checkout.recovery.proofKey }
      } else {
        submissionKey.current = getSubmissionAttempt(submissionKey.current, payload)
        checkout.saveProofKey(submissionKey.current.key)
      }
      const paymentRequest = await submitBookingPaymentRequest({
        ...payload,
        idempotencyKey: submissionKey.current.key,
      })
      submissionKey.current = null
      const rejectionCode = getImmediatePaymentRejection(paymentRequest)
      if (rejectionCode) {
        const rejectedResult = { ...paymentRequest, rejectionCode, status: 'REJECTED' }
        checkout.releaseRejected(rejectedResult)
        setRejectedPaymentRequest(rejectedResult)
        setFormData((previous) => ({
          ...previous,
          paymentProof: null,
          externalReference: '',
          termsAccepted: false,
        }))
        setStep(4)
        setQuoteRecord(null)
        setQuoteRevision((revision) => revision + 1)
        setSubmitError({
          message:
            'This checkout can no longer be used. Review the latest server quote, then start a new payment window with a new proof submission.',
        })
      } else {
        checkout.complete(paymentRequest)
      }
    } catch (error) {
      if (hold && !checkout.recovery?.proofKey && [400, 413, 415, 422].includes(error?.status)) {
        checkout.clearProofKey()
        submissionKey.current = null
      }
      const apiFields = error?.fieldErrors ?? {}
      const nextFieldErrors = {
        firstName: apiFields.firstName,
        lastName: apiFields.lastName,
        email: apiFields.email,
        phone: apiFields.phone,
        checkInDate: apiFields.startDate,
        checkOutDate: apiFields.endDate,
        guests: apiFields.guestCount,
        specialRequest: apiFields.specialRequests,
        amount: apiFields.amount ?? apiFields.quotedTotalAmount,
        paymentOption: apiFields.paymentOption,
        voucherCode: apiFields.voucherCode,
        externalReference: apiFields.externalReference,
        file: apiFields.file,
        selectedExtras: Object.entries(apiFields)
          .filter(([key]) => key.startsWith('selectedExtras'))
          .map(([, message]) => message)
          .join(' '),
      }
      setFieldErrors(nextFieldErrors)
      const isVoucherUnavailable = error?.status === 409 && error?.code === 'VOUCHER_UNAVAILABLE'
      const isVoucherValidationError =
        error?.status === 400 &&
        (apiFields.voucherCode || (formData.voucherCode.trim() && !Object.keys(apiFields).length))
      setSubmitError({
        message: isVoucherUnavailable
          ? 'This voucher is unavailable. Request a fresh quote before continuing.'
          : isVoucherValidationError
            ? apiFields.voucherCode ||
              publicErrorMessage(error, 'This voucher cannot be applied to this booking.')
            : publicErrorMessage(error, 'Your booking and payment could not be submitted.'),
        validation: [400, 413, 415, 422].includes(error?.status),
        fields: Object.keys(nextFieldErrors).filter((key) => nextFieldErrors[key]),
      })
      if (isVoucherUnavailable) {
        if (hold) checkout.releaseVoucherConflict()
        setQuoteRecord(null)
        setQuoteRevision((revision) => revision + 1)
        setFormData((previous) => ({
          ...previous,
          termsAccepted: false,
          paymentProof: null,
          externalReference: '',
        }))
        submissionKey.current = null
        setStep(1)
        return
      }
      if (isVoucherValidationError) {
        setQuoteInputError(
          apiFields.voucherCode ||
            publicErrorMessage(error, 'This voucher cannot be applied to this booking.'),
        )
        if (!hold) {
          setQuoteRecord(null)
          setQuoteRevision((revision) => revision + 1)
          setStep(1)
        }
      }
      if (error?.status === 409) {
        if (hold || checkout.recovery?.startKey) {
          setSubmitError({
            message:
              'This checkout could not be retried with those details. If you already submitted, retry with the original transaction reference and receipt, or contact the resort. Do not send another payment.',
          })
          return
        }
        submissionKey.current = null
        setFormData((previous) => ({ ...previous, termsAccepted: false }))
        setQuoteRecord(null)
        setQuoteRevision((previous) => previous + 1)
        setStep(1)
      } else if (Object.keys(apiFields).some((key) => key.startsWith('selectedExtras'))) {
        setFormData((previous) => ({ ...previous, termsAccepted: false }))
        setStep(2)
      } else if (
        apiFields.startDate ||
        apiFields.endDate ||
        apiFields.guestCount ||
        apiFields.specialRequests
      ) {
        setStep(1)
      } else if (apiFields.firstName || apiFields.lastName || apiFields.email || apiFields.phone) {
        setFormData((previous) => ({ ...previous, termsAccepted: false }))
        setStep(3)
      } else if (
        apiFields.amount ||
        apiFields.quotedTotalAmount ||
        apiFields.paymentOption ||
        apiFields.externalReference ||
        apiFields.file
      ) {
        setStep(4)
      }
    } finally {
      submissionInFlight.current = false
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
    isLoadingOffer: isLoadingOffer || isRestoring,
    loadError,
    prefilledCheckInDate,
    isMissingPrefilledDate: false,
    prefilledDateUnavailable: false,
    formData,
    step,
    setStep: (nextStep) => {
      if (!hold && !isRestoring && !checkout.isBusy) setStep(nextStep)
    },
    submitBooking,
    canProceed,
    onChange,
    minCheckInDate,
    checkInValidationMessage,
    guestValidationMessage,
    guestInfoErrors,
    paymentErrors: {
      amount: fieldErrors.amount,
      paymentOption: fieldErrors.paymentOption,
      externalReference:
        fieldErrors.externalReference || (formData.externalReference ? paymentReferenceError : ''),
      file: fieldErrors.file || paymentProofError,
    },
    guestCapacityHint: getGuestCapacityHint(selectedOffer, formData.checkInDate, maxAllowedGuests),
    maxAllowedGuests,
    quote,
    bookingExtras,
    isLoadingExtras,
    extrasError,
    retryBookingExtras,
    retryQuote: () => setQuoteRevision((revision) => revision + 1),
    quoteError,
    quoteInputError,
    rejectedPaymentRequest,
    onExtraQuantityValidityChange,
    extrasFieldError: quoteFieldErrors.selectedExtras || fieldErrors.selectedExtras,
    activeDateUnavailable: quote?.availability.available === false,
    availabilityMessage:
      quoteError || unavailableReasons.map((reason) => reasonLabels[reason]).join(' '),
    isCheckingAvailability,
    endDateError,
    submitError: submitError?.message ?? '',
    isSubmitting: isSubmitting || checkout.isBusy,
    checkout: {
      ...checkout,
      canCancel: checkout.canCancel && !formData.paymentProof && !formData.externalReference.trim(),
    },
    restartCheckout: async () => {
      if (submissionInFlight.current || checkout.isBusy || checkout.hasSubmission) return false
      if (hold && !checkout.cancelled) {
        if (!(await checkout.resetExpired())) return false
      } else checkout.reset()
      submissionKey.current = null
      setSubmitError(null)
      setFieldErrors({})
      setQuoteRecord(null)
      setQuoteRevision((revision) => revision + 1)
      setFormData((previous) => ({
        ...previous,
        paymentProof: null,
        externalReference: '',
        termsAccepted: false,
      }))
      setStep(1)
      return true
    },
  }
}
