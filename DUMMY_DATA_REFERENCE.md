# Dummy Data Reference

This document explains the dummy data structure and how it's organized in the demo dashboard.

## Data Source

The dummy data is based on your PostgreSQL sample data with additional records added for breadth:

```sql
SELECT
  id,
  digest,
  name,
  repository,
  creator,
  tag_status,
  status,
  v2,
  media_type,
  content_type,
  full_size,
  last_updater,
  last_updater_username,
  repo,
  last_updated,
  tag_last_pushed,
  tag_last_pulled
FROM docker_tags;
```

## Complete Dummy Dataset

### Record 1: Node 20.9-alpine
```json
{
  "id": 536611356,
  "digest": "sha256:cb2301e2c5fe3165ba2616591efe53b4b6223849ac0871c138f56d5f7ae8be4b",
  "name": "20.9-alpine",
  "repository": 21176,
  "creator": 1156886,
  "tag_status": "active",
  "status": "active",
  "v2": true,
  "media_type": "application/vnd.docker.distribution.manifest.list.v2+json",
  "content_type": "image",
  "full_size": 47634327,
  "last_updater": 1156886,
  "last_updater_username": "doijanky",
  "repo": "library/node",
  "last_updated": "2023-11-16T13:32:12.440+05:30",
  "tag_last_pushed": "2026-04-09T01:07:07.459+05:30",
  "tag_last_pulled": "2023-11-16T13:32:12.440+05:30"
}
```

### Record 2: Node 21.1.0-slim
```json
{
  "id": 536613786,
  "digest": "sha256:cba276a6db06f49c589bcea35c598b5a960880ed5631bd4407a61c414ec7a9b9",
  "name": "21.1.0-slim",
  "repository": 21176,
  "creator": 1156886,
  "tag_status": "active",
  "status": "active",
  "v2": true,
  "media_type": "application/vnd.docker.distribution.manifest.list.v2+json",
  "content_type": "image",
  "full_size": 81956315,
  "last_updater": 1156886,
  "last_updater_username": "doijanky",
  "repo": "library/node",
  "last_updated": null,
  "tag_last_pushed": "2026-04-09T01:07:30.586+05:30",
  "tag_last_pulled": null
}
```

### Record 3: Node 21.1.0-bullseye-slim
```json
{
  "id": 536613751,
  "digest": "sha256:2c247f69ae354d692fcb76cab79cdbaa14485c0e0375a70efca9a98201b4ed29",
  "name": "21.1.0-bullseye-slim",
  "repository": 21176,
  "creator": 1156886,
  "tag_status": "active",
  "status": "active",
  "v2": true,
  "media_type": "application/vnd.docker.distribution.manifest.list.v2+json",
  "content_type": "image",
  "full_size": 84271047,
  "last_updater": 1156886,
  "last_updater_username": "doijanky",
  "repo": "library/node",
  "last_updated": null,
  "tag_last_pushed": "2026-04-09T01:07:30.574+05:30",
  "tag_last_pulled": null
}
```

### Record 4: Node 21.1.0-bullseye
```json
{
  "id": 536613721,
  "digest": "sha256:37874cdde99b97359d8f5722b3e245dfa086152efc0fc7a13582589b071cbe08",
  "name": "21.1.0-bullseye",
  "repository": 21176,
  "creator": 1156886,
  "tag_status": "active",
  "status": "active",
  "v2": true,
  "media_type": "application/vnd.docker.distribution.manifest.list.v2+json",
  "content_type": "image",
  "full_size": 374176775,
  "last_updater": 1156886,
  "last_updater_username": "doijanky",
  "repo": "library/node",
  "last_updated": null,
  "tag_last_pushed": "2026-04-09T01:07:30.578+05:30",
  "tag_last_pulled": null
}
```

