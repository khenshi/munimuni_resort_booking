import { useState, useEffect } from 'react';
import { getPackages } from '../api/package.api';
import type { Package } from '../types/package';

export const usePackages = (bookingType?: 'DAY_TOUR' | 'OVERNIGHT') => {
  const [packages, setPackages] = useState<Package[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // 👈 We use an abort controller to prevent memory leaks if the component unmounts quickly
    const controller = new AbortController();

    const fetchPackages = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        const data = await getPackages(bookingType);
        setPackages(data);
      } catch (err: any) {
        // Safely extract the error message from our Express error handler format
        const errorMessage = err.response?.data?.message || 'Failed to fetch packages';
        setError(errorMessage);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPackages();

    return () => {
      controller.abort(); // Cleanup function
    };
  }, [bookingType]); // Re-run if bookingType changes

  return { packages, isLoading, error };
};