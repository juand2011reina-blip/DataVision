from datetime import datetime, timezone

from sqlalchemy import Column, DateTime, ForeignKey, Integer, JSON, String
from sqlalchemy.orm import declarative_base

Base = declarative_base()


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(120), nullable=False)
    email = Column(String(320), unique=True, index=True, nullable=False)
    password_salt = Column(String(32), nullable=False)
    password_hash = Column(String(64), nullable=False)
    created_at = Column(DateTime(timezone=True), default=_utcnow, nullable=False)


class Dataset(Base):
    __tablename__ = "datasets"
    id = Column(String(36), primary_key=True, index=True)
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    name = Column(String(150), nullable=False)
    filename = Column(String(200), nullable=False)
    original_path = Column(String, nullable=False)
    cleaned_path = Column(String, nullable=True)
    rows_count = Column(Integer, nullable=False)
    columns_count = Column(Integer, nullable=False)
    duplicates = Column(Integer, nullable=False)
    nulls_total = Column(Integer, nullable=False)
    nulls_by_col = Column(JSON, nullable=False)
    preview = Column(JSON, nullable=False)
    status = Column(String(50), nullable=False, default="original")
    created_at = Column(DateTime(timezone=True), default=_utcnow, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=_utcnow, nullable=False)


class Report(Base):
    __tablename__ = "reports"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(150), nullable=False)
    period = Column(String(50), nullable=False)
    status = Column(String(40), default="Guardado")
    summary = Column(String(500), nullable=True)
    created_at = Column(DateTime(timezone=True), default=_utcnow, nullable=False)