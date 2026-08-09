/**
 * Transaction Schema and Utility Functions
 * Defines the standardized Transaction Object and provides localStorage utilities
 */

import { findOfferByTitle } from '../../../features/offers/utils/offer-catalog'

// Transaction Object Structure
export const createTransaction = ({
  transactionId,
  bookingId,
  timestamp = new Date().toISOString(),
  guestDetails,
  itemizedCosts,
  paymentMethod,
  totalAmount,
  amountPaid = totalAmount,
  amountDue = 0,
  paymentType = 'full',
  status = 'completed',
}) => ({
  transactionId,
  bookingId,
  timestamp,
  guestDetails,
  itemizedCosts, // { room: number, rentals: number }
  paymentMethod,
  totalAmount,
  amountPaid,
  amountDue,
  paymentType,
  status,
})

// Utility Functions for localStorage
const STORAGE_KEY = 'munimuni-transactions'

export const saveTransaction = (transaction) => {
  try {
    const existingTransactions = getAllTransactions()
    // Check if transaction with same transactionId already exists
    const existingIndex = existingTransactions.findIndex(
      (existing) => existing.transactionId === transaction.transactionId,
    )

    if (existingIndex >= 0) {
      // Update existing transaction instead of adding duplicate
      existingTransactions[existingIndex] = transaction
    } else {
      existingTransactions.push(transaction)
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(existingTransactions))
    return true
  } catch (error) {
    console.error('Failed to save transaction:', error)
    return false
  }
}

export const getAllTransactions = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    return data ? JSON.parse(data) : []
  } catch (error) {
    console.error('Failed to retrieve transactions:', error)
    return []
  }
}

// Helper function to calculate booking costs from official package data
export const calculateBookingCosts = (booking) => {
  if (Number.isFinite(Number(booking?.totalAmount)) && booking?.itemizedCosts) {
    return {
      itemizedCosts: {
        room: Number(booking.itemizedCosts.room) || 0,
        rentals: Number(booking.itemizedCosts.rentals) || 0,
      },
      totalAmount: Number(booking.totalAmount) || 0,
    }
  }

  let roomCost = 0
  let rentalsCost = 0
  const guestCount = Math.max(
    1,
    Number.parseInt(booking?.guests, 10) || Number.parseInt(booking?.guestCount, 10) || 1,
  )

  const selectedOffer = booking?.selectedOffer
  if (selectedOffer?.price) {
    roomCost = Number(selectedOffer.price) || 0
    if (selectedOffer.offerType === 'daytour' && selectedOffer.offerId === 'basic') {
      roomCost = roomCost * guestCount
    }
  }

  // Find room/cottage price
  if (!roomCost) {
    const matchedPackage = findOfferByTitle(booking.propertyName || booking.title)
    if (matchedPackage) {
      roomCost = matchedPackage.price
    } else {
      // Fallback to existing or default
      roomCost = booking.itemizedCosts?.room || 0
    }
  }

  // Rentals cost (keep existing or 0)
  rentalsCost = booking.itemizedCosts?.rentals || 0

  const itemizedCosts = {
    room: roomCost,
    rentals: rentalsCost,
  }

  const totalAmount = roomCost + rentalsCost

  return { itemizedCosts, totalAmount }
}

export const generateTransactionId = () => {
  return `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}
