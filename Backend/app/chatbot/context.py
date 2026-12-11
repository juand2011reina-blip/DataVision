import uuid
from datetime import datetime, timezone
from typing import Any

from app.auth_store import connect_database


def initialize_chat_store() -> None:
    with connect_database() as connection:
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS ai_chat_messages (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                conversation_id TEXT NOT NULL,
                user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                dataset_id TEXT NOT NULL,
                role TEXT NOT NULL,
                content TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
            """
        )
        connection.execute(
            "CREATE INDEX IF NOT EXISTS ai_chat_conversation "
            "ON ai_chat_messages(conversation_id, user_id, created_at)"
        )


def new_conversation_id() -> str:
    return uuid.uuid4().hex


def get_conversation_history(
    conversation_id: str,
    user_id: int,
    dataset_id: str,
    limit: int = 12,
) -> list[dict[str, str]]:
    with connect_database() as connection:
        rows = connection.execute(
            """
            SELECT role, content FROM ai_chat_messages
            WHERE conversation_id = ? AND user_id = ? AND dataset_id = ?
            ORDER BY id DESC LIMIT ?
            """,
            (conversation_id, user_id, dataset_id, limit),
        ).fetchall()
    return [{"role": row["role"], "content": row["content"]} for row in reversed(rows)]


def save_chat_message(
    *,
    conversation_id: str,
    user_id: int,
    dataset_id: str,
    role: str,
    content: str,
) -> None:
    now = datetime.now(timezone.utc).isoformat()
    with connect_database() as connection:
        connection.execute(
            """
            INSERT INTO ai_chat_messages (
                conversation_id, user_id, dataset_id, role, content, created_at
            ) VALUES (?, ?, ?, ?, ?, ?)
            """,
            (conversation_id, user_id, dataset_id, role, content, now),
        )
