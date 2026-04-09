import { useState, useEffect, useCallback } from 'react'
import { apiService } from './api'
import { API_CONFIG } from './api/config'
import './App.css'

function App() {
  const [repos, setRepos] = useState([])
  const [allTags, setAllTags] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  
  // Filter states
  const [selectedRepo, setSelectedRepo] = useState('')
  const [searchTag, setSearchTag] = useState('')
  const [debouncedSearchTag, setDebouncedSearchTag] = useState('')
  const [sortBy, setSortBy] = useState('date')

  // Admin panel states
  const [syncMode, setSyncMode] = useState('latest')
  const [maxCount, setMaxCount] = useState(10)
  const [syncing, setSyncing] = useState(false)
  const [syncStatus, setSyncStatus] = useState(null)
  const [syncRepoInput, setSyncRepoInput] = useState('')

  // Pagination states
  const ITEMS_PER_PAGE = 50
  const MAX_PAGES_TO_SHOW = 5
  const [currentPage, setCurrentPage] = useState(1)

  // Fetch repos and tags on component mount
  useEffect(() => {
    fetchInitialData()
  }, [])

  // Debounce search tag
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTag(searchTag)
    }, 300)

    return () => clearTimeout(timer)
  }, [searchTag])

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1)
  }, [selectedRepo, debouncedSearchTag, sortBy])

  const fetchInitialData = async () => {
    try {
      setLoading(true)
      setError(null)

      const [reposData, tagsData] = await Promise.all([
        apiService.getRepos(),
        apiService.getTags()
      ])

      setRepos(reposData)
      setAllTags(tagsData)
    } catch (err) {
      const errorMessage = err.response?.data?.detail || err.message || 'Failed to fetch data'
      setError(errorMessage)
      console.error('API Error:', err)
    } finally {
      setLoading(false)
    }
  }

  // Filter and sort tags based on selected filters
  const filteredTags = useCallback(() => {
    let filtered = [...allTags]

    // Filter by repo
    if (selectedRepo) {
      filtered = filtered.filter(tag => tag.repo === selectedRepo)
    }

    // Filter by tag name search
    if (debouncedSearchTag) {
      filtered = filtered.filter(tag =>
        tag.name?.toLowerCase().includes(debouncedSearchTag.toLowerCase())
      )
    }

    // Sort
    if (sortBy === 'date') {
      filtered.sort((a, b) => {
        const dateA = new Date(a.last_updated || '2020-01-01').getTime()
        const dateB = new Date(b.last_updated || '2020-01-01').getTime()
        return dateB - dateA
      })
    } else if (sortBy === 'name') {
      filtered.sort((a, b) => (a.name || '').localeCompare(b.name || ''))
    }

    return filtered
  }, [allTags, selectedRepo, debouncedSearchTag, sortBy])

  // Pagination helpers
  const getPaginatedTags = useCallback(() => {
    const allFiltered = filteredTags()
    const startIdx = (currentPage - 1) * ITEMS_PER_PAGE
    const endIdx = startIdx + ITEMS_PER_PAGE
    return allFiltered.slice(startIdx, endIdx)
  }, [filteredTags, currentPage])

  const getTotalPages = useCallback(() => {
    return Math.ceil(filteredTags().length / ITEMS_PER_PAGE)
  }, [filteredTags])

  const getPageNumbers = useCallback(() => {
    const totalPages = getTotalPages();
    const maxPagesToShow = MAX_PAGES_TO_SHOW; // e.g., 5
    const pages = [];

    if (totalPages <= maxPagesToShow) {
      // Case 1: Total pages are less than the limit, show all
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Case 2: Use a sliding window around the current page
      let startPage = Math.max(1, currentPage - Math.floor(maxPagesToShow / 2));
      let endPage = Math.min(totalPages, startPage + maxPagesToShow - 1);

      // Adjust if we are at the end of the range
      if (endPage === totalPages) {
        startPage = Math.max(1, endPage - maxPagesToShow + 1);
      }

      // Add first page and ellipsis if the window starts late
      if (startPage > 1) {
        pages.push(1);
        if (startPage > 2) pages.push('...');
      }

      // Add the window range
      for (let i = startPage; i <= endPage; i++) {
        // Ensure we don't duplicate page 1 or totalPages if they are part of the window
        if (i !== 1 && i !== totalPages) {
          pages.push(i);
        } else if (i === 1 && !pages.includes(1)) {
          pages.push(i);
        } else if (i === totalPages && !pages.includes(totalPages)) {
          pages.push(i);
        }
      }

      // Add ellipsis and last page if the window ends early
      if (endPage < totalPages) {
        if (endPage < totalPages - 1) pages.push('...');
        pages.push(totalPages);
      }
    }

    return pages;
  }, [currentPage, getTotalPages]);


  const formatDigest = (digest) => {
    if (!digest) return '-'
    return digest.length > 19 ? digest.substring(0, 19) + '...' : digest
  }

  const formatDate = (dateString) => {
    if (!dateString) return '-'
    try {
      return new Date(dateString).toLocaleDateString()
    } catch {
      return '-'
    }
  }

  const formatSize = (bytes) => {
    if (!bytes) return '-'
    const sizes = ['B', 'KB', 'MB', 'GB']
    let size = bytes
    let sizeIndex = 0
    while (size >= 1024 && sizeIndex < sizes.length - 1) {
      size /= 1024
      sizeIndex++
    }
    return `${size.toFixed(2)} ${sizes[sizeIndex]}`
  }

  const getRepoTagCount = () => {
    if (!selectedRepo) return allTags.length
    return allTags.filter(tag => tag.repo === selectedRepo).length
  }

  const copyToClipboard = (digest) => {
    if (!digest || digest === '-') return
    navigator.clipboard.writeText(digest).then(() => {
      // Optional: Add visual feedback
      console.log('Digest copied to clipboard')
    }).catch(() => {
      console.error('Failed to copy digest')
    })
  }

  const parseSyncRepoInput = (input) => {
    if (!input.trim()) {
      return null
    }
    
    const parts = input.trim().split('/')
    if (parts.length === 1) {
      // Single repo name, use default namespace
      return {
        namespace: 'library',
        repository: parts[0]
      }
    } else if (parts.length === 2) {
      // namespace/repository format
      return {
        namespace: parts[0],
        repository: parts[1]
      }
    } else {
      return null
    }
  }

  const handleSync = async () => {
    try {
      setSyncing(true)
      setSyncStatus(null)
      
      // Parse repository input if provided
      if (syncRepoInput.trim()) {
        const repoInfo = parseSyncRepoInput(syncRepoInput)
        if (!repoInfo) {
          setSyncStatus({
            type: 'error',
            message: 'Invalid repository format. Use "repo" or "namespace/repo"'
          })
          setSyncing(false)
          return
        }
        
        // Build sync payload with repository
        const syncPayload = {
          namespace: repoInfo.namespace,
          repository: repoInfo.repository,
          sync_all: syncMode === 'all' ? true : false,
          max_count: syncMode === 'all' ? null : maxCount
        }
        
        console.log('Sync payload:', syncPayload)
        
        // Call the actual API
        const syncResponse = await apiService.syncTags(syncPayload)
        
        setSyncStatus({
          type: 'success',
          message: `Sync completed! ${repoInfo.namespace}/${repoInfo.repository} - Records: ${syncResponse.total_records}, Pages: ${syncResponse.pages_processed}`
        })
      } else {
        // Repository input is required
        setSyncStatus({
          type: 'error',
          message: 'Please enter a repository name (e.g., "node" or "oven/bun")'
        })
        setSyncing(false)
        return
      }
      
      // Refresh data after sync
      await fetchInitialData()
    } catch (err) {
      setSyncStatus({
        type: 'error',
        message: err.message || 'Sync failed'
      })
      console.error('Sync error:', err)
    } finally {
      setSyncing(false)
    }
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Docker Tags Dashboard</h1>
        <p>
          Browse and filter Docker Hub tags 
          {API_CONFIG.USE_MOCK_API && <span className="badge">Demo Mode</span>}
        </p>
      </header>

      <main className="app-main">
        {/* Left Sidebar */}
        <aside className="left-sidebar">
          {/* Admin Panel */}
          <section className="admin-panel">
            <h2>Sync Tags</h2>
            
            {syncStatus && (
              <div className={`sync-status sync-status-${syncStatus.type}`}>
                {syncStatus.message}
              </div>
            )}
            
            <div className="admin-group">
              {/* <label>Sync Tags</label> */}
              <div className="radio-group">
                <label className="radio-label">
                  <input
                    type="radio"
                    name="sync-mode"
                    value="all"
                    checked={syncMode === 'all'}
                    onChange={(e) => setSyncMode(e.target.value)}
                  />
                  <span>SYNC ALL</span>
                </label>
                <label className="radio-label">
                  <input
                    type="radio"
                    name="sync-mode"
                    value="latest"
                    checked={syncMode === 'latest'}
                    onChange={(e) => setSyncMode(e.target.value)}
                  />
                  <span>Latest</span>
                </label>
              </div>
            </div>

            <div className="admin-group">
              <label htmlFor="max-count">Max Count</label>
              <input
                id="max-count"
                type="number"
                min="1"
                max="1000"
                value={maxCount}
                onChange={(e) => setMaxCount(parseInt(e.target.value) || 1)}
                disabled={syncMode === 'all'}
                className="admin-input"
              />
            </div>

            <div className="admin-group">
              <label htmlFor="sync-repo-input">Repository (optional)</label>
              <input
                id="sync-repo-input"
                type="text"
                placeholder="e.g. node or oven/bun"
                value={syncRepoInput}
                onChange={(e) => setSyncRepoInput(e.target.value)}
                className="admin-input"
              />
              <small className="admin-help-text">Format: repo or namespace/repo</small>
            </div>

            <button
              onClick={handleSync}
              disabled={syncing}
              className="sync-button"
            >
              {syncing ? 'Syncing...' : 'Sync'}
            </button>
          </section>
          
          {/* Filter Panel */}
          <section className="filter-panel">
          <h2>Filters</h2>
          
          <div className="filter-group">
            <label htmlFor="repo-select">Repository</label>
            <select
              id="repo-select"
              value={selectedRepo}
              onChange={(e) => setSelectedRepo(e.target.value)}
              className="filter-select"
            >
              <option value="">All Repositories ({repos.length})</option>
              {repos.map(repo => (
                <option key={repo} value={repo}>
                  {repo}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="search-tag">Search Tag Name</label>
            <input
              id="search-tag"
              type="text"
              placeholder="Enter tag name..."
              value={searchTag}
              onChange={(e) => setSearchTag(e.target.value)}
              className="filter-input"
            />
          </div>

          <div className="filter-group">
            <label htmlFor="sort-select">Sort By</label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="filter-select"
            >
              <option value="date">Date (Newest First)</option>
              <option value="name">Name (A-Z)</option>
            </select>
          </div>

          <div className="filter-stats">
            {/* <p>Results: <strong>{filteredTags().length}</strong> tags</p> */}
            <p>Total tags: <strong>{getRepoTagCount()}</strong> </p>
          </div>
          </section>
        </aside>

        {/* Tags List */}
        <section className="tags-section">
          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          {loading ? (
            <div className="loading">Loading tags...</div>
          ) : filteredTags().length === 0 ? (
            <div className="empty-state">
              <p>No tags found matching your filters.</p>
            </div>
          ) : (
            <>
              <div className="tags-table">
                <table>
                  <thead>
                    <tr>
                      <th>Repository</th>
                      <th>Tag Name</th>
                      <th>Digest</th>
                      <th>Size</th>
                      <th>Last Updated</th>
                    </tr>
                  </thead>
                  <tbody>
                    {getPaginatedTags().map((tag) => (
                      <tr key={tag.id} className="tag-row">
                        <td className="cell-repo">{tag.repo || '-'}</td>
                        <td className="cell-tag-name">{tag.name || '-'}</td>
                        <td className="cell-digest">
                          <code 
                            title={tag.digest || ''}
                            onClick={() => copyToClipboard(tag.digest)}
                            className="clickable-digest"
                          >
                            {formatDigest(tag.digest)}
                          </code>
                        </td>
                        <td className="cell-size">{formatSize(tag.full_size)}</td>
                        <td className="cell-date">
                          {formatDate(tag.last_updated)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {getTotalPages() > 1 && (
                <div className="pagination">
                  <button
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                    className="pagination-btn pagination-prev"
                  >
                    ← Previous
                  </button>

                  <div className="pagination-numbers">
                    {getPageNumbers().map((page, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          if (typeof page === 'number') {
                            setCurrentPage(page)
                          }
                        }}
                        disabled={page === '...'}
                        className={`pagination-number ${
                          currentPage === page ? 'active' : ''
                        } ${page === '...' ? 'ellipsis' : ''}`}
                      >
                        {page}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => setCurrentPage(Math.min(getTotalPages(), currentPage + 1))}
                    disabled={currentPage === getTotalPages()}
                    className="pagination-btn pagination-next"
                  >
                    Next →
                  </button>

                  <div className="pagination-info">
                    Page {currentPage} of {getTotalPages()} ({filteredTags().length} results)
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </main>
    </div>
  )
}

export default App
