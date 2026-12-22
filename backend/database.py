"""Persistência SQLite (local) ou PostgreSQL (produção via DATABASE_URL) para saves, admin e salas."""

from __future__ import annotations

import hashlib
import hmac
import json
import os
import secrets
import sqlite3
import time
from contextlib import contextmanager
from pathlib import Path
from typing import Any, Iterator

DB_PATH = Path(__file__).parent / "corporate_rpg.db"


def _get_database_url() -> str:
    raw = os.environ.get("DATABASE_URL", "").strip()
    if raw.startswith("postgres://"):
        raw = "postgresql://" + raw[len("postgres://") :]
    return raw


DATABASE_URL = _get_database_url()
IS_POSTGRES = DATABASE_URL.startswith("postgresql://")

if IS_POSTGRES:
    import psycopg
    from psycopg.rows import dict_row


def _sql(query: str) -> str:
    """Converte placeholders '?' (SQLite) para '%s' (PostgreSQL) quando necessário."""
    return query.replace("?", "%s") if IS_POSTGRES else query


@contextmanager
def get_conn() -> Iterator[Any]:
    if IS_POSTGRES:
        conn = psycopg.connect(DATABASE_URL, row_factory=dict_row, connect_timeout=15)
        try:
            yield conn
            conn.commit()
        except Exception:
            conn.rollback()
            raise
        finally:
            conn.close()
    else:
        conn = sqlite3.connect(DB_PATH)
        conn.row_factory = sqlite3.Row
        try:
            conn.execute("PRAGMA journal_mode=WAL;")
            yield conn
            conn.commit()
        except Exception:
            conn.rollback()
            raise
        finally:
            conn.close()


def init_db() -> None:
    statements = [
        """
        CREATE TABLE IF NOT EXISTS saves (
            slot TEXT PRIMARY KEY,
            payload TEXT NOT NULL,
            updated_at BIGINT NOT NULL
        )
        """,
        """
        CREATE TABLE IF NOT EXISTS admin_entities (
            kind TEXT NOT NULL,
            id TEXT NOT NULL,
            payload TEXT NOT NULL,
            updated_at BIGINT NOT NULL,
            PRIMARY KEY (kind, id)
        )
        """,
        """
        CREATE TABLE IF NOT EXISTS admin_auth (
            id INTEGER PRIMARY KEY CHECK (id = 1),
            username TEXT NOT NULL,
            salt TEXT NOT NULL,
            password_hash TEXT NOT NULL,
            created_at BIGINT NOT NULL
        )
        """,
        """
        CREATE TABLE IF NOT EXISTS rooms (
            code TEXT PRIMARY KEY,
            host_uid TEXT NOT NULL,
            status TEXT NOT NULL,
            game_len INTEGER NOT NULL,
            seats_json TEXT NOT NULL,
            game_json TEXT,
            version INTEGER NOT NULL DEFAULT 0,
            updated_at BIGINT NOT NULL
        )
        """,
    ]
    with get_conn() as conn:
        for stmt in statements:
            conn.execute(stmt)


def _hash_password(password: str, salt_hex: str) -> str:
    salt = bytes.fromhex(salt_hex)
    dk = hashlib.scrypt(password.encode("utf-8"), salt=salt, n=2**14, r=8, p=1)
    return dk.hex()


# --- Saves ---

def list_saves() -> dict[str, Any]:
    with get_conn() as conn:
        rows = conn.execute("SELECT slot, payload FROM saves").fetchall()
    return {row["slot"]: json.loads(row["payload"]) for row in rows}


def upsert_save(slot: str, payload: dict[str, Any]) -> None:
    now = int(time.time() * 1000)
    payload["at"] = payload.get("at", now)
    with get_conn() as conn:
        conn.execute(
            _sql(
                """
                INSERT INTO saves (slot, payload, updated_at)
                VALUES (?, ?, ?)
                ON CONFLICT(slot) DO UPDATE SET payload = excluded.payload, updated_at = excluded.updated_at
                """
            ),
            (slot, json.dumps(payload, ensure_ascii=False), now),
        )


def delete_save(slot: str) -> None:
    with get_conn() as conn:
        conn.execute(_sql("DELETE FROM saves WHERE slot = ?"), (slot,))


# --- Admin auth ---

def has_admin() -> dict[str, Any]:
    with get_conn() as conn:
        row = conn.execute("SELECT username FROM admin_auth WHERE id = 1").fetchone()
    return {"configured": row is not None, "username": row["username"] if row else ""}


