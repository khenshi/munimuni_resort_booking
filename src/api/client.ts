import axios from 'axios';

export const apiClient = axios.create({
  // Use environment variables in production, fallback to localhost for dev
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
  // 👈 CRITICAL: This tells the browser to send your HttpOnly cookies automatically!
  withCredentials: true, 
});