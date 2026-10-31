const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim()

export const API_BASE_URL = (configuredBaseUrl || '/api/v1').replace(/\/$/, '')

export class ApiError extends Error {
  constructor(payload, status) {
    const rawMessage = payload?.message
    const message = Array.isArray(rawMessage)
      ? rawMessage.join(' ')
      : rawMessage || 'Something went wrong. Please try again.'
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = payload?.code
    if (!this.code && Array.isArray(payload?.errors)) {
      this.code = payload.errors.find((entry) => entry?.code)?.code
    }
    this.fieldErrors = (payload?.errors ?? []).reduce((result, entry) => {
      const path = entry.path?.map(String).join('.')
      if (path) result[path] = entry.message
      return result
    }, {})
  }
}

export async function apiRequest(path, options = {}) {
  const controller = new AbortController()
  const timeoutId = window.setTimeout(() => controller.abort(), options.timeout ?? 45000)
  const isFormData = options.body instanceof FormData

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      signal: controller.signal,
      credentials: 'include',
      headers: {
        Accept: 'application/json',
        ...(isFormData ? {} : options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
    })
    const payload = await response.json().catch(() => null)
    if (!response.ok) throw new ApiError(payload, response.status)
    return payload
  } catch (error) {
    if (error?.name === 'AbortError') {
      const timeoutError = new Error(
        'The request timed out. Please check your connection and retry.',
      )
      timeoutError.name = 'TimeoutError'
      throw timeoutError
    }
    throw error
  } finally {
    window.clearTimeout(timeoutId)
  }
}

export function publicErrorMessage(error, fallback) {
  if (error?.status === 404) return 'We could not find a matching booking or package.'
  if (error?.status === 429) return 'Too many attempts. Please wait before trying again.'
  if (error?.status === 502)
    return 'The proof could not be stored. Keep this form open and retry later.'
  if (error?.status === 503)
    return 'The resort service is temporarily unavailable. Keep this form open and try again.'
  if (error?.status === 410)
    return 'This booking flow is temporarily unavailable. Please contact the resort.'
  if (error?.status === 409)
    return 'Availability or payment details changed. Please review the latest information.'
  if (error instanceof TypeError)
    return 'Unable to reach the resort. Check your connection and try again.'
  return error?.message || fallback
}
