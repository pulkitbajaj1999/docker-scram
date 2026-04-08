# API Documentation

## Base URL

```
http://localhost:8000
```

---

## Endpoints

### `POST /sync-repo`

Fetches all tags (and their images) for a Docker Hub repository and upserts them into the local database. A `SyncJob` tracking record is created for every call.

#### Request Body

```json
{
  "repository": "nginx",
  "namespace": "library",
  "max_records": 500,
  "sync_all": false
}
```

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `repository` | `string` | Yes | — | Docker Hub repository name (e.g. `nginx`, `postgres`) |
| `namespace` | `string` | No | `"library"` | Docker Hub namespace / organisation. Use `"library"` for official images |
| `max_records` | `integer \| null` | No | `null` | Stop after syncing this many tag records. The current page is always completed before stopping. Omit or set to `null` to sync everything |
| `sync_all` | `boolean` | No | `false` | When `false` (default), syncing stops as soon as a tag is found whose `last_updated` is not newer than the most recent record already stored. Set to `true` to force a full resync regardless |

#### Successful Response `200 OK`

```json
{
  "request_id": "662ea93a-ae55-4f95-a2e6-34bacfccadd2",
  "status": "success",
  "pages_processed": 4,
  "total_records": 382
}
```

| Field | Description |
|---|---|
| `request_id` | UUID generated for this call. Use it to look up the job in the `sync_jobs` table |
| `status` | Always `"success"` when the HTTP response is 200 |
| `pages_processed` | Number of Docker Hub pages fetched |
| `total_records` | Number of tag records upserted |

#### Error Response `500 Internal Server Error`

Returned when an unrecoverable error occurs (e.g. database failure). The `sync_jobs` row will have `status = "failed"` and the `error` column will contain the message.

---

## Environment Variables

Configure these in a `.env` file at the project root (see `.env.example`).

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | **Yes** | SQLAlchemy async URL for the application database. Format: `postgresql+asyncpg://user:pass@host:port/dbname` |
| `ADMIN_DATABASE_URL` | No | Plain asyncpg URL pointing to the PostgreSQL superuser DB (e.g. `postgres`). When present, startup auto-creates the application database if it is missing. When absent, startup verifies the application database is reachable and stops the server if it is not |
| `DOCKER_HUB_TAGS_URL` | No | URL template for the Docker Hub tags API. Defaults to `https://hub.docker.com/v2/namespaces/{namespace}/repositories/{repository}/tags`. `{namespace}` and `{repository}` are substituted from the request body at runtime |

---

## Database Tables

### `docker_tags`
Stores one row per Docker Hub tag. Upserted on conflict with the tag `id`.

| Column | Type | Notes |
|---|---|---|
| `id` | `integer` PK | Docker Hub tag ID |
| `digest` | `varchar(255)` nullable | Tag manifest digest |
| `name` | `varchar(255)` | Tag name (e.g. `latest`) |
| `repo` | `varchar(255)` | Populated from the `repository`/`namespace` fields of the request |
| `repository` | `integer` | Docker Hub internal repository ID |
| `tag_status` | `varchar(50)` | |
| `status` | `varchar(50)` | |
| `v2` | `boolean` | |
| `media_type` | `varchar(255)` | |
| `content_type` | `varchar(100)` | |
| `full_size` | `bigint` | |
| `last_updater` | `integer` | |
| `last_updater_username` | `varchar(255)` | |
| `last_updated` | `timestamptz` | |
| `tag_last_pulled` | `timestamptz` | |
| `tag_last_pushed` | `timestamptz` | |

### `docker_images`
Stores one row per platform image within a tag. All existing rows for a tag are deleted and re-inserted on every sync.

| Column | Type | Notes |
|---|---|---|
| `id` | `integer` PK autoincrement | |
| `tag_id` | `integer` FK → `docker_tags.id` | |
| `digest` | `varchar(255)` nullable | |
| `architecture` | `varchar(50)` | e.g. `amd64`, `arm64` |
| `os` | `varchar(50)` | |
| `variant` | `varchar(50)` | |
| `size` | `bigint` | |
| `status` | `varchar(50)` | |
| `last_pulled` | `timestamptz` | |
| `last_pushed` | `timestamptz` | |

### `sync_jobs`
Created at the start of every `/sync-repo` call. Updated after each page and on completion or failure.

| Column | Type | Notes |
|---|---|---|
| `request_id` | `varchar(36)` PK | UUID generated per API call |
| `repo` | `varchar(255)` | `namespace/repository` or just `repository` for library images |
| `status` | `varchar(50)` | `running` → `completed` or `failed` |
| `records_processed` | `integer` | Running count of tags upserted |
| `pages_processed` | `integer` | Running count of pages fetched |
| `error` | `varchar(1000)` nullable | Exception message on failure |
| `created_at` | `timestamptz` | |
| `updated_at` | `timestamptz` nullable | Updated after every page |
