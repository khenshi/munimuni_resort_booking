/** Translate known failures without displaying technical server messages to guests. */
export function bookingChangeErrorMessage(error, fallback) {
  if (error?.status === 401) return 'Verify your email again to continue changing your booking.'
  if (error?.status === 429) return 'Please wait a moment, then try again.'
  if (error?.status === 503 || error?.status === 410)
    return 'Booking changes are temporarily unavailable. Please try again later or contact the resort.'
  if (error instanceof TypeError || error?.name === 'TimeoutError')
    return 'We couldn’t connect to the resort. Check your internet connection and try again.'
  if (error?.status === 409) {
    if (
      ['VOUCHER_UNAVAILABLE', 'VOUCHER_ALREADY_HELD', 'VOUCHER_ALREADY_CONSUMED'].includes(
        error.code,
      )
    )
      return 'This voucher can’t be used for your changes. Remove it or try another code.'
    switch (error.message) {
      case 'No matching units are available':
        return 'We couldn’t confirm accommodation for these dates. Try again or contact the resort for help with your stay.'
      case 'Day tour capacity exceeded':
        return 'There isn’t enough space for your group on this date. Choose another date or contact the resort.'
      case 'Guest limit exceeded':
        return 'Your group is larger than this package allows. Choose a package that fits your group or reduce the number of guests.'
      case 'Package is unavailable':
        return 'This package is no longer available. Choose another package or contact the resort.'
      case 'Selected booking extra is inactive or not applicable':
      case 'A proposed extra is no longer available':
        return 'One of your selected extras can’t be added to this stay. Review your extras and try again.'
      default:
        return 'Your booking details may have changed. Refresh your booking and review your changes before trying again.'
    }
  }
  if (error?.status === 400 || error?.status === 422)
    return 'Check your dates, number of guests, extras and contact details, then try again.'
  return fallback
}
