import json
import sqlite3
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from app.auth_store import connect_database


def initialize_dataset_store() -> None:
    with connect_database() as connection:
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS datasets (
                id TEXT PRIMARY KEY,
                owner_id INTEGER NOT NULL REFERENCES users(id),
                name TEXT NOT NULL,
                filename TEXT NOT NULL,
                original_path TEXT NOT NULL,
                cleaned_path TEXT,
                rows_count INTEGER NOT NULL,
                columns_count INTEGER NOT NULL,
                duplicates INTEGER NOT NULL,
                nulls_total INTEGER NOT NULL,
                nulls_by_col TEXT NOT NULL,
                preview TEXT NOT NULL,
                status TEXT NOT NULL,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
            """
        )
        connection.execute(
            "CREATE INDEX IF NOT EXISTS datasets_owner_updated ON datasets(owner_id, updated_at)"
        )


def create_dataset(
    *,
    dataset_id: str,
    owner_id: int,
    name: str,
    filename: str,
    path: str,
    stats: dict[str, Any],
) -> dict[str, Any]:
    now = datetime.now(timezone.utc).isoformat()
    with connect_database() as connection:
        connection.execute(
            """
            INSERT INTO datasets (
                id, owner_id, name, filename, original_path, rows_count,
                columns_count, duplicates, nulls_total, nulls_by_col,
                preview, status, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'original', ?, ?)
            """,
            (
                dataset_id,
                owner_id,
                name,
                filename,
                path,
                stats["rows"],
                stats["columns"],
                stats["duplicates"],
                stats["nulls_total"],
                json.dumps(stats["nulls_by_col"]),
                json.dumps(stats["preview"], ensure_ascii=False),
                now,
                now,
            ),
        )
    dataset = get_dataset(dataset_id, owner_id)
    if dataset is None:
        raise RuntimeError("The dataset was saved but could not be loaded.")
    return dataset


def get_dataset(dataset_id: str, owner_id: int) -> dict[str, Any] | None:
    with connect_database() as connection:
        row = connection.execute(
            "SELECT * FROM datasets WHERE id = ? AND owner_id = ?",
            (dataset_id, owner_id),
        ).fetchone()
    return _decode_dataset(row) if row else None


def get_latest_dataset(owner_id: int) -> dict[str, Any] | None:
    with connect_database() as connection:
        row = connection.execute(
            """
            SELECT * FROM datasets
            WHERE owner_id = ?
            ORDER BY updated_at DESC
            LIMIT 1
            """,
            (owner_id,),
        ).fetchone()
    return _decode_dataset(row) if row else None


def update_cleaned_dataset(
    dataset_id: str,
    owner_id: int,
    cleaned_path: Path,
    stats: dict[str, Any],
) -> dict[str, Any] | None:
    now = datetime.now(timezone.utc).isoformat()
    with connect_database() as connection:
        cursor = connection.execute(
            """
            UPDATE datasets
            SET cleaned_path = ?, rows_count = ?, columns_count = ?,
                duplicates = ?, nulls_total = ?, nulls_by_col = ?,
                preview = ?, status = 'cleaned', updated_at = ?
            WHERE id = ? AND owner_id = ?
            """,
            (
                str(cleaned_path),
                stats["rows"],
                stats["columns"],
                stats["duplicates"],
                stats["nulls_total"],
                json.dumps(stats["nulls_by_col"]),
                json.dumps(stats["preview"], ensure_ascii=False),
                now,
                dataset_id,
                owner_id,
            ),
        )
    if cursor.rowcount == 0:
        return None
    return get_dataset(dataset_id, owner_id)


def _decode_dataset(row: sqlite3.Row) -> dict[str, Any]:
    dataset = dict(row)
    dataset["nulls_by_col"] = json.loads(dataset["nulls_by_col"])
    dataset["preview"] = json.loads(dataset["preview"])
    return dataset
