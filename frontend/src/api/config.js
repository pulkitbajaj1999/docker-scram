// API Configuration
// Toggle USE_MOCK_API to switch between mock and real data

console.log('process.env.API_BASE_URL', process.env.API_BASE_URL)
console.log('import.meta.env.API_BASE_URL', import.meta.env.API_BASE_URL)
console.log('import.meta.env', import.meta.env)
console.log('process.env', process.env)
export const API_CONFIG = {
  // Set to true to use mock data, false to use real API
  USE_MOCK_API: false,
  // Mock API delay to simulate network latency
  MOCK_DELAY: 400,
  
  // Real API configuration
  API_BASE: import.meta.env.API_BASE_URL || 'http://localhost:4000',
  
  // Request timeout in milliseconds
  TIMEOUT: 60*1000,
  
}
