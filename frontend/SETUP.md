# Frontend Setup Guide

## Installation

First, install dependencies:

```bash
cd frontend
npm install
# or
bun install
```

## Running the Application

### Using Dummy Data (Demo Mode)

By default, the application runs with mock/dummy data and doesn't require a backend API:

```bash
npm run dev
# or
bun dev
```

The dashboard will be available at `http://localhost:5173`

To toggle demo mode, edit [src/api/config.js](src/api/config.js):

```javascript
export const API_CONFIG = {
  USE_MOCK_API: true,  // Set to false to use real API
  // ... rest of config
}
```

### Using Real Backend API

1. Make sure the backend is running at `http://localhost:8000`

2. Edit [src/api/config.js](src/api/config.js) and change:

```javascript
export const API_CONFIG = {
  USE_MOCK_API: false,  // Use real API
  API_BASE: 'http://localhost:8000',
  TIMEOUT: 10000,
}
```

3. Run the frontend:

```bash
npm run dev
```

## Project Structure

```
src/
├── api/
│   ├── config.js        # API configuration (toggle mock/real)
│   ├── mockApi.js       # Mock API service with dummy data
│   └── index.js         # Main API service (handles both mock and real)
├── App.jsx              # Main React component
├── App.css              # Dashboard styling
├── main.jsx
└── index.css
```

## Dummy Data

### Repositories

The dummy dataset includes 3 repositories:
- `library/node`
- `library/python`
- `library/postgres`

### Sample Tags

Each repository has multiple tags with realistic Docker metadata:

```javascript
{
  id: 536611356,
  digest: 'sha256:cb2301e2c5fe3165ba2616591efe53b4b6223849ac0871c138f56d5f7ae8be4b',
  name: '20.9-alpine',
  repo: 'library/node',
  full_size: 47634327,  // Size in bytes
  last_updated: '2023-11-16T13:32:12.440+05:30',
  // ... more fields
}
```

### Total Dummy Tags: 8 tags

- **library/node**: 4 tags
  - 20.9-alpine
  - 21.1.0-slim
  - 21.1.0-bullseye-slim
  - 21.1.0-bullseye

- **library/python**: 3 tags
  - 3.11-slim
  - 3.11-bullseye
  - 3.10-slim

- **library/postgres**: 2 tags
  - 18-alpine
  - 18-bullseye

## Features

- ✅ Filter tags by repository
- ✅ Search tags by name
- ✅ Sort by date (newest first) or name (A-Z)
- ✅ Display: repo, tag name, digest, size, last updated
- ✅ Responsive design (desktop, tablet, mobile)
- ✅ Error handling with fallback to dummy data
- ✅ Easy switch between mock and real API

## API Service

The `apiService` provides a clean interface:

```javascript
import { apiService } from './api'

// Get all repositories
await apiService.getRepos()

// Get all tags
await apiService.getTags()

// Get tags for a specific repository
await apiService.getTagsByRepo('library/python')

// Search tags by name
await apiService.searchTags('slim')

// Get tags with custom options
await apiService.getTags({ 
  repo: 'library/node',
  tag_name: 'alpine',
  sort_by: 'name'
})
```

## Backend API Endpoints

When using real API, make sure your backend provides:

### GET /repos
Returns list of unique repository names

**Response:**
```json
["library/node", "library/python", "library/postgres"]
```

### GET /tags
Returns list of tags with optional filtering

**Query Parameters:**
- `repo` - Filter by repository
- `tag_name` - Filter by tag name (substring match)
- `sort_by` - Sort by 'date' or 'name'

**Response:**
```json
[
  {
    "id": 536611356,
    "name": "20.9-alpine",
    "digest": "sha256:cb2301...",
    "repo": "library/node",
    "last_updated": "2023-11-16T13:32:12.440+05:30",
    "full_size": 47634327
  }
]
```

## Development

### Run with mock data and HMR:
```bash
npm run dev
```

### Build for production:
```bash
npm run build
```

### Preview build:
```bash
npm run preview
```

### Lint code:
```bash
npm run lint
```

## Switching API Modes

The easiest way to switch between mock and real API without changing code is to create an environment file:

Create `.env.local`:
```
VITE_USE_MOCK_API=true
```

Then update [src/api/config.js](src/api/config.js):
```javascript
export const API_CONFIG = {
  USE_MOCK_API: import.meta.env.VITE_USE_MOCK_API === 'false' ? false : true,
  // ...
}
```

## Troubleshooting

### "Failed to fetch data" error

If you see this error in demo mode, check:
1. Browser console for detailed error messages
2. The mock API service is properly configured

If using real API:
1. Ensure backend is running at `http://localhost:8000`
2. Check CORS is enabled on backend
3. Verify API endpoints return correct data

### No tags displayed

1. Check the dummy data is loaded (demo mode)
2. Verify repository filter isn't too restrictive
3. Check browser console for errors

### Slow performance

- Demo mode includes artificial 400ms delay to simulate network
- Real API performance depends on backend and database

## Dependencies

- **react**: ^19.2.4
- **react-dom**: ^19.2.4  
- **axios**: ^1.6.0

Development:
- Vite
- ESLint
- React plugins