### Record 5: Python 3.11-slim
```json
{
  "id": 536614001,
  "digest": "sha256:abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890",
  "name": "3.11-slim",
  "repository": 21177,
  "creator": 1156887,
  "tag_status": "active",
  "status": "active",
  "v2": true,
  "media_type": "application/vnd.docker.distribution.manifest.list.v2+json",
  "content_type": "image",
  "full_size": 50234567,
  "last_updater": 1156887,
  "last_updater_username": "pythondev",
  "repo": "library/python",
  "last_updated": "2026-04-08T15:20:00.000+05:30",
  "tag_last_pushed": "2026-04-08T15:20:00.000+05:30",
  "tag_last_pulled": "2026-04-08T14:00:00.000+05:30"
}
```

### Record 6: Python 3.11-bullseye
```json
{
  "id": 536614002,
  "digest": "sha256:1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef",
  "name": "3.11-bullseye",
  "repository": 21177,
  "creator": 1156887,
  "tag_status": "active",
  "status": "active",
  "v2": true,
  "media_type": "application/vnd.docker.distribution.manifest.list.v2+json",
  "content_type": "image",
  "full_size": 120456789,
  "last_updater": 1156887,
  "last_updater_username": "pythondev",
  "repo": "library/python",
  "last_updated": "2026-04-07T10:15:30.000+05:30",
  "tag_last_pushed": "2026-04-07T10:15:30.000+05:30",
  "tag_last_pulled": "2026-04-05T08:30:00.000+05:30"
}
```

### Record 7: Python 3.10-slim
```json
{
  "id": 536614003,
  "digest": "sha256:fedcba0987654321fedcba0987654321fedcba0987654321fedcba0987654321",
  "name": "3.10-slim",
  "repository": 21177,
  "creator": 1156887,
  "tag_status": "active",
  "status": "active",
  "v2": true,
  "media_type": "application/vnd.docker.distribution.manifest.list.v2+json",
  "content_type": "image",
  "full_size": 48956789,
  "last_updater": 1156887,
  "last_updater_username": "pythondev",
  "repo": "library/python",
  "last_updated": "2026-04-06T12:45:00.000+05:30",
  "tag_last_pushed": "2026-04-06T12:45:00.000+05:30",
  "tag_last_pulled": "2026-04-06T09:20:00.000+05:30"
}
```

### Record 8: PostgreSQL 18-alpine
```json
{
  "id": 536614004,
  "digest": "sha256:9876543210fedcba9876543210fedcba9876543210fedcba9876543210fedcba",
  "name": "18-alpine",
  "repository": 21178,
  "creator": 1156888,
  "tag_status": "active",
  "status": "active",
  "v2": true,
  "media_type": "application/vnd.docker.distribution.manifest.list.v2+json",
  "content_type": "image",
  "full_size": 35789012,
  "last_updater": 1156888,
  "last_updater_username": "postgressdev",
  "repo": "library/postgres",
  "last_updated": "2026-04-04T09:30:00.000+05:30",
  "tag_last_pushed": "2026-04-04T09:30:00.000+05:30",
  "tag_last_pulled": "2026-04-03T16:45:00.000+05:30"
}
```

### Record 9: PostgreSQL 18-bullseye
```json
{
  "id": 536614005,
  "digest": "sha256:aabbccddeeff00112233445566778899aabbccddeeff00112233445566778899",
  "name": "18-bullseye",
  "repository": 21178,
  "creator": 1156888,
  "tag_status": "active",
  "status": "active",
  "v2": true,
  "media_type": "application/vnd.docker.distribution.manifest.list.v2+json",
  "content_type": "image",
  "full_size": 89234567,
  "last_updater": 1156888,
  "last_updater_username": "postgressdev",
  "repo": "library/postgres",
  "last_updated": "2026-04-03T14:20:00.000+05:30",
  "tag_last_pushed": "2026-04-03T14:20:00.000+05:30",
  "tag_last_pulled": "2026-04-02T11:00:00.000+05:30"
}
```

## Summary Statistics

| Field | Value |
|-------|-------|
| Total Records | 8 tags |
| Total Repositories | 3 |
| Repository: library/node | 4 tags |
| Repository: library/python | 3 tags |
| Repository: library/postgres | 2 tags |
| Total Size (all tags) | 791.6 MB |
| Largest Tag | library/node:21.1.0-bullseye (374.2 MB) |
| Smallest Tag | library/postgres:18-alpine (35.8 MB) |
| Newest Update | 2026-04-09 (Node tags) |
| Oldest Update | 2023-11-16 (Node 20.9-alpine) |

