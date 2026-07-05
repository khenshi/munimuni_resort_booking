import { apiClient } from './client';
import type { Package, ApiResponse } from '../types/package';

// Update the function to accept an optional type parameter
export const getPackages = async (bookingType?: 'DAY_TOUR' | 'OVERNIGHT'): Promise<Package[]> => {

  console.log('getPackages called with bookingType:', bookingType);
  console.log('\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n');  
    
  const response = await apiClient.get<ApiResponse<Package[]>>('/packages', {
    // Axios will convert this to ?type=DAYTOUR (or ignore it if undefined)
    params: {
      bookingType: bookingType 
    }
  });
  
  return response.data.data || [];
};