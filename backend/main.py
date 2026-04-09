import asyncio
import os
import sys
import uuid
import httpx
from typing import List, Optional
from datetime import datetime
import asyncpg
from dotenv import load_dotenv
from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship
from sqlalchemy import ForeignKey, select, delete, BigInteger, DateTime, String, Boolean, text, UniqueConstraint
from sqlalchemy.dialects.postgresql import insert as pg_insert
from pydantic import BaseModel, ConfigDict
import re

# --- CONFIGURATION ---
load_dotenv()

DATABASE_URL = os.environ["DATABASE_URL"]
ADMIN_DATABASE_URL = os.getenv("ADMIN_DATABASE_URL")  # optional
DOCKER_HUB_TAGS_URL: str = os.getenv(
    "DOCKER_HUB_TAGS_URL",
    "https://hub.docker.com/v2/namespaces/{namespace}/repositories/{repository}/tags",
)

# Note: The function is create_async_engine, NOT create_async_session
engine = create_async_engine(DATABASE_URL)
AsyncSessionLocal = async_sessionmaker(
    bind=engine, 
    class_=AsyncSession, 
    expire_on_commit=False
)

class Base(DeclarativeBase):
    pass

# --- SQLALCHEMY MODELS (Postgres Schema) ---

class DockerTag(Base):
    __tablename__ = "docker_tags"
    
    # Non-Nullable (Mandatory)
    id: Mapped[int] = mapped_column(primary_key=True)
    digest: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    
    # Nullable (Optional)
    name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    repository: Mapped[Optional[int]] = mapped_column(nullable=True)
    creator: Mapped[Optional[int]] = mapped_column(nullable=True)
    tag_status: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    status: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    v2: Mapped[Optional[bool]] = mapped_column(Boolean, nullable=True)
    media_type: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    content_type: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    full_size: Mapped[Optional[int]] = mapped_column(BigInteger, nullable=True)
    last_updater: Mapped[Optional[int]] = mapped_column(nullable=True)
    last_updater_username: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    repo: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    
    # Timestamps (Optional)
    last_updated: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    tag_last_pulled: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    tag_last_pushed: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)

    images: Mapped[List["DockerImage"]] = relationship(
        back_populates="tag", cascade="all, delete-orphan", lazy="selectin"
    )

class DockerImage(Base):
    __tablename__ = "docker_images"
    
    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    tag_id: Mapped[int] = mapped_column(ForeignKey("docker_tags.id"))
    digest: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    
    # Nullable (Optional)
    architecture: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    features: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    variant: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    os: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    os_features: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    os_version: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    size: Mapped[Optional[int]] = mapped_column(BigInteger, nullable=True)
    status: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    
    last_pulled: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    last_pushed: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    
    tag: Mapped["DockerTag"] = relationship(back_populates="images")

class SyncJob(Base):
    __tablename__ = "sync_jobs"

    request_id: Mapped[str] = mapped_column(String(36), primary_key=True)
    repo: Mapped[str] = mapped_column(String(255))
    status: Mapped[str] = mapped_column(String(50))          # running / completed / failed
    records_processed: Mapped[int] = mapped_column(default=0)
    pages_processed: Mapped[int] = mapped_column(default=0)
    error: Mapped[Optional[str]] = mapped_column(String(1000), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    updated_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)

# --- UTILITY: DATE PARSER ---
def parse_docker_date(date_str: str) -> datetime:
    if not date_str:
        return None
    
    # 1. Handle the 'Z' suffix (Zulu/UTC)
    date_str = date_str.replace("Z", "+00:00")
    
    # 2. Fix sub-second precision (Docker often sends 9 digits, Python wants 6 max)
    # This regex looks for the dot and the first 6 digits following it, 
    # then ignores any extra digits before the '+' or '-' timezone offset.
    date_str = re.sub(r"(\.\d{6})\d+", r"\1", date_str)
    
    try:
        return datetime.fromisoformat(date_str)
    except ValueError:
        # Fallback if the format is still slightly off
        return None

# --- FASTAPI LOGIC ---
app = FastAPI()

async def get_db():
    async with AsyncSessionLocal() as session:
        yield session

async def create_database_if_not_exists():
    if ADMIN_DATABASE_URL:
        # Admin URL available: connect to the superuser DB and auto-create if missing
        conn = await asyncpg.connect(ADMIN_DATABASE_URL)
        try:
            db_name = DATABASE_URL.rsplit("/", 1)[-1].split("?")[0]
            exists = await conn.fetchval(
                "SELECT 1 FROM pg_database WHERE datname = $1", db_name
            )
            if not exists:
                await conn.execute(f'CREATE DATABASE "{db_name}"')
                print(f"Database '{db_name}' created successfully.")
            else:
                print(f"Database '{db_name}' already exists.")
        finally:
            await conn.close()
    else:
        # No admin URL: verify the target DB is reachable; stop server if not
        try:
            conn = await asyncpg.connect(DATABASE_URL.replace("+asyncpg", ""))
            await conn.close()
            print("Database connection verified.")
        except Exception as e:
            print(f"ERROR: Cannot connect to database: {e}")
            sys.exit(1)


