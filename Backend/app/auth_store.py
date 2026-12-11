import hashlib
import hmac
import os
import secrets
import sqlite3
from contextlib import contextmanager
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Generator


DATABASE_PATH = Path(
    os.getenv("DATAVISION_DATABASE_PATH", Path(__file__).resolve().parent.parent / "datavision.sqlite3")
)
PASSWORD_ITERATIONS = 600_000
SESSION_DURATION = timedelta(days=30)


@contextmanager
def connect_database() -> Generator[sqlite3.Connection, None, None]:
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    try:
        with connection:
            yield connection
    finally:
        connection.close()


def initialize_database() -> None:
    with connect_database() as connection:
        connection.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY,
                full_name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                password_salt TEXT NOT NULL,
                password_hash TEXT NOT NULL,
                created_at TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS sessions (
                token_hash TEXT PRIMARY KEY,
                user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                expires_at TEXT NOT NULL
            );
            CREATE INDEX IF NOT EXISTS sessions_user_id ON sessions(user_id);
            PRAGMA foreign_keys = ON;
            """
        )


def _password_hash(password: str, salt: bytes) -> bytes:
    return hashlib.pbkdf2_hmac(
        "sha256", password.encode("utf-8"), salt, PASSWORD_ITERATIONS
    )


def create_account(full_name: str, email: str, password: str) -> sqlite3.Row | None:
    salt = secrets.token_bytes(16)
    now = datetime.now(timezone.utc).isoformat()
    try:
        with connect_database() as connection:
            cursor = connection.execute(
                """
                INSERT INTO users (full_name, email, password_salt, password_hash, created_at)
                VALUES (?, ?, ?, ?, ?)
                """,
                (
                    full_name.strip(),
                    email.strip().lower(),
                    salt.hex(),
                    _password_hash(password, salt).hex(),
                    now,
                ),
            )
            return connection.execute(
                "SELECT id, full_name, email FROM users WHERE id = ?", (cursor.lastrowid,)
            ).fetchone()
    except sqlite3.IntegrityError:
        return None


def authenticate(email: str, password: str) -> sqlite3.Row | None:
    with connect_database() as connection:
        user = connection.execute(
            """
            SELECT id, full_name, email, password_salt, password_hash
            FROM users WHERE email = ?
            """,
            (email.strip().lower(),),
        ).fetchone()
    if user is None:
        return None

    salt = bytes.fromhex(user["password_salt"])
    if not hmac.compare_digest(_password_hash(password, salt).hex(), user["password_hash"]):
        return None
    return user


def create_session(user_id: int) -> str:
    token = secrets.token_urlsafe(32)
    token_hash = hashlib.sha256(token.encode("utf-8")).hexdigest()
    expires_at = (datetime.now(timezone.utc) + SESSION_DURATION).isoformat()
    with connect_database() as connection:
        connection.execute(
            "INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)",
            (token_hash, user_id, expires_at),
        )
    return token


def get_user_for_token(token: str) -> sqlite3.Row | None:
    token_hash = hashlib.sha256(token.encode("utf-8")).hexdigest()
    now = datetime.now(timezone.utc).isoformat()
    with connect_database() as connection:
        user = connection.execute(
            """
            SELECT users.id, users.full_name, users.email
            FROM sessions JOIN users ON users.id = sessions.user_id
            WHERE sessions.token_hash = ? AND sessions.expires_at > ?
            """,
            (token_hash, now),
        ).fetchone()
        connection.execute("DELETE FROM sessions WHERE expires_at <= ?", (now,))
    return user


def revoke_session(token: str) -> None:
    token_hash = hashlib.sha256(token.encode("utf-8")).hexdigest()
    with connect_database() as connection:
        connection.execute("DELETE FROM sessions WHERE token_hash = ?", (token_hash,))
