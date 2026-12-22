"""Backend FastAPI + WebSocket para Corporate RPG (saves, admin e multiplayer LAN em tempo real)."""

from __future__ import annotations

import asyncio
import os
import random
import socket
import time
from pathlib import Path
from typing import Any

from fastapi import FastAPI, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

import database as db

CODEC = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
ALLOWED_SLOTS = {"auto", "slot1", "slot2", "slot3"}
ALLOWED_ADMIN_KINDS = {"npcs", "cars", "comps"}
FRONTEND_DIST = Path(__file__).resolve().parent.parent / "frontend" / "dist"

app = FastAPI(title="Corporate RPG API", version="2.0.0")

_allowed_origins = [
    o.strip() for o in os.environ.get("ALLOWED_ORIGINS", "*").split(",") if o.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=_allowed_origins or ["*"],
    allow_credentials=_allowed_origins != ["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup() -> None:
    db.init_db()


def get_lan_ip() -> str:
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.connect(("8.8.8.8", 80))
            return s.getsockname()[0]
    except OSError:
        return "127.0.0.1"


def gen_code() -> str:
    for _ in range(20):
        code = "".join(random.choice(CODEC) for _ in range(5))
        if code not in rooms and db.load_room(code) is None:
            return code
    return "".join(random.choice(CODEC) for _ in range(6))


# --- WebSocket Room Hub ---

rooms: dict[str, dict[str, Any]] = {}
connections: dict[str, list[WebSocket]] = {}
room_locks: dict[str, asyncio.Lock] = {}


def get_lock(code: str) -> asyncio.Lock:
    if code not in room_locks:
        room_locks[code] = asyncio.Lock()
    return room_locks[code]


def get_or_load_room(code: str) -> dict[str, Any] | None:
    code = code.upper()
    if code in rooms:
        return rooms[code]
    loaded = db.load_room(code)
    if loaded:
        rooms[code] = loaded
    return loaded


async def broadcast(code: str, payload: dict[str, Any]) -> None:
    dead: list[WebSocket] = []
    for ws in list(connections.get(code, [])):
        try:
            await ws.send_json(payload)
        except Exception:
            dead.append(ws)
    if dead and code in connections:
        connections[code] = [w for w in connections[code] if w not in dead]


def room_snapshot(room: dict[str, Any]) -> dict[str, Any]:
    return {
        "type": "room_state",
        "room": {
            "code": room["code"],
            "host": room["host"],
            "status": room["status"],
            "len": room["len"],
            "seats": room["seats"],
            "game": room.get("game"),
            "v": room["v"],
            "at": room["at"],
            "by": room.get("by", ""),
            "connected": len(connections.get(room["code"], [])),
        },
    }


# --- Models ---

class CreateRoomBody(BaseModel):
    host: str
    len: int = Field(default=120)
    seat: dict[str, Any]


class AdminAuthBody(BaseModel):
    username: str
    password: str


class SaveBody(BaseModel):
    data: dict[str, Any]


class AdminEntityBody(BaseModel):
    data: dict[str, Any]


# --- REST Endpoints ---

@app.get("/api/health")
def health() -> dict[str, Any]:
    return {
        "ok": True,
        "service": "corporate-rpg-api",
        "version": "2.0.0",
        "database": "postgres" if db.IS_POSTGRES else "sqlite",
    }


@app.get("/api/info")
def info() -> dict[str, Any]:
    public_url = (
        os.environ.get("PUBLIC_URL")
        or os.environ.get("RENDER_EXTERNAL_URL")
        or ""
    ).rstrip("/")
    if public_url:
        return {
            "lanIp": public_url,
            "frontendUrl": public_url,
            "backendUrl": public_url,
            "recentRooms": db.list_recent_rooms(8),
        }

    ip = get_lan_ip()
    return {
        "lanIp": ip,
        "frontendUrl": f"http://{ip}:5173",
        "backendUrl": f"http://{ip}:8000",
        "recentRooms": db.list_recent_rooms(8),
    }


@app.get("/api/saves")
def get_saves() -> dict[str, Any]:
    return {"saves": db.list_saves()}


@app.put("/api/saves/{slot}")
def put_save(slot: str, body: SaveBody) -> dict[str, Any]:
    if slot not in ALLOWED_SLOTS:
        raise HTTPException(status_code=400, detail="Espaço de salvamento inválido.")
    db.upsert_save(slot, body.data)
    return {"ok": True, "slot": slot}


@app.delete("/api/saves/{slot}")
def remove_save(slot: str) -> dict[str, Any]:
    if slot not in ALLOWED_SLOTS:
        raise HTTPException(status_code=400, detail="Espaço de salvamento inválido.")
    db.delete_save(slot)
    return {"ok": True}


@app.get("/api/admin/status")
def admin_status() -> dict[str, Any]:
    return db.has_admin()


@app.post("/api/admin/auth")
def admin_auth(body: AdminAuthBody) -> dict[str, Any]:
    ok, msg = db.setup_or_verify_admin(body.username, body.password)
    if not ok:
        raise HTTPException(status_code=401, detail=msg)
    return {"ok": True, "message": msg, "username": body.username.strip()}


@app.get("/api/admin/data")
def admin_data() -> dict[str, Any]:
    return db.get_admin_data()


@app.put("/api/admin/{kind}/{entity_id}")
def admin_upsert(kind: str, entity_id: str, body: AdminEntityBody) -> dict[str, Any]:
    if kind not in ALLOWED_ADMIN_KINDS:
        raise HTTPException(status_code=400, detail="Tipo de entidade inválido.")
    db.upsert_admin_entity(kind, entity_id, body.data)
    return {"ok": True}


@app.delete("/api/admin/{kind}/{entity_id}")
def admin_delete(kind: str, entity_id: str) -> dict[str, Any]:
    if kind not in ALLOWED_ADMIN_KINDS:
        raise HTTPException(status_code=400, detail="Tipo de entidade inválido.")
    db.delete_admin_entity(kind, entity_id)
    return {"ok": True}


@app.post("/api/rooms")
def create_room(body: CreateRoomBody) -> dict[str, Any]:
    code = gen_code()
    now = int(time.time() * 1000)
    game_len = body.len if body.len in (80, 120, 180) else 120
    room: dict[str, Any] = {
        "code": code,
        "host": body.host,
        "status": "lobby",
        "len": game_len,
        "seats": [{"uid": body.host, "pl": body.seat}],
        "game": None,
        "v": 0,
        "by": "",
        "at": now,
    }
    rooms[code] = room
    db.save_room(room)
    return {"room": room}


@app.get("/api/rooms/{code}")
def get_room(code: str) -> dict[str, Any]:
    room = get_or_load_room(code)
    if room is None:
        raise HTTPException(status_code=404, detail="Sala não encontrada.")
    return {"room": room}


@app.get("/api/rooms")
def list_rooms() -> dict[str, Any]:
    return {"rooms": db.list_recent_rooms(10)}


# --- WebSocket Endpoint ---

@app.websocket("/ws/{code}")
async def room_ws(websocket: WebSocket, code: str) -> None:
    code = code.upper()
    await websocket.accept()

    room = get_or_load_room(code)
    if room is None:
        await websocket.send_json({"type": "error", "message": f"Sala {code} não encontrada."})
        await websocket.close(code=4004)
        return

    connections.setdefault(code, []).append(websocket)
    await websocket.send_json(room_snapshot(room))
    await broadcast(
        code,
        {"type": "presence", "connected": len(connections.get(code, []))},
    )

    try:
        while True:
            msg = await websocket.receive_json()
            action = msg.get("type")

            if action == "ping":
                await websocket.send_json({"type": "pong"})
                continue

            async with get_lock(code):
                room = get_or_load_room(code)
                if room is None:
                    await websocket.send_json({"type": "error", "message": "Sala removida."})
                    continue

                if action == "seat":
                    uid = msg.get("uid")
                    pl = msg.get("pl")
                    if room["status"] != "lobby":
                        await websocket.send_json({"type": "error", "message": "Essa partida já começou."})
                        continue
                    seats = [s for s in room["seats"] if s["uid"] != uid]
                    if len(seats) >= 4:
                        await websocket.send_json({"type": "error", "message": "A sala está cheia (4 jogadores)."})
                        continue
                    seats.append({"uid": uid, "pl": pl})
                    room["seats"] = seats
                    room["at"] = int(time.time() * 1000)
                    db.save_room(room)
                    await broadcast(code, room_snapshot(room))

                elif action == "unseat":
                    uid = msg.get("uid")
                    if room["status"] != "lobby":
                        continue
                    room["seats"] = [s for s in room["seats"] if s["uid"] != uid]
                    room["at"] = int(time.time() * 1000)
                    db.save_room(room)
                    await broadcast(code, room_snapshot(room))

                elif action == "start_game":
                    uid = msg.get("uid")
                    if uid != room["host"]:
                        await websocket.send_json({"type": "error", "message": "Somente o anfitrião pode iniciar."})
                        continue
                    if len(room["seats"]) < 2:
                        await websocket.send_json({"type": "error", "message": "Precisa de pelo menos 2 jogadores."})
                        continue
                    room["game"] = msg.get("game")
                    room["status"] = "play"
                    room["v"] = room.get("v", 0) + 1
                    room["by"] = msg.get("sid", "")
                    room["at"] = int(time.time() * 1000)
                    db.save_room(room)
                    await broadcast(code, room_snapshot(room))

                elif action == "push_state":
                    incoming_game = msg.get("game")
                    if incoming_game is None:
                        continue
                    room["game"] = incoming_game
                    room["v"] = room.get("v", 0) + 1
                    room["by"] = msg.get("sid", "")
                    room["status"] = "over" if incoming_game.get("over") else "play"
                    room["at"] = int(time.time() * 1000)
                    db.save_room(room)
                    await broadcast(code, room_snapshot(room))

                elif action == "update_len":
                    uid = msg.get("uid")
                    new_len = msg.get("len")
                    if uid == room["host"] and room["status"] == "lobby" and new_len in (80, 120, 180):
                        room["len"] = new_len
                        room["at"] = int(time.time() * 1000)
                        db.save_room(room)
                        await broadcast(code, room_snapshot(room))

    except WebSocketDisconnect:
        pass
    except Exception:
        pass
    finally:
        if code in connections and websocket in connections[code]:
            connections[code].remove(websocket)
        await broadcast(
            code,
            {"type": "presence", "connected": len(connections.get(code, []))},
        )


# --- Frontend estático (build de produção servido pelo próprio FastAPI) ---

if FRONTEND_DIST.is_dir():
    assets_dir = FRONTEND_DIST / "assets"
    if assets_dir.is_dir():
        app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")

    dist_root = FRONTEND_DIST.resolve()

    @app.get("/{full_path:path}")
    def serve_spa(full_path: str) -> FileResponse:
        if full_path == "api" or full_path.startswith("api/"):
            raise HTTPException(status_code=404, detail="Endpoint não encontrado.")
        if full_path:
            candidate = (dist_root / full_path).resolve()
            if candidate.is_relative_to(dist_root) and candidate.is_file():
                return FileResponse(candidate)
        return FileResponse(dist_root / "index.html")
