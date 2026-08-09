import { addOns, cottages, dayTourOffers, overnightOffers } from '../data/offers';

export const useOffers = () => {
  return {
    dayTours: dayTourOffers,
    overnight: overnightOffers,
    cottages,
    addOns,
    isLoading: false,
    error: null,
    retry: () => {},
  };
};
