import type { Catalog, LyricsResponse, Playlist, PlaylistInput, QueueItem, SearchResult, Settings, SettingsPatch, Track } from '../types';

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers || {});
  headers.set('Content-Type', 'application/json');
  const response = await fetch(path, { ...init, headers });
  let data: unknown = {};
  try { data = await response.json(); } catch { /* empty response */ }
  if (!response.ok) {
    const message = (data as { error?: string })?.error || `Request failed (${response.status})`;
    throw new Error(message);
  }
  return data as T;
}

export const getCatalog = () => apiFetch<Catalog>('/api/catalog');
export const searchCatalog = (q: string) => apiFetch<SearchResult>(`/api/search?q=${encodeURIComponent(q)}`);
export const getQueue = () => apiFetch<QueueItem[]>('/api/queue');
export const getSettings = () => apiFetch<Settings>('/api/settings');

export const patchSettings = (patch: SettingsPatch) => apiFetch<Settings>('/api/settings', { method: 'PUT', body: JSON.stringify(patch) });
export const toggleLikeApi = (trackId: string) => apiFetch<{ liked: boolean; trackId: string }>('/api/likes', { method: 'POST', body: JSON.stringify({ trackId }) });
export const createPlaylistApi = (input: PlaylistInput) => apiFetch<Playlist>('/api/playlists', { method: 'POST', body: JSON.stringify(input) });
export const updatePlaylistApi = (id: string, patch: Partial<Playlist>) => apiFetch<Playlist>('/api/playlists', { method: 'PUT', body: JSON.stringify({ id, ...patch }) });
export const deletePlaylistApi = (id: string) => apiFetch<{ ok: boolean }>('/api/playlists', { method: 'DELETE', body: JSON.stringify({ id }) });
export const importPlaylistApi = (url: string) => apiFetch<{ playlist: Playlist; trackCount: number }>('/api/import', { method: 'POST', body: JSON.stringify({ url }) });
export const addPlaylistTrackApi = (playlistId: string, trackId: string) => apiFetch<unknown>('/api/playlist-tracks', { method: 'POST', body: JSON.stringify({ playlist_id: playlistId, track_id: trackId }) });
export const removePlaylistTrackApi = (id: number) => apiFetch<{ ok: boolean }>('/api/playlist-tracks', { method: 'DELETE', body: JSON.stringify({ id }) });
export const reorderPlaylistApi = (playlistId: string, items: { id: number; position: number }[]) => apiFetch<unknown>('/api/playlist-tracks', { method: 'PUT', body: JSON.stringify({ playlist_id: playlistId, items }) });
export const replaceQueueApi = (trackIds: string[]) => apiFetch<QueueItem[]>('/api/queue', { method: 'POST', body: JSON.stringify({ trackIds }) });
export const addNextApi = (trackId: string, next = true) => apiFetch<QueueItem[]>('/api/queue', { method: 'PUT', body: JSON.stringify({ trackId, next }) });
export const removeQueueApi = (id: number) => apiFetch<QueueItem[]>('/api/queue', { method: 'DELETE', body: JSON.stringify({ id }) });
export const clearQueueApi = () => apiFetch<QueueItem[]>('/api/queue', { method: 'DELETE', body: JSON.stringify({ all: true }) });
export const recordHistoryApi = (trackId: string, playSeconds: number) => apiFetch<unknown>('/api/history', { method: 'POST', body: JSON.stringify({ trackId, playSeconds }) });
export const clearHistoryApi = () => apiFetch<unknown>('/api/history', { method: 'DELETE', body: JSON.stringify({ all: true }) });

export const getLyrics = (params: { trackId: string; title: string; artist: string; album: string; duration: number; source?: number; refresh?: boolean }) => {
  const search = new URLSearchParams({
    trackId: params.trackId,
    title: params.title,
    artist: params.artist,
    album: params.album,
    duration: String(params.duration),
    source: String(params.source ?? 0),
  });
  if (params.refresh) search.set('refresh', '1');
  return apiFetch<LyricsResponse>(`/api/lyrics?${search.toString()}`);
};

export const json = <T,>(value: T) => JSON.stringify(value);
