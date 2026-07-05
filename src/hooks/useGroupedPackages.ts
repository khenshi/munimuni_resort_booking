import { useState, useEffect } from 'react';
import { getPackages } from '../api/package.api';
import type { Package } from '../types/package';

interface GroupedPackages {
  dayTours: Package[];
  overnight: Package[];
}

export const useGroupedPackages = () => {
  const [data, setData] = useState<GroupedPackages>({ dayTours: [], overnight: [] });
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    const fetchAllPackages = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // 👈 THE SENIOR TOUCH: Promise.all runs both requests at the exact same time
        const [dayTourData, overnightData] = await Promise.all([
          getPackages('DAY_TOUR'),
          getPackages('OVERNIGHT')
        ]);

        setData({
          dayTours: dayTourData,
          overnight: overnightData
        });
      } catch (err: any) {
        const errorMessage = err.response?.data?.message || 'Failed to load resort packages';
        setError(errorMessage);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAllPackages();

    return () => {
      controller.abort();
    };
  }, []);

  return { ...data, isLoading, error };
};