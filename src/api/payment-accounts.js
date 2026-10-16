import { apiRequest } from './client'

export function listActivePaymentAccounts() {
  return apiRequest('/public/payment-accounts', { method: 'GET' }).then((response) => {
    if (!Array.isArray(response?.data)) {
      throw new Error('Payment instructions could not be loaded.')
    }
    return response.data
  })
}