async def fetch_docker_page(client: httpx.AsyncClient, url: str, page: int, page_size: int):
    """Fetches a specific page from the external API."""
    params = {"page": page, "page_size": page_size }
    response = await client.get(url, params=params)
    
    # If we hit a 404 or error, we assume no more pages exist
    if response.status_code != 200:
        return None
        
    return response.json()

async def fetch_docker_page_with_retry(client: httpx.AsyncClient, url: str, page: int, page_size: int=100, max_retries: int = 2):
    """Fetches a page. Retries after 30s on 429 rate-limit (unlimited). Retries up to max_retries times on other errors."""
    params = {"page": page, "page_size": page_size}
    attempt = 0

    while attempt < max_retries:
        try:
            response = await client.get(url, params=params, timeout=30.0)

            if response.status_code == 429:
                print(f"Rate limited on page {page}. Retrying in 30 seconds...")
                await asyncio.sleep(30)
                continue  # does NOT count as a failed attempt

            response.raise_for_status()
            return response.json()

        except (httpx.RequestError, httpx.HTTPStatusError) as e:
            attempt += 1
            if attempt >= max_retries:
                print(f"Failed to fetch page {page} after {max_retries} attempts. Error: {e}")
                return None
            print(f"Error fetching page {page} (Attempt {attempt}). Retrying in 10 seconds...")
            await asyncio.sleep(10)

        except Exception as e:
            attempt += 1
            print(f"An unexpected error occurred: {type(e).__name__}: {e}")
            if attempt >= max_retries:
                return None
            await asyncio.sleep(10)

    return None

async def upsert_tag(db: AsyncSession, item: dict, repo: str | None = None) -> None:
    """Upserts a DockerTag and its images, merging on digest."""
    tag_data = {
        "id": item.get("id"),
        "digest": item.get("digest"),
        "name": item.get("name"),
        "repository": item.get("repository"),
        "creator": item.get("creator"),
        "tag_status": item.get("tag_status"),
        "status": item.get("status"),
        "v2": item.get("v2"),
        "media_type": item.get("media_type"),
        "content_type": item.get("content_type"),
        "full_size": item.get("full_size"),
        "last_updater": item.get("last_updater"),
        "last_updater_username": item.get("last_updater_username"),
        "repo": repo,
        "last_updated": parse_docker_date(item.get("last_updated")),
        "tag_last_pulled": parse_docker_date(item.get("tag_last_pulled")),
        "tag_last_pushed": parse_docker_date(item.get("tag_last_pushed")),
    }
    tag_stmt = pg_insert(DockerTag).values(tag_data)
    tag_stmt = tag_stmt.on_conflict_do_update(
        index_elements=["id"],
        set_={k: tag_stmt.excluded[k] for k in tag_data if k != "id"},
    )
    await db.execute(tag_stmt)

    tag_id = item.get("id")
    # Delete existing images for this tag, then re-insert the full current set.
    # digest is not unique across images (even within a tag), so replace is safer.
    await db.execute(delete(DockerImage).where(DockerImage.tag_id == tag_id))
    for img in item.get("images", []):
        img_obj = DockerImage(
            tag_id=tag_id,
            digest=img.get("digest"),
            architecture=img.get("architecture"),
            features=img.get("features"),
            variant=img.get("variant"),
            os=img.get("os"),
            os_features=img.get("os_features"),
            os_version=img.get("os_version"),
            size=img.get("size"),
            status=img.get("status"),
            last_pulled=parse_docker_date(img.get("last_pulled")),
            last_pushed=parse_docker_date(img.get("last_pushed")),
        )
        db.add(img_obj)

# --- MODIFIED STARTUP LOGIC ---
@app.on_event("startup")
async def startup():
    # 1. Ensure the DB exists on the server
    await create_database_if_not_exists()
    
    # 2. Create the tables (DockerTag, DockerImage) inside that DB
    async with engine.begin() as conn:
        # This reads your SQLAlchemy models and generates the SQL
        await conn.run_sync(Base.metadata.create_all)
    print("SQLAlchemy tables verified/created.")


class SyncRequest(BaseModel):
    repository: str
    namespace: str = 'library'
    max_records: int | None = None
    sync_all: bool = False

