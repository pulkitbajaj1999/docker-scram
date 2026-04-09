# Docker Tags Dashboard - Complete Setup

## ✅ What's Been Implemented

### 1. Frontend with Dummy Data
- **Framework**: React 19 + Vite
- **HTTP Client**: Axios
- **State Management**: React Hooks (useState, useEffect, useCallback)
- **8 Dummy Tags** based on your PostgreSQL sample data
- **3 Demo Repositories**: node, python, postgres
- **Demo Mode**: Displays "Demo Mode" badge when using mock data

### 2. Modular API Architecture
- **src/api/config.js** - Configuration file to toggle mock/real API
- **src/api/mockApi.js** - Mock API with dummy data and filtering logic
- **src/api/index.js** - Main API service using axios or mock
- **Easy switching** - Change one boolean to switch between demo and production

### 3. Dashboard Features
✅ Repository dropdown filter  
✅ Tag name search (substring matching)  
✅ Sort by date (newest first) or name (A-Z)  
✅ Display: Repository, Tag Name, Digest, Size (formatted), Last Updated  
✅ Results counter and total tags counter  
✅ Error handling with fallback to dummy data  
✅ Loading states and empty states  
✅ Responsive design (mobile, tablet, desktop)  

## 🚀 Quick Start

### Running with Dummy Data (No Backend Required!)

```bash
# Terminal 1: Frontend
cd frontend
npm install          # Install dependencies once
npm run dev         # Start dev server at http://localhost:5173
```

The dashboard will load immediately with 8 dummy tags from the sample PostgreSQL data.

### Running with Real Backend API

```bash
# Terminal 1: Backend
cd backend
source venv/bin/activate
python -m uvicorn main:app --reload

# Terminal 2: Frontend
cd frontend
npm install
npm run dev
```

Then update `frontend/src/api/config.js`:
```javascript
export const API_CONFIG = {
  USE_MOCK_API: false,  // Switch to real API
}
```

## 📊 Dummy Data Breakdown

### 8 Total Tags Across 3 Repositories

**library/node** (4 tags)
| Tag | Digest | Size | Updated |
|-----|--------|------|---------|
| 20.9-alpine | sha256:cb23... | 47.6 MB | Nov 16, 2023 |
| 21.1.0-slim | sha256:cba2... | 81.9 MB | - |
| 21.1.0-bullseye-slim | sha256:2c24... | 84.3 MB | - |
| 21.1.0-bullseye | sha256:3787... | 374.2 MB | - |

**library/python** (3 tags)
| Tag | Digest | Size | Updated |
|-----|--------|------|---------|
| 3.11-slim | sha256:abcd... | 50.2 MB | Apr 8, 2026 |
| 3.11-bullseye | sha256:1234... | 120.5 MB | Apr 7, 2026 |
| 3.10-slim | sha256:fedc... | 48.9 MB | Apr 6, 2026 |

**library/postgres** (2 tags)
| Tag | Digest | Size | Updated |
|-----|--------|------|---------|
| 18-alpine | sha256:9876... | 35.8 MB | Apr 4, 2026 |
| 18-bullseye | sha256:aabc... | 89.2 MB | Apr 3, 2026 |

## 🔄 Switching Between Demo and Production

### Option 1: Edit config file
Edit `frontend/src/api/config.js`:
```javascript
export const API_CONFIG = {
  USE_MOCK_API: true,   // Demo mode (dummy data)
  // or
  USE_MOCK_API: false,  // Production mode (real API)
}
```

### Option 2: Environment variable
Create `frontend/.env.local`:
```
VITE_USE_MOCK_API=true
```

Update `frontend/src/api/config.js`:
```javascript
export const API_CONFIG = {
  USE_MOCK_API: import.meta.env.VITE_USE_MOCK_API === 'false' ? false : true,
}
```

## 📁 Project Structure

```
frontend/
├── src/
│   ├── api/
│   │   ├── config.js         # Configuration
│   │   ├── mockApi.js        # Mock API with 8 dummy tags
│   │   └── index.js          # Main API service
│   ├── App.jsx               # Main dashboard component
│   ├── App.css               # Dashboard styling
│   ├── main.jsx
│   └── index.css
├── package.json              # Dependencies including axios
├── SETUP.md                  # Detailed frontend setup
└── vite.config.js

backend/
├── main.py                   # FastAPI with new endpoints
└── requirements.txt

DASHBOARD_SETUP.md             # Initial implementation docs
```

## 🛠 API Service Usage

