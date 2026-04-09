import axios from 'axios'
import { mockApiService } from './mockApi'
import { API_CONFIG } from './config'

/**
 * API Service
 * Handles communication with backend API or mock data
 * Toggle API_CONFIG.USE_MOCK_API to switch between real and mock API
 */

// Create axios instance with custom configuration
const apiClient = axios.create({
  baseURL: API_CONFIG.API_BASE,
  timeout: API_CONFIG.TIMEOUT,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Add response interceptor for error handling
apiClient.interceptors.response.use(
  response => response,
  error => {
    console.error('API Error:', error.response?.data || error.message)
    throw error
  }
)

export const apiService = {
  /**
   * Get list of repositories
   */
  getRepos: async () => {
    try {
      if (API_CONFIG.USE_MOCK_API) {
        return await mockApiService.getRepos()
      }
      const response = await apiClient.get('/repos')
      return response.data
    } catch (error) {
      console.error('Failed to fetch repos:', error)
      throw error
    }
  },

  /**
   * Get tags with optional filtering and sorting
   * @param {Object} options - Filtering and sorting options
   * @param {string} options.repo - Filter by repository
   * @param {string} options.tag_name - Filter by tag name
   * @param {string} options.sort_by - Sort by 'name' or 'date'
   */
  getTags: async (options = {}) => {
    try {
      if (API_CONFIG.USE_MOCK_API) {
        return await mockApiService.getTags(options)
      }
      const response = await apiClient.get('/tags', { params: options })
      return response.data
    } catch (error) {
      console.error('Failed to fetch tags:', error)
      throw error
    }
  },

  /**
   * Get tags for a specific repository
   */
  getTagsByRepo: async (repo) => {
    return apiService.getTags({ repo })
  },

  /**
   * Search tags by name
   */
  searchTags: async (searchTerm) => {
    return apiService.getTags({ tag_name: searchTerm })
  },

  /**
   * Sync tags from Docker Hub
   * @param {Object} payload - Sync configuration
   * @param {string} payload.repository - Repository name (required)
   * @param {string} payload.namespace - Namespace for repository (default: 'library')
   * @param {boolean} payload.sync_all - Sync all tags or just latest
   * @param {number} payload.max_records - Max number of records to fetch
   */
  syncTags: async (payload = {}) => {
    try {
      if (API_CONFIG.USE_MOCK_API) {
        // Simulated sync response for mock mode
        return {
          request_id: 'mock-' + Date.now(),
          status: 'success',
          pages_processed: 1,
          total_records: 0
        }
      }
      const response = await apiClient.post('/sync', payload)
      return response.data
    } catch (error) {
      console.error('Sync failed:', error)
      throw error
    }
  }
}
