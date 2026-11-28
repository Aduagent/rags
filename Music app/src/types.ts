export type RepeatMode = 'off' | 'all' | 'one';
export type View = 'home' | 'search' | 'library' | 'playlist' | 'artist' | 'now' | 'stats';

export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  artwork_url: string;
  preview_url: string;
  duration: number;
  genre: string;
  release_date: string;
  accent: string;
  plays: number;
  source: string;
  created_at?: string;
}

export interface Playlist {
  id: string;
  name: string;
  description: string;
  cover_url: string | null;
  emoji: string | null;
  accent: string;
  owner: string;
  display_count: number;
  is_system: boolean;
  imported_from: string | null;
  created_at?: string;
}

export interface PlaylistTrack {
  id: number;
  playlist_id: string;
  track_id: string;
  position: number;
  added_at?: string;
}

export interface Like {
  track_id: string;
  created_at?: string;
}

export interface QueueItem {
  id: number;
  track_id: string;
  position: number;
  created_at?: string;
}

export interface HistoryItem {
  id: number;
  track_id: string;
  play_seconds: number;
  played_at?: string;
}

export interface Settings {
  id: string;
  current_track_id: string | null;
  volume: number;
  muted: boolean;
  shuffle: boolean;
  repeat_mode: RepeatMode;
  lyrics_offset: number;
  lyrics_source: string;
  user_name: string;
  updated_at?: string;
}

export type SettingsPatch = Partial<Omit<Settings, 'id' | 'updated_at'>>;

export interface Catalog {
  tracks: Track[];
  playlists: Playlist[];
  playlistTracks: PlaylistTrack[];
  likes: Like[];
  queue: QueueItem[];
  history: HistoryItem[];
  settings: Settings;
}

export interface LyricsSource {
  id: number;
  trackName: string;
  artistName: string;
  albumName?: string;
  duration: number;
  syncedLyrics: string | null;
  plainLyrics: string | null;
  label?: string;
  score?: number;
  index?: number;
}

export interface LyricsResponse {
  trackId: string;
  sources: LyricsSource[];
  syncedLyrics: string;
  plainLyrics: string;
  provider: string;
  cached: boolean;
  selected: number;
}

export interface LyricsLine {
  time: number;
  text: string;
}

export interface SearchResult {
  tracks: Track[];
  playlists: Playlist[];
  remote?: boolean;
}

export interface ContextMenuState {
  x: number;
  y: number;
  track: Track;
}

export interface PlaylistInput {
  name: string;
  description?: string;
  cover_url?: string | null;
  emoji?: string | null;
  accent?: string;
  owner?: string;
  display_count?: number;
  imported_from?: string;
}

export const DEFAULT_SETTINGS: Settings = {
  id: 'default',
  current_track_id: null,
  volume: 0.72,
  muted: false,
  shuffle: false,
  repeat_mode: 'off',
  lyrics_offset: 0,
  lyrics_source: '0',
  user_name: '',
};
