import os
from databases import Database
from sqlalchemy import create_engine, MetaData
from sqlalchemy.orm import sessionmaker, declarative_base
from dotenv import load_dotenv

load_dotenv()

# Dev helper: allow running locally without a DATABASE_URL when SKIP_MIGRATIONS is set.
SKIP_MIGRATIONS = os.getenv("SKIP_MIGRATIONS", "false").lower() in ("1", "true", "yes")

DATABASE_URL = os.getenv("DATABASE_URL")
if not DATABASE_URL:
    if SKIP_MIGRATIONS:
        # Use a lightweight local SQLite file for dev when migrations are skipped.
        DATABASE_URL = "sqlite:///./dev.db"
    else:
        raise RuntimeError("DATABASE_URL is not set. Ensure .env is present and loaded.")

# databases and SQLAlchemy engine setup
database = Database(DATABASE_URL)

if DATABASE_URL.startswith("sqlite"):
    # sqlite requires check_same_thread False for SQLAlchemy Session usage across threads
    engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
else:
    engine = create_engine(DATABASE_URL)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()
metadata = MetaData()
