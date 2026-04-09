# Docker Tags Dashboard - Setup Guide

## Overview
A single-page React dashboard for browsing and filtering Docker images, including a filter panel with repository selection, tag name search, and sorting options.

## Features

### Filter Panel
- **Repository Dropdown**: Filter tags by repository
- **Tag Name Search**: Search tags by partial name match
- **Sort By**: Sort results by date (newest first) or by name (A-Z)
- **Results Counter**: Shows the number of matching tags

### Tags Table Display
Shows all filtered tags with the following information:
- **Repository**: Repository name (with color highlight)
- **Tag Name**: The tag identifier
- **Digest**: SHA256 digest (truncated for readability with full digest on hover)
- **Last Updated**: Date the tag was last updated

## Backend Changes

### New API Endpoints

#### 1. GET `/tags`
Fetches all Docker tags with optional filtering and sorting.

**Query Parameters:**
- `repo` (optional): Filter by repository name
- `tag_name` (optional): Filter by tag name (substring match)
- `sort_by` (optional): Sort order - `"date"` (default, newest first) or `"name"` (A-Z)

**Example:**
```
GET http://localhost:8000/tags?repo=library/python&tag_name=3.&sort_by=date
```

**Response:**
```json
[
  {
    "id": 1,
    "name": "3.11",
    "digest": "sha256:abc123...",
    "repo": "library/python",
    "last_updated": "2024-01-15T10:30:00+00:00",
    "tag_last_pushed": "2024-01-15T10:30:00+00:00"
  }
]
```

#### 2. GET `/repos`
Fetches list of all unique repositories in the database.

**Example:**
```
GET http://localhost:8000/repos
```

**Response:**
```json
["library/python", "library/node", "library/postgres", ...]
```

### CORS Configuration
The backend now includes CORS middleware to allow requests from the frontend running on different origins.

## Frontend Components

### App Component (`src/App.jsx`)
Main dashboard component with:
- **State Management**: Repos, tags, loading, error, and filter states
- **Data Fetching**: Fetches repos and tags on component mount
- **Filtering Logic**: Real-time filtering by repo and tag name
- **Sorting**: Client-side sorting by date or name
- **Error Handling**: Displays error messages to users

### Styling (`src/App.css`)
Professional dashboard styling with:
- Gradient header with purple theme
- Responsive grid layout (sidebar + main content)
- Interactive elements with hover effects
- Mobile-responsive design (320px - 1400px+)
- Sticky filter panel on desktop
- Clean table design with proper typography

## How to Run

### Start the Backend
```bash
cd backend
source venv/bin/activate  # or your virtual environment
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### Start the Frontend
```bash
cd frontend
bun dev  # or npm run dev
```

The frontend will open at `http://localhost:5173` by default (Vite dev server).

## Usage

1. **Access the Dashboard**: Open your browser to the frontend URL
2. **View All Tags**: By default, all tags from all repositories are displayed
3. **Filter by Repository**: Use the dropdown to select a specific repository
4. **Search Tags**: Type in the tag name search box to filter tags
5. **Sort Results**: Change the sort order using the "Sort By" dropdown
6. **View Details**: Hover over digest hashes to see the full SHA256 digest

## API Integration

The frontend communicates with the backend via:
- **Base URL**: `http://localhost:8000`
- **Repos Endpoint**: `/repos` - Called on mount
- **Tags Endpoint**: `/tags` - Called on mount with filters applied client-side

All filtering and sorting is done client-side after initial data fetch, providing responsive UX without additional API calls.

## Styling Theme

- **Primary Color**: Purple (#667eea)
- **Secondary Color**: Light Purple (#764ba2)
- **Background**: Light gray (#f5f5f5)
- **Text**: Dark gray (#333)
- **Border**: Light gray (#ddd)

## Responsive Breakpoints

- **Desktop**: 1400px and above (2-column layout)
- **Tablet**: 768px to 1399px (1-column layout)
- **Mobile**: Below 768px (optimized for small screens)
- **Small Mobile**: Below 480px (reduced padding and font sizes)

## Database Requirements

The dashboard requires Docker tag data to be populated in the database. Use the existing `/sync-repo` endpoint to sync tags:

```bash
curl -X POST http://localhost:8000/sync-repo \
  -H "Content-Type: application/json" \
  -d '{
    "repository": "python",
    "namespace": "library",
    "max_records": 100
  }'
```

## Browser Compatibility

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers

## Future Enhancements

Possible improvements:
- Pagination for large tag lists
- Advanced filters (date range, digest search)
- Export tag list as CSV
- Tag details modal with image information
- Favorites/bookmarking
- Dark mode support
- Real-time sync status indicator
