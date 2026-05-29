"""Database setup using SQLAlchemy async.

Uses SQLite for local development (zero config) and PostgreSQL for production.
Set CV_DATABASE_URL to switch backends.
"""

from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from app.config import get_settings

_engine = None
_async_session = None


def _get_engine():
    global _engine, _async_session
    if _engine is None:
        settings = get_settings()
        url = settings.database_url

        # If using PostgreSQL but asyncpg isn't available, fall back to SQLite
        if url.startswith("postgresql"):
            try:
                import asyncpg  # noqa: F401
            except ImportError:
                url = "sqlite+aiosqlite:///./cvbuilder.db"

        engine_kwargs = {"echo": settings.debug}
        if url.startswith("sqlite"):
            engine_kwargs["connect_args"] = {"check_same_thread": False}

        _engine = create_async_engine(url, **engine_kwargs)
        _async_session = async_sessionmaker(_engine, class_=AsyncSession, expire_on_commit=False)
    return _engine


def get_session_factory():
    _get_engine()
    return _async_session


async def get_db() -> AsyncSession:
    """Dependency that provides a database session."""
    factory = get_session_factory()
    async with factory() as session:
        try:
            yield session
        finally:
            await session.close()


async def init_db():
    """Create tables on startup (for dev). Production should use Alembic."""
    from sqlalchemy import text

    engine = _get_engine()
    url = str(engine.url)

    if url.startswith("sqlite"):
        # SQLite-compatible DDL
        async with engine.begin() as conn:
            await conn.execute(text("""
                CREATE TABLE IF NOT EXISTS projects (
                    id VARCHAR(36) PRIMARY KEY,
                    name VARCHAR(255) NOT NULL DEFAULT 'Untitled CV',
                    state TEXT NOT NULL DEFAULT '{}',
                    user_id VARCHAR(36),
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            """))
            await conn.execute(text("""
                CREATE TABLE IF NOT EXISTS users (
                    id VARCHAR(36) PRIMARY KEY,
                    email VARCHAR(255) UNIQUE NOT NULL,
                    name VARCHAR(255),
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            """))
    else:
        # PostgreSQL with JSONB
        async with engine.begin() as conn:
            await conn.execute(text("""
                CREATE TABLE IF NOT EXISTS projects (
                    id VARCHAR(36) PRIMARY KEY,
                    name VARCHAR(255) NOT NULL DEFAULT 'Untitled CV',
                    state JSONB NOT NULL DEFAULT '{}',
                    user_id VARCHAR(36),
                    created_at TIMESTAMP DEFAULT NOW(),
                    updated_at TIMESTAMP DEFAULT NOW()
                )
            """))
            await conn.execute(text("""
                CREATE TABLE IF NOT EXISTS users (
                    id VARCHAR(36) PRIMARY KEY,
                    email VARCHAR(255) UNIQUE NOT NULL,
                    name VARCHAR(255),
                    created_at TIMESTAMP DEFAULT NOW()
                )
            """))