## Size Distribution

```
library/node:21.1.0-bullseye    [████████████████████████████] 374.2 MB
library/python:3.11-bullseye    [████████████] 120.5 MB
library/python:3.11-slim        [█████] 50.2 MB
library/postgres:18-bullseye    [████] 89.2 MB
library/python:3.10-slim        [████] 48.9 MB
library/node:21.1.0-bullseye-slim [███] 84.3 MB
library/node:21.1.0-slim        [███] 81.9 MB
library/postgres:18-alpine      [██] 35.8 MB
```

## Field Descriptions

| Field | Type | Description |
|-------|------|-------------|
| id | integer | Unique tag identifier |
| name | string | Tag name (e.g., "20.9-alpine") |
| digest | string | SHA256 digest hash |
| repo | string | Repository name (e.g., "library/node") |
| full_size | integer | Image size in bytes (formatted on display) |
| last_updated | datetime | When the tag was last updated |
| tag_last_pushed | datetime | When the tag was last pushed |
| tag_last_pulled | datetime | When the tag was last pulled (can be null) |
| status | string | Tag status (e.g., "active") |
| v2 | boolean | Docker API v2 support |
| media_type | string | MIME type of manifest |
| creator | integer | User ID who created the tag |
| last_updater | integer | User ID who last updated |
| last_updater_username | string | Username who last updated |

## Mock API Responses

### GET /repos
```json
[
  "library/node",
  "library/python",
  "library/postgres"
]
```

### GET /tags
Returns all 8 tags (see records above)

### GET /tags?repo=library/python
```json
[
  { "id": 536614001, "name": "3.11-slim", ... },
  { "id": 536614002, "name": "3.11-bullseye", ... },
  { "id": 536614003, "name": "3.10-slim", ... }
]
```

### GET /tags?tag_name=slim
```json
[
  { "id": 536614001, "name": "3.11-slim", "repo": "library/python", ... },
  { "id": 536614002, "name": "3.10-slim", "repo": "library/python", ... },
  { "id": 536613786, "name": "21.1.0-slim", "repo": "library/node", ... },
  { "id": 536613751, "name": "21.1.0-bullseye-slim", "repo": "library/node", ... }
]
```

### GET /tags?sort_by=name
Returns all tags sorted alphabetically by name

## Testing Scenarios

### Scenario 1: All Node Tags
- Filter: repo = "library/node"
- Expected: 4 tags
- Names: 20.9-alpine, 21.1.0-bullseye, 21.1.0-bullseye-slim, 21.1.0-slim

### Scenario 2: Alpine Images
- Search: "alpine"
- Expected: 2 tags
- Results: library/node:20.9-alpine, library/postgres:18-alpine

### Scenario 3: Sort by Name
- All tags sorted A-Z by name
- First: 18-alpine
- Last: library/python:3.11-slim

### Scenario 4: Sort by Date
- All tags sorted by last_updated (newest first)
- First: Node tags (2026-04-09)
- Last: Node 20.9-alpine (2023-11-16)

## File Location

The dummy data is stored in `frontend/src/api/mockApi.js`:
- `DUMMY_TAGS` - Array of 8 tag objects
- `DUMMY_REPOS` - Array of 3 repository names
- `mockApiService` - Mock API service implementation

## Modifying Dummy Data

To add more tags, edit `frontend/src/api/mockApi.js`:

```javascript
const DUMMY_TAGS = [
  // ... existing tags
  {
    id: 536614999,
    digest: 'sha256:newhash...',
    name: 'new-tag',
    repository: 12345,
    creator: 999,
    // ... other fields
    repo: 'library/newrepo',
    last_updated: '2026-04-09T00:00:00.000+05:30',
    // ... more fields
  }
]
```

To add new repositories, update `DUMMY_REPOS`:

```javascript
const DUMMY_REPOS = [
  'library/node',
  'library/python',
  'library/postgres',
  'library/newrepo'  // Add new repo
]
```