def setup_or_verify_admin(username: str, password: str) -> tuple[bool, str]:
    username = username.strip()
    if not username or len(password) < 4:
        return False, "Informe usuário e senha (mínimo 4 caracteres)."

    with get_conn() as conn:
        row = conn.execute(
            "SELECT username, salt, password_hash FROM admin_auth WHERE id = 1"
        ).fetchone()
        if row is None:
            salt_hex = secrets.token_hex(16)
            pw_hash = _hash_password(password, salt_hex)
            conn.execute(
                _sql(
                    "INSERT INTO admin_auth (id, username, salt, password_hash, created_at) VALUES (1, ?, ?, ?, ?)"
                ),
                (username, salt_hex, pw_hash, int(time.time() * 1000)),
            )
            return True, "Acesso de administrador criado com sucesso."

        candidate = _hash_password(password, row["salt"])
        if username == row["username"] and hmac.compare_digest(candidate, row["password_hash"]):
            return True, "Login realizado."
        return False, "Usuário ou senha incorretos."


# --- Admin entities (npcs, cars, comps) ---

def get_admin_data() -> dict[str, list[dict[str, Any]]]:
    result: dict[str, list[dict[str, Any]]] = {"npcs": [], "cars": [], "comps": []}
    with get_conn() as conn:
        rows = conn.execute(
            "SELECT kind, payload FROM admin_entities ORDER BY updated_at ASC"
        ).fetchall()
    for row in rows:
        if row["kind"] in result:
            result[row["kind"]].append(json.loads(row["payload"]))
    return result


def upsert_admin_entity(kind: str, entity_id: str, payload: dict[str, Any]) -> None:
    now = int(time.time() * 1000)
    with get_conn() as conn:
        conn.execute(
            _sql(
                """
                INSERT INTO admin_entities (kind, id, payload, updated_at)
                VALUES (?, ?, ?, ?)
                ON CONFLICT(kind, id) DO UPDATE SET payload = excluded.payload, updated_at = excluded.updated_at
                """
            ),
            (kind, entity_id, json.dumps(payload, ensure_ascii=False), now),
        )


def delete_admin_entity(kind: str, entity_id: str) -> None:
    with get_conn() as conn:
        conn.execute(
            _sql("DELETE FROM admin_entities WHERE kind = ? AND id = ?"),
            (kind, entity_id),
        )


# --- Rooms ---

def save_room(room: dict[str, Any]) -> None:
    now = int(time.time() * 1000)
    with get_conn() as conn:
        conn.execute(
            _sql(
                """
                INSERT INTO rooms (code, host_uid, status, game_len, seats_json, game_json, version, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(code) DO UPDATE SET
                    host_uid = excluded.host_uid,
                    status = excluded.status,
                    game_len = excluded.game_len,
                    seats_json = excluded.seats_json,
                    game_json = excluded.game_json,
                    version = excluded.version,
                    updated_at = excluded.updated_at
                """
            ),
            (
                room["code"],
                room["host"],
                room["status"],
                room["len"],
                json.dumps(room["seats"], ensure_ascii=False),
                json.dumps(room["game"], ensure_ascii=False) if room.get("game") is not None else None,
                room["v"],
                now,
            ),
        )


def load_room(code: str) -> dict[str, Any] | None:
    with get_conn() as conn:
        row = conn.execute(_sql("SELECT * FROM rooms WHERE code = ?"), (code.upper(),)).fetchone()
    if row is None:
        return None
    return {
        "code": row["code"],
        "host": row["host_uid"],
        "status": row["status"],
        "len": row["game_len"],
        "seats": json.loads(row["seats_json"]),
        "game": json.loads(row["game_json"]) if row["game_json"] else None,
        "v": row["version"],
        "at": row["updated_at"],
    }


def list_recent_rooms(limit: int = 8) -> list[dict[str, Any]]:
    with get_conn() as conn:
        rows = conn.execute(
            _sql("SELECT code, status, game_len, seats_json, updated_at FROM rooms ORDER BY updated_at DESC LIMIT ?"),
            (limit,),
        ).fetchall()
    return [
        {
            "code": r["code"],
            "status": r["status"],
            "len": r["game_len"],
            "players": len(json.loads(r["seats_json"])),
            "at": r["updated_at"],
        }
        for r in rows
    ]
