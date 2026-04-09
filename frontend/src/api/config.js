// API Configuration
// Toggle USE_MOCK_API to switch between mock and real data

export const API_CONFIG = {
  // Set to true to use mock data, false to use real API
  USE_MOCK_API: true,
  
  // Real API configuration
  API_BASE: 'http://localhost:8000',
  
  // Request timeout in milliseconds
  TIMEOUT: 10000,
  
  // Mock API delay to simulate network latency
  MOCK_DELAY: 400
}