@app.post("/sync")
async def sync_all_docker_pages(
    payload: SyncRequest,
    db: AsyncSession = Depends(get_db)
):
    request_id = str(uuid.uuid4())
    page = 1
    total_synced = 0
    page_size = 100
    external_url = DOCKER_HUB_TAGS_URL.format(
        namespace=payload.namespace, repository=payload.repository
    )

    # Create and persist the tracking job immediately
    if payload.namespace == 'library':
        repo = payload.repository
    else:
        repo = f"{payload.namespace}/{payload.repository}"

    job = SyncJob(
        request_id=request_id,
        repo=repo,
        status="running",
        records_processed=0,
        pages_processed=0,
        created_at=datetime.utcnow(),
    )
    db.add(job)
    await db.commit()

    # Fetch the most recent last_updated already stored in the DB for this repo
    db_result = await db.execute(
        select(DockerTag.last_updated)
        .where(DockerTag.last_updated.isnot(None))
        .order_by(DockerTag.last_updated.desc())
        .limit(1)
    )
    db_latest: Optional[datetime] = db_result.scalar_one_or_none()
    print(f"DB latest last_updated: {db_latest}")

    FAKE_HEADERS = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "application/json, text/plain, */*",
        "Accept-Language": "en-US,en;q=0.9"
    }

    try:
        async with httpx.AsyncClient(headers=FAKE_HEADERS) as client:
            while True:
                print(f"Fetching page {page}...")
                result = await fetch_docker_page_with_retry(client, external_url, page, page_size)

                if not result:
                    print("No result returned. Stopping.")
                    break

                data = result.get('results', [])

                if not data:
                    print("No more data found. Stopping crawl.")
                    break

                reached_existing = False
                for item in data:
                    item_last_updated = parse_docker_date(item.get("last_updated"))

                    # Docker Hub returns tags newest-first. Once we encounter a tag
                    # whose last_updated is not newer than what we already have stored,
                    # all subsequent items (and pages) are already synced.
                    if db_latest and item_last_updated and item_last_updated <= db_latest:
                        reached_existing = True
                        # continue  # skip this item; still upsert any newer siblings on same page

                    await upsert_tag(db, item, repo)
                    total_synced += 1

                # Update job progress and commit all changes for this page together
                job.records_processed = total_synced
                job.pages_processed = page
                job.updated_at = datetime.utcnow()
                await db.commit()

                if reached_existing and payload.sync_all is False:
                    print("Reached already-synced records. Stopping.")
                    break

                # Stop when max_records is reached — current page is already fully committed
                if payload.max_records and total_synced >= payload.max_records:
                    print(f"Reached max_records limit ({payload.max_records}). Stopping after completing page {page}.")
                    break

                # Stop when the API signals there is no next page
                if not result.get('next'):
                    print("No next page. Stopping.")
                    break
                # Stop when the API signals there is no next p

                page += 1

        job.status = "completed"
        job.updated_at = datetime.utcnow()
        await db.commit()

    except Exception as e:
        job.status = "failed"
        job.error = str(e)[:1000]
        job.updated_at = datetime.utcnow()
        await db.commit()
        raise

    return {
        "request_id": request_id,
        "status": "success",
        "pages_processed": page,
        "total_records": total_synced
    }


# --- Response Models for API ---
class DockerTagResponse(BaseModel):
    id: int
    name: Optional[str]
    digest: Optional[str]
    repo: Optional[str]
    last_updated: Optional[datetime]
    tag_last_pushed: Optional[datetime]
    
    model_config = ConfigDict(from_attributes=True)


# --- GET TAGS ENDPOINT ---
@app.get("/tags")
async def get_tags(
    repo: Optional[str] = None,
    search: Optional[str] = None,
    db: AsyncSession = Depends(get_db)
):
    """
    Get all tags with optional filtering by repository and search.
    
    Query parameters:
    - repo: Optional. Filter by repository name (exact match)
    - search: Optional. Search in tag name and digest (substring match)
    """
    query = select(DockerTag)
    
    # Apply repository filter if provided
    if repo:
        query = query.where(DockerTag.repo == repo)
    
    # Apply search filter if provided - matches both tag name and digest
    if search:
        query = query.where(
            (DockerTag.name.ilike(f"%{search}%")) | 
            (DockerTag.digest.ilike(f"%{search}%"))
        )
    
    # Default: sort by date (newest first)
    query = query.order_by(DockerTag.last_updated.desc().nullslast())
    
    result = await db.execute(query)
    tags = result.scalars().all()
    
    return [
        DockerTagResponse.model_validate(tag) for tag in tags
    ]


# --- GET REPOS ENDPOINT ---
@app.get("/repos")
async def get_repos(db: AsyncSession = Depends(get_db)):
    """
    Get list of all unique repositories.
    
    Returns: Sorted list of all unique repository names
    """
    query = select(DockerTag.repo.distinct()).where(DockerTag.repo.isnot(None))
    result = await db.execute(query)
    repos = result.scalars().all()
    return sorted([repo for repo in repos if repo])


# --- CORS HEADERS ---
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)