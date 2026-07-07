// Centralized API configuration
// All backend calls should use this base URL instead of hardcoded localhost
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
