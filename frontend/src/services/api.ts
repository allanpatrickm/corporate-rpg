import type { AdminData, PlayerSetup, RoomState, SaveSlotPayload } from '../types/game';

const BASE = '';

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${url}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.detail || `Erro HTTP ${res.status}`);
  }
  return (await res.json()) as T;
}

export const api = {
  async checkHealth(): Promise<boolean> {
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 1600);
      const r = await fetch(`${BASE}/api/health`, { signal: ctrl.signal });
      clearTimeout(timer);
      return r.ok;
    } catch {
      return false;
    }
  },

  async getInfo(): Promise<{
    lanIp: string;
    frontendUrl: string;
    backendUrl: string;
    recentRooms: Array<{ code: string; status: string; len: number; players: number; at: number }>;
  }> {
    return fetchJson('/api/info');
  },

  async listSaves(): Promise<Record<string, SaveSlotPayload>> {
    const d = await fetchJson<{ saves: Record<string, SaveSlotPayload> }>('/api/saves');
    return d.saves;
  },

  async putSave(slot: string, data: SaveSlotPayload): Promise<void> {
    await fetchJson(`/api/saves/${slot}`, {
      method: 'PUT',
      body: JSON.stringify({ data }),
    });
  },

  async deleteSave(slot: string): Promise<void> {
    await fetchJson(`/api/saves/${slot}`, { method: 'DELETE' });
  },

  async adminStatus(): Promise<{ configured: boolean; username: string }> {
    return fetchJson('/api/admin/status');
  },

  async adminAuth(username: string, password: string): Promise<{ ok: boolean; message: string; username: string }> {
    return fetchJson('/api/admin/auth', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  },

  async getAdminData(): Promise<AdminData> {
    return fetchJson('/api/admin/data');
  },

  async upsertAdminEntity(kind: 'npcs' | 'cars' | 'comps', id: string, data: unknown): Promise<void> {
    await fetchJson(`/api/admin/${kind}/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ data }),
    });
  },

  async deleteAdminEntity(kind: 'npcs' | 'cars' | 'comps', id: string): Promise<void> {
    await fetchJson(`/api/admin/${kind}/${id}`, { method: 'DELETE' });
  },

  async createRoom(host: string, len: number, seat: PlayerSetup): Promise<RoomState> {
    const d = await fetchJson<{ room: RoomState }>('/api/rooms', {
      method: 'POST',
      body: JSON.stringify({ host, len, seat }),
    });
    return d.room;
  },

  async getRoom(code: string): Promise<RoomState> {
    const d = await fetchJson<{ room: RoomState }>(`/api/rooms/${code.toUpperCase()}`);
    return d.room;
  },

  async listRooms(): Promise<Array<{ code: string; status: string; len: number; players: number; at: number }>> {
    const d = await fetchJson<{
      rooms: Array<{ code: string; status: string; len: number; players: number; at: number }>;
    }>('/api/rooms');
    return d.rooms;
  },

  wsUrl(code: string): string {
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${proto}//${window.location.host}/ws/${code.toUpperCase()}`;
  },
};

export function getOrCreateUid(): string {
  try {
    const existing = sessionStorage.getItem('crpg-uid');
    if (existing) return existing;
    const created = `u_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
    sessionStorage.setItem('crpg-uid', created);
    return created;
  } catch {
    return `u_${Math.random().toString(36).slice(2, 10)}`;
  }
}