```javascript
import { apiService } from './api'

// Fetch all repositories
const repos = await apiService.getRepos()
// Returns: ['library/node', 'library/python', 'library/postgres']

// Fetch all tags
const tags = await apiService.getTags()
// Returns: [{ id, name, digest, repo, full_size, ... }]

// Fetch tags for specific repo
const nodeTags = await apiService.getTagsByRepo('library/node')

// Search tags
const alpineTags = await apiService.searchTags('alpine')

// Custom filtering
const filtered = await apiService.getTags({
  repo: 'library/python',
  tag_name: '3.11',
  sort_by: 'name'
})
```

## 🧪 Testing Filters with Dummy Data

### Test Repository Filter
1. Open dashboard
2. Select "library/python" from dropdown
3. Should see only 3 Python tags

### Test Tag Name Search
1. Type "slim" in search box
2. Should see 3 tags: python slim, postgres alpine (no matches)
3. Clear search - all 8 tags appear

### Test Sorting
1. Click "Sort By" dropdown
2. Change to "Name (A-Z)"
3. Tags reorder alphabetically
4. Change back to "Date (Newest First)"
5. Tags reorder by date

### Test Combined Filters
1. Select repo: library/node
2. Search: "bullseye"
3. Should see 2 tags (bullseye and bullseye-slim)

## 📝 Backend API Endpoints

When you want to use real data, make sure backend provides:

```
GET http://localhost:8000/repos
→ ["library/node", "library/python", "library/postgres"]

GET http://localhost:8000/tags
→ [{ id, name, digest, repo, full_size, last_updated, ... }]

GET http://localhost:8000/tags?repo=library/node
→ [filtered tags]

GET http://localhost:8000/tags?tag_name=slim
→ [tags matching "slim"]

GET http://localhost:8000/tags?sort_by=name
→ [tags sorted A-Z]
```

## 🎨 UI Components

- **Header**: Purple gradient with app title
- **Filter Panel**: Sticky sidebar with dropdowns and search
- **Tags Table**: Responsive table with all tag info
- **States**: Loading spinner, error message, empty state
- **Responsive**: Works on 320px mobile to 1400px+ desktop

## 🔧 Dependencies

### Production
- `react`: ^19.2.4
- `react-dom`: ^19.2.4
- `axios`: ^1.6.0

### Development  
- `vite`: ^8.0.4
- `@vitejs/plugin-react`: ^6.0.1
- `eslint`: ^9.39.4
- And other dev tools

## 📦 Install & Run

```bash
# One time setup
cd frontend
npm install

# Development server
npm run dev
# Open http://localhost:5173

# Build for production
npm run build

# Preview production build
npm run preview
```

## 🐛 Troubleshooting

**Q: Getting "Failed to fetch" error?**
- Check browser console for detailed error
- In demo mode, API is mocked so this shouldn't happen
- In production mode, ensure backend is running

**Q: No tags showing?**
- Verify API_CONFIG.USE_MOCK_API setting
- Check if repository filter is too restrictive
- Open browser DevTools console for errors

**Q: How to add more dummy data?**
- Edit `frontend/src/api/mockApi.js`
- Add entries to `DUMMY_TAGS` array
- Add repos to `DUMMY_REPOS` array

**Q: How to switch to real API?**
- Change `USE_MOCK_API: false` in `frontend/src/api/config.js`
- Ensure backend is running at `http://localhost:8000`

## 📚 File Reference

- **[frontend/SETUP.md](frontend/SETUP.md)** - Detailed frontend setup
- **[DASHBOARD_SETUP.md](DASHBOARD_SETUP.md)** - Initial dashboard implementation
- **[backend/main.py](backend/main.py)** - Backend API with endpoints
- **[frontend/src/App.jsx](frontend/src/App.jsx)** - Main React component
- **[frontend/src/api/config.js](frontend/src/api/config.js)** - Toggle mock/real
- **[frontend/src/api/mockApi.js](frontend/src/api/mockApi.js)** - Dummy data

## ✨ Next Steps

1. **Start with demo**: Run `npm run dev` with dummy data
2. **Test filters**: Try different combinations
3. **Populate real data**: Sync repos using `/sync-repo` endpoint
4. **Switch to real API**: Change `USE_MOCK_API: false`
5. **Deploy**: Build and serve production bundle

---

**Status**: ✅ Ready to use  
**Frontend**: React 19 + Vite  
**API Client**: Axios  
**Dummy Data**: 8 tags from PostgreSQL sample  
**Demo Mode**: Fully functional without backend  
