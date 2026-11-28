import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  addNextApi, addPlaylistTrackApi, apiFetch, clearHistoryApi, clearQueueApi, createPlaylistApi,
  deletePlaylistApi, getCatalog, getLyrics, getQueue, importPlaylistApi, patchSettings as patchSettingsApi,
  recordHistoryApi, removePlaylistTrackApi, removeQueueApi, reorderPlaylistApi, replaceQueueApi,
  searchCatalog, toggleLikeApi, updatePlaylistApi,
} from '../lib/api';
import { shuffleArray } from '../lib/utils';
import {
  loadProfile, loadResearch, loadState, saveProfile, saveResearch, saveState,
  type LocalProfile, type LocalResearch,
} from '../lib/local';
import {
  DEFAULT_SETTINGS, type Catalog, type ContextMenuState, type HistoryItem, type Like, type LyricsResponse,
  type Playlist, type PlaylistInput, type PlaylistTrack, type QueueItem, type RepeatMode, type SearchResult,
  type Settings, type SettingsPatch, type Track, type View,
} from '../types';

interface MusicContextValue {
  catalog: Catalog | null;
  tracks: Track[];
  playlists: Playlist[];
  playlistTracks: PlaylistTrack[];
  likes: string[];
  queue: QueueItem[];
  queueIds: string[];
  queueTracks: Track[];
  history: HistoryItem[];
  settings: Settings;
  likedTracks: Track[];
  currentTrack: Track | null;
  currentTrackId: string | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  muted: boolean;
  shuffle: boolean;
  repeatMode: RepeatMode;
  lyricsOffset: number;
  lyricsSource: string;
  loading: boolean;
  error: string;
  view: View;
  backStack: View[];
  selectedPlaylistId: string | null;
  selectedArtist: string | null;
  searchQuery: string;
  searchResults: SearchResult | null;
  searchLoading: boolean;
  lyricsOpen: boolean;
  lyricsData: LyricsResponse | null;
  lyricsLoading: boolean;
  lyricsError: string;
  selectedSource: number;
  queueOpen: boolean;
  addModalOpen: boolean;
  addModalTrack: Track | null;
  settingsOpen: boolean;
  statsOpen: boolean;
  profileOpen: boolean;
  contextMenu: ContextMenuState | null;
  mobilePlayerOpen: boolean;
  isMobile: boolean;
  toast: string;
  profile: LocalProfile | null;
  research: LocalResearch | null;
  saveLocalProfile: (profile: LocalProfile, research: LocalResearch) => void;
  refreshCatalog: (silent?: boolean) => Promise<void>;
  showToast: (message: string) => void;
  patchSettings: (patch: SettingsPatch) => Promise<void>;
  playTrack: (track: Track, list?: Track[]) => Promise<void>;
  togglePlay: () => void;
  next: () => void;
  prev: () => void;
  seek: (time: number) => void;
  setVolume: (value: number) => void;
  toggleMute: () => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  toggleLike: (trackId: string) => Promise<void>;
  isLiked: (trackId: string) => boolean;
  createPlaylist: (input: PlaylistInput) => Promise<Playlist>;
  deletePlaylist: (id: string) => Promise<void>;
  renamePlaylist: (id: string, name: string) => Promise<void>;
  importPlaylist: (url: string) => Promise<void>;
  addToPlaylist: (playlistId: string, trackId: string) => Promise<void>;
  removeFromPlaylist: (id: number) => Promise<void>;
  reorderPlaylist: (playlistId: string, rows: PlaylistTrack[]) => Promise<void>;
  replaceQueue: (ids: string[]) => Promise<void>;
  addNext: (trackId: string) => Promise<void>;
  removeFromQueue: (id: number) => Promise<void>;
  clearQueue: () => Promise<void>;
  reorderQueue: (ids: string[]) => Promise<void>;
  clearHistory: () => Promise<void>;
  getPlaylistTracks: (playlistId: string) => Track[];
  playlistTrackRows: (playlistId: string) => PlaylistTrack[];
  performSearch: (query: string) => Promise<void>;
  goSearch: (query?: string) => void;
  setSearchQuery: (query: string) => void;
  openView: (view: View) => void;
  goBack: () => void;
  openPlaylist: (id: string) => void;
  openArtist: (name: string) => void;
  openStats: () => void;
  openSettings: () => void;
  setSettingsOpen: (open: boolean) => void;
  setProfileOpen: (open: boolean) => void;
  openNowPlaying: () => void;
  closeNowPlaying: () => void;
  openLyrics: () => void;
  closeLyrics: () => void;
  retryLyrics: () => void;
  setLyricsSourceIndex: (index: number) => void;
  nudgeLyrics: (delta: number) => void;
  openQueue: () => void;
  closeQueue: () => void;
  openAddToPlaylist: (track: Track) => void;
  closeAddToPlaylist: () => void;
  openContextMenu: (x: number, y: number, track: Track) => void;
  closeContextMenu: () => void;
}

const MusicContext = createContext<MusicContextValue | null>(null);

export function MusicProvider({ children }: { children: ReactNode }) {
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [view, setView] = useState<View>('home');
  const [backStack, setBackStack] = useState<View[]>([]);
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>(null);
  const [selectedArtist, setSelectedArtist] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult | null>(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [currentTrackId, setCurrentTrackId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [clockEpoch, setClockEpoch] = useState(0);
  const [volume, setVolumeState] = useState(0.72);
  const [muted, setMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('off');
  const [lyricsOffset, setLyricsOffset] = useState(0);
  const [lyricsSource, setLyricsSource] = useState('0');
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [likes, setLikes] = useState<string[]>([]);
  const [queueIds, setQueueIds] = useState<string[]>([]);
  const [lyricsOpen, setLyricsOpen] = useState(false);
  const [lyricsData, setLyricsData] = useState<LyricsResponse | null>(null);
  const [lyricsLoading, setLyricsLoading] = useState(false);
  const [lyricsError, setLyricsError] = useState('');
  const [selectedSource, setSelectedSource] = useState(0);
  const [queueOpen, setQueueOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [addModalTrack, setAddModalTrack] = useState<Track | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null);
  const [mobilePlayerOpen, setMobilePlayerOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [toast, setToast] = useState('');
  const [profile, setProfile] = useState<LocalProfile | null>(() => loadProfile());
  const [research, setResearch] = useState<LocalResearch | null>(() => loadResearch());

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const currentTimeRef = useRef(0);
  const sessionStartRef = useRef(0);
  const clockEpochRef = useRef(0);
  const toastTimerRef = useRef<number | null>(null);
  const endHandlerRef = useRef<() => void>(() => {});
  const stateRef = useRef<any>({
    tracks: [], playlists: [], playlistTracks: [], likes: [], queueIds: [], queue: [], history: [],
    settings: DEFAULT_SETTINGS, currentTrackId: null, isPlaying: false, repeatMode: 'off', shuffle: false,
    volume: 0.72, muted: false, lyricsOffset: 0, lyricsSource: '0', view: 'home', backStack: [],
    isMobile: false, mobilePlayerOpen: false, lyricsData: null, lyricsError: '', searchQuery: '', currentTime: 0,
  });

  const tracks = catalog?.tracks ?? [];
  const playlists = catalog?.playlists ?? [];
  const playlistTracks = catalog?.playlistTracks ?? [];
  const queue = catalog?.queue ?? [];
  const history = catalog?.history ?? [];
  const currentTrack = useMemo(() => tracks.find((track) => track.id === currentTrackId) || null, [tracks, currentTrackId]);
  const duration = currentTrack?.duration || 0;
  const queueTracks = useMemo(() => queueIds.map((id) => tracks.find((track) => track.id === id)).filter(Boolean) as Track[], [queueIds, tracks]);
  const likedTracks = useMemo(() => likes.map((id) => tracks.find((track) => track.id === id)).filter(Boolean) as Track[], [likes, tracks]);

  stateRef.current = {
    tracks, playlists, playlistTracks, likes, queueIds, queue, history, settings,
    currentTrackId, isPlaying, repeatMode, shuffle, volume, muted, lyricsOffset, lyricsSource,
    view, backStack, isMobile, mobilePlayerOpen, lyricsData, lyricsError, searchQuery,
    currentTime: currentTimeRef.current,
  };

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(''), 2800);
  }, []);

  const refreshCatalog = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      let data = await getCatalog();
      if (!data.queue.length && data.tracks.length) {
        await replaceQueueApi(data.tracks.slice(0, 20).map((track) => track.id));
        data = await getCatalog();
      }
      setCatalog(data);
      setLikes((data.likes || []).map((like: Like) => like.track_id));
      setQueueIds((data.queue || []).map((item: QueueItem) => item.track_id));
      setSettings({ ...data.settings, user_name: loadProfile()?.name || data.settings.user_name || '' });
      setVolumeState(Number(data.settings.volume ?? 0.72));
      setMuted(Boolean(data.settings.muted));
      setShuffle(Boolean(data.settings.shuffle));
      setRepeatMode((data.settings.repeat_mode || 'off') as RepeatMode);
      setLyricsOffset(Number(data.settings.lyrics_offset || 0));
      setLyricsSource(String(data.settings.lyrics_source || '0'));
      setCurrentTrackId((previous) => previous || data.settings.current_track_id || data.tracks[0]?.id || null);
      setError('');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Could not load your music library';
      setError(message);
      showToast(message);
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const patchSettings = useCallback(async (patch: SettingsPatch) => {
    setSettings((previous) => ({ ...previous, ...patch }));
    if (patch.volume !== undefined) setVolumeState(Number(patch.volume));
    if (patch.muted !== undefined) setMuted(Boolean(patch.muted));
    if (patch.shuffle !== undefined) setShuffle(Boolean(patch.shuffle));
    if (patch.repeat_mode !== undefined) setRepeatMode(patch.repeat_mode);
    if (patch.lyrics_offset !== undefined) setLyricsOffset(Number(patch.lyrics_offset));
    if (patch.lyrics_source !== undefined) setLyricsSource(String(patch.lyrics_source));
    try { await patchSettingsApi(patch); } catch (err) { showToast(err instanceof Error ? err.message : 'Could not save settings'); }
  }, [showToast]);

  const saveLocalProfile = useCallback((nextProfile: LocalProfile, nextResearch: LocalResearch) => {
    saveProfile(nextProfile);
    saveResearch(nextResearch);
    setProfile(nextProfile);
    setResearch(nextResearch);
    setSettings((previous) => ({ ...previous, user_name: nextProfile.name }));
    void patchSettings({ user_name: nextProfile.name });
  }, [patchSettings]);

  const recordHistory = useCallback(async (trackId: string, seconds: number) => {
    if (!trackId) return;
    try {
      await recordHistoryApi(trackId, seconds);
      await refreshCatalog(true);
    } catch { /* listening history is best-effort */ }
  }, [refreshCatalog]);

  const replaceQueue = useCallback(async (ids: string[]) => {
    try {
      const rows = await replaceQueueApi(ids);
      setQueueIds(rows.map((row) => row.track_id));
      setCatalog((previous) => previous ? { ...previous, queue: rows } : previous);
    } catch (err) { showToast(err instanceof Error ? err.message : 'Could not update queue'); }
  }, [showToast]);

  const seek = useCallback((time: number) => {
    const snapshot = stateRef.current;
    const track = snapshot.tracks.find((item: Track) => item.id === snapshot.currentTrackId);
    const max = track?.duration || 0;
    const value = Math.max(0, Math.min(Number(time) || 0, max));
    currentTimeRef.current = value;
    sessionStartRef.current = value;
    setCurrentTime(value);
    clockEpochRef.current += 1;
    setClockEpoch(clockEpochRef.current);
    const audio = audioRef.current;
    if (audio && Number.isFinite(audio.duration) && audio.duration > 0) {
      try { audio.currentTime = value % audio.duration; } catch { /* not ready yet */ }
    }
  }, []);

  const playTrack = useCallback(async (track: Track, list?: Track[]) => {
    const snapshot = stateRef.current;
    if (snapshot.isPlaying && snapshot.currentTrackId && snapshot.currentTrackId !== track.id) {
      void recordHistory(snapshot.currentTrackId, Math.max(0, currentTimeRef.current - sessionStartRef.current));
    }
    const sourceIds: string[] = (list || snapshot.tracks).map((item: Track) => item.id);
    const index = sourceIds.indexOf(track.id);
    const ordered = index >= 0 ? [...sourceIds.slice(index), ...sourceIds.slice(0, index)] : [track.id, ...sourceIds.filter((id) => id !== track.id)];
    await replaceQueue(ordered);
    currentTimeRef.current = 0;
    sessionStartRef.current = 0;
    setCurrentTime(0);
    clockEpochRef.current += 1;
    setClockEpoch(clockEpochRef.current);
    setCurrentTrackId(track.id);
    setIsPlaying(true);
    setLyricsData(null);
    setSelectedSource(0);
    setLyricsError('');
    void patchSettings({ current_track_id: track.id });
    showToast(`Now playing ${track.title}`);
  }, [replaceQueue, recordHistory, patchSettings, showToast]);

  const handleTrackEnd = useCallback(() => {
    const snapshot = stateRef.current;
    const track = snapshot.tracks.find((item: Track) => item.id === snapshot.currentTrackId);
    if (snapshot.repeatMode === 'one') {
      seek(0);
      return;
    }
    let nextId: string | null = null;
    const index = snapshot.queueIds.indexOf(snapshot.currentTrackId || '');
    if (snapshot.shuffle && snapshot.queueIds.length > 1) {
      const candidates = snapshot.queueIds.filter((id: string) => id !== snapshot.currentTrackId);
      nextId = candidates[Math.floor(Math.random() * candidates.length)] || null;
    } else if (index >= 0 && index < snapshot.queueIds.length - 1) nextId = snapshot.queueIds[index + 1];
    else if (snapshot.repeatMode === 'all' && snapshot.queueIds.length) nextId = snapshot.queueIds[0];

    if (nextId) {
      const nextTrack = snapshot.tracks.find((item: Track) => item.id === nextId);
      if (nextTrack) void playTrack(nextTrack, snapshot.queueIds.map((id: string) => snapshot.tracks.find((item: Track) => item.id === id)).filter(Boolean) as Track[]);
    } else {
      void recordHistory(snapshot.currentTrackId, Math.max(0, (track?.duration || 0) - sessionStartRef.current));
      setIsPlaying(false);
      seek(0);
    }
  }, [playTrack, recordHistory, seek]);

  const togglePlay = useCallback(() => {
    const snapshot = stateRef.current;
    if (!snapshot.currentTrackId) {
      const first = snapshot.tracks[0];
      if (first) void playTrack(first, snapshot.queueIds.length ? snapshot.queueIds.map((id: string) => snapshot.tracks.find((item: Track) => item.id === id)).filter(Boolean) as Track[] : snapshot.tracks.slice(0, 20));
      return;
    }
    if (snapshot.isPlaying) {
      void recordHistory(snapshot.currentTrackId, Math.max(0, currentTimeRef.current - sessionStartRef.current));
      setIsPlaying(false);
    } else {
      sessionStartRef.current = currentTimeRef.current;
      setIsPlaying(true);
    }
  }, [playTrack, recordHistory]);

  const next = useCallback(() => {
    const snapshot = stateRef.current;
    const index = snapshot.queueIds.indexOf(snapshot.currentTrackId || '');
    let nextId: string | null = null;
    if (snapshot.shuffle && snapshot.queueIds.length > 1) {
      const candidates = snapshot.queueIds.filter((id: string) => id !== snapshot.currentTrackId);
      nextId = candidates[Math.floor(Math.random() * candidates.length)] || null;
    } else if (index >= 0 && index < snapshot.queueIds.length - 1) nextId = snapshot.queueIds[index + 1];
    else if (snapshot.repeatMode === 'all' && snapshot.queueIds.length) nextId = snapshot.queueIds[0];
    const nextTrack = snapshot.tracks.find((item: Track) => item.id === nextId);
    if (nextTrack) void playTrack(nextTrack, snapshot.queueIds.map((id: string) => snapshot.tracks.find((item: Track) => item.id === id)).filter(Boolean) as Track[]);
    else showToast('You reached the end of the queue');
  }, [playTrack, showToast]);

  const prev = useCallback(() => {
    if (currentTimeRef.current > 3) { seek(0); return; }
    const snapshot = stateRef.current;
    const index = snapshot.queueIds.indexOf(snapshot.currentTrackId || '');
    const previousId = index > 0 ? snapshot.queueIds[index - 1] : snapshot.queueIds[snapshot.queueIds.length - 1];
    const previousTrack = snapshot.tracks.find((item: Track) => item.id === previousId);
    if (previousTrack) void playTrack(previousTrack, snapshot.queueIds.map((id: string) => snapshot.tracks.find((item: Track) => item.id === id)).filter(Boolean) as Track[]);
  }, [playTrack, seek]);

  const setVolume = useCallback((value: number) => {
    const next = Math.max(0, Math.min(1, Number(value) || 0));
    setVolumeState(next);
    setMuted(false);
    void patchSettings({ volume: next, muted: false });
  }, [patchSettings]);

  const toggleMute = useCallback(() => {
    const next = !stateRef.current.muted;
    setMuted(next);
    void patchSettings({ muted: next });
  }, [patchSettings]);

  const toggleShuffle = useCallback(() => {
    const next = !stateRef.current.shuffle;
    setShuffle(next);
    void patchSettings({ shuffle: next });
    showToast(next ? 'Shuffle on' : 'Shuffle off');
  }, [patchSettings, showToast]);

  const cycleRepeat = useCallback(() => {
    const order: RepeatMode[] = ['off', 'all', 'one'];
    const current = stateRef.current.repeatMode as RepeatMode;
    const next = order[(order.indexOf(current) + 1) % order.length];
    setRepeatMode(next);
    void patchSettings({ repeat_mode: next });
    showToast(next === 'off' ? 'Repeat off' : next === 'all' ? 'Repeat all' : 'Repeat one');
  }, [patchSettings, showToast]);

  const nudgeLyrics = useCallback((delta: number) => {
    const next = Number((Number(stateRef.current.lyricsOffset || 0) + delta).toFixed(1));
    setLyricsOffset(next);
    void patchSettings({ lyrics_offset: next });
  }, [patchSettings]);

  const loadLyrics = useCallback(async (force = false, sourceOverride?: number) => {
    const snapshot = stateRef.current;
    const track = snapshot.tracks.find((item: Track) => item.id === snapshot.currentTrackId);
    if (!track) return;
    setLyricsLoading(true);
    setLyricsError('');
    try {
      const source = sourceOverride ?? (Number(snapshot.lyricsSource || 0) || 0);
      const data = await getLyrics({ trackId: track.id, title: track.title, artist: track.artist, album: track.album, duration: track.duration, source, refresh: force });
      setLyricsData(data);
      setSelectedSource(data.selected ?? source);
    } catch (err) {
      setLyricsError(err instanceof Error ? err.message : 'Lyrics unavailable');
    } finally { setLyricsLoading(false); }
  }, []);

  const openLyrics = useCallback(() => {
    setLyricsOpen(true);
    const snapshot = stateRef.current;
    if (!snapshot.lyricsData || snapshot.lyricsData.trackId !== snapshot.currentTrackId || snapshot.lyricsError) void loadLyrics();
  }, [loadLyrics]);
  const closeLyrics = useCallback(() => setLyricsOpen(false), []);
  const retryLyrics = useCallback(() => { void loadLyrics(true); }, [loadLyrics]);
  const setLyricsSourceIndex = useCallback((index: number) => {
    setSelectedSource(index);
    void patchSettings({ lyrics_source: String(index) });
    void loadLyrics(false, index);
  }, [patchSettings, loadLyrics]);

  const performSearch = useCallback(async (query: string) => {
    setSearchQuery(query);
    const clean = query.trim();
    if (!clean) { setSearchResults(null); return; }
    setSearchLoading(true);
    try {
      const data = await searchCatalog(clean);
      setSearchResults({ tracks: data.tracks || [], playlists: data.playlists || [], remote: data.remote });
      await refreshCatalog(true);
    } catch (err) { showToast(err instanceof Error ? err.message : 'Search failed'); }
    finally { setSearchLoading(false); }
  }, [refreshCatalog, showToast]);

  const openView = useCallback((target: View) => {
    const snapshot = stateRef.current;
    if (snapshot.view === target) return;
    setBackStack([...snapshot.backStack.slice(-9), snapshot.view]);
    setView(target);
    setProfileOpen(false);
    setContextMenu(null);
  }, []);

  const goBack = useCallback(() => {
    const snapshot = stateRef.current;
    if (snapshot.backStack.length) {
      const previous = snapshot.backStack[snapshot.backStack.length - 1];
      setBackStack(snapshot.backStack.slice(0, -1));
      setView(previous);
    } else setView('home');
  }, []);

  const goSearch = useCallback((query?: string) => {
    openView('search');
    if (query !== undefined) void performSearch(query);
  }, [openView, performSearch]);
  const openPlaylist = useCallback((id: string) => { setSelectedPlaylistId(id); openView('playlist'); }, [openView]);
  const openArtist = useCallback((name: string) => { setSelectedArtist(name); openView('artist'); }, [openView]);
  const openStats = useCallback(() => { setStatsOpen(true); openView('stats'); setProfileOpen(false); }, [openView]);
  const openSettings = useCallback(() => { setSettingsOpen(true); setProfileOpen(false); }, []);
  const openNowPlaying = useCallback(() => { if (stateRef.current.isMobile) setMobilePlayerOpen(true); else openView('now'); }, [openView]);
  const closeNowPlaying = useCallback(() => { if (stateRef.current.mobilePlayerOpen) setMobilePlayerOpen(false); else goBack(); }, [goBack]);
  const openQueue = useCallback(() => { setQueueOpen(true); setProfileOpen(false); }, []);
  const closeQueue = useCallback(() => setQueueOpen(false), []);
  const openAddToPlaylist = useCallback((track: Track) => { setAddModalTrack(track); setAddModalOpen(true); setContextMenu(null); }, []);
  const closeAddToPlaylist = useCallback(() => setAddModalOpen(false), []);
  const openContextMenu = useCallback((x: number, y: number, track: Track) => { setContextMenu({ x, y, track }); setProfileOpen(false); }, []);
  const closeContextMenu = useCallback(() => setContextMenu(null), []);

  const toggleLike = useCallback(async (trackId: string) => {
    try {
      const result = await toggleLikeApi(trackId);
      setLikes((previous) => result.liked ? Array.from(new Set([...previous, trackId])) : previous.filter((id) => id !== trackId));
      await refreshCatalog(true);
      showToast(result.liked ? 'Added to Liked Songs' : 'Removed from Liked Songs');
    } catch (err) { showToast(err instanceof Error ? err.message : 'Could not update like'); }
  }, [refreshCatalog, showToast]);
  const isLiked = useCallback((trackId: string) => stateRef.current.likes.includes(trackId), []);

  const createPlaylist = useCallback(async (input: PlaylistInput) => {
    const name = input.name.trim();
    if (!name) throw new Error('Playlist name is required');
    const playlist = await createPlaylistApi({ ...input, name });
    await refreshCatalog(true);
    showToast(`Created ${playlist.name}`);
    return playlist;
  }, [refreshCatalog, showToast]);
  const deletePlaylist = useCallback(async (id: string) => {
    try { await deletePlaylistApi(id); await refreshCatalog(true); showToast('Playlist deleted'); }
    catch (err) { showToast(err instanceof Error ? err.message : 'Could not delete playlist'); }
  }, [refreshCatalog, showToast]);
  const renamePlaylist = useCallback(async (id: string, name: string) => {
    try { await updatePlaylistApi(id, { name }); await refreshCatalog(true); showToast('Playlist renamed'); }
    catch (err) { showToast(err instanceof Error ? err.message : 'Could not rename playlist'); }
  }, [refreshCatalog, showToast]);
  const importPlaylist = useCallback(async (url: string) => {
    try {
      const result = await importPlaylistApi(url);
      await refreshCatalog(true);
      openPlaylist(result.playlist.id);
      showToast(`Imported ${result.playlist.name}`);
    } catch (err) { throw err instanceof Error ? err : new Error('Import failed'); }
  }, [refreshCatalog, openPlaylist, showToast]);
  const addToPlaylist = useCallback(async (playlistId: string, trackId: string) => {
    try { await addPlaylistTrackApi(playlistId, trackId); await refreshCatalog(true); showToast('Added to playlist'); }
    catch (err) { showToast(err instanceof Error ? err.message : 'Could not add track'); }
  }, [refreshCatalog, showToast]);
  const removeFromPlaylist = useCallback(async (id: number) => {
    try { await removePlaylistTrackApi(id); await refreshCatalog(true); showToast('Removed from playlist'); }
    catch (err) { showToast(err instanceof Error ? err.message : 'Could not remove track'); }
  }, [refreshCatalog, showToast]);
  const reorderPlaylist = useCallback(async (playlistId: string, rows: PlaylistTrack[]) => {
    try { await reorderPlaylistApi(playlistId, rows.map((row, index) => ({ id: row.id, position: index + 1 }))); await refreshCatalog(true); }
    catch (err) { showToast(err instanceof Error ? err.message : 'Could not reorder playlist'); }
  }, [refreshCatalog, showToast]);

  const addNext = useCallback(async (trackId: string) => {
    try { const rows = await addNextApi(trackId, true); setQueueIds(rows.map((row) => row.track_id)); setCatalog((previous) => previous ? { ...previous, queue: rows } : previous); showToast('Playing next'); }
    catch (err) { showToast(err instanceof Error ? err.message : 'Could not update queue'); }
  }, [showToast]);
  const removeFromQueue = useCallback(async (id: number) => {
    try { const rows = await removeQueueApi(id); setQueueIds(rows.map((row) => row.track_id)); setCatalog((previous) => previous ? { ...previous, queue: rows } : previous); }
    catch (err) { showToast(err instanceof Error ? err.message : 'Could not update queue'); }
  }, [showToast]);
  const clearQueue = useCallback(async () => {
    try { await clearQueueApi(); setQueueIds([]); setCatalog((previous) => previous ? { ...previous, queue: [] } : previous); showToast('Queue cleared'); }
    catch (err) { showToast(err instanceof Error ? err.message : 'Could not clear queue'); }
  }, [showToast]);
  const reorderQueue = useCallback(async (ids: string[]) => { await replaceQueue(ids); }, [replaceQueue]);
  const clearHistory = useCallback(async () => {
    try { await clearHistoryApi(); await refreshCatalog(true); showToast('Listening history cleared'); }
    catch (err) { showToast(err instanceof Error ? err.message : 'Could not clear history'); }
  }, [refreshCatalog, showToast]);

  const getPlaylistTracks = useCallback((playlistId: string) => {
    const snapshot = stateRef.current;
    if (playlistId === 'liked') return snapshot.likes.map((id: string) => snapshot.tracks.find((item: Track) => item.id === id)).filter(Boolean) as Track[];
    return snapshot.playlistTracks
      .filter((row: PlaylistTrack) => row.playlist_id === playlistId)
      .sort((a: PlaylistTrack, b: PlaylistTrack) => a.position - b.position)
      .map((row: PlaylistTrack) => snapshot.tracks.find((item: Track) => item.id === row.track_id))
      .filter(Boolean) as Track[];
  }, []);
  const playlistTrackRows = useCallback((playlistId: string) => stateRef.current.playlistTracks
    .filter((row: PlaylistTrack) => row.playlist_id === playlistId)
    .sort((a: PlaylistTrack, b: PlaylistTrack) => a.position - b.position), []);

  useEffect(() => { void refreshCatalog(); }, [refreshCatalog]);
  useEffect(() => {
    const mirror = loadState<{
      settings?: Settings;
      likes?: string[];
      queueIds?: string[];
      currentTrackId?: string | null;
    } | null>(null);
    if (!mirror) return;
    if (mirror.settings) {
      setSettings(mirror.settings);
      setVolumeState(Number(mirror.settings.volume ?? 0.72));
      setMuted(Boolean(mirror.settings.muted));
      setShuffle(Boolean(mirror.settings.shuffle));
      setRepeatMode((mirror.settings.repeat_mode || 'off') as RepeatMode);
      setLyricsOffset(Number(mirror.settings.lyrics_offset || 0));
      setLyricsSource(String(mirror.settings.lyrics_source || '0'));
    }
    if (Array.isArray(mirror.likes)) setLikes(mirror.likes);
    if (Array.isArray(mirror.queueIds)) setQueueIds(mirror.queueIds);
    if (mirror.currentTrackId) setCurrentTrackId(mirror.currentTrackId);
  }, []);
  useEffect(() => {
    saveState({ settings, likes, queueIds, currentTrackId, savedAt: new Date().toISOString() });
  }, [settings, likes, queueIds, currentTrackId]);
  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 1024);
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  useEffect(() => {
    const audio = new Audio();
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = volume;
    audio.muted = muted;
    const onError = () => { setIsPlaying(false); showToast('This preview is unavailable. Try another track.'); };
    audio.addEventListener('error', onError);
    audioRef.current = audio;
    return () => { audio.pause(); audio.removeEventListener('error', onError); audio.src = ''; audioRef.current = null; };
  }, [showToast]);
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;
    if (audio.src !== currentTrack.preview_url) {
      audio.src = currentTrack.preview_url;
      audio.load();
    }
    try { audio.currentTime = 0; } catch { /* not ready */ }
  }, [currentTrack?.id, currentTrack?.preview_url]);
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;
    if (isPlaying) audio.play().catch(() => { setIsPlaying(false); showToast('Tap play again to start audio'); });
    else audio.pause();
  }, [isPlaying, currentTrack?.id, showToast]);
  useEffect(() => {
    const audio = audioRef.current;
    if (audio) { audio.volume = muted ? 0 : volume; audio.muted = muted; }
  }, [volume, muted]);
  useEffect(() => { endHandlerRef.current = handleTrackEnd; }, [handleTrackEnd]);
  useEffect(() => {
    if (!isPlaying || !currentTrack) return;
    const started = performance.now();
    const startAt = currentTimeRef.current;
    const max = currentTrack.duration || 1;
    const timer = window.setInterval(() => {
      const elapsed = (performance.now() - started) / 1000;
      const next = startAt + elapsed;
      if (next >= max) endHandlerRef.current();
      else { currentTimeRef.current = next; setCurrentTime(next); }
    }, 100);
    return () => window.clearInterval(timer);
  }, [isPlaying, currentTrack?.id, currentTrack?.duration, clockEpoch]);
  useEffect(() => { setLyricsData(null); setSelectedSource(0); setLyricsError(''); }, [currentTrackId]);
  useEffect(() => {
    document.title = currentTrack && isPlaying ? `${currentTrack.title} • Adu` : 'Adu — Music & Lyrics';
    if ('mediaSession' in navigator && currentTrack) {
      navigator.mediaSession.metadata = new MediaMetadata({ title: currentTrack.title, artist: currentTrack.artist, album: currentTrack.album, artwork: [{ src: currentTrack.artwork_url, sizes: '600x600', type: 'image/jpeg' }] });
      navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
    }
  }, [currentTrack, isPlaying]);

  const value = useMemo<MusicContextValue>(() => ({
    catalog, tracks, playlists, playlistTracks, likes, queue, queueIds, queueTracks, history, settings,
    likedTracks, currentTrack, currentTrackId, isPlaying, currentTime, duration, volume, muted, shuffle,
    repeatMode, lyricsOffset, lyricsSource, loading, error, view, backStack, selectedPlaylistId,
    selectedArtist, searchQuery, searchResults, searchLoading, lyricsOpen, lyricsData, lyricsLoading,
    lyricsError, selectedSource, queueOpen, addModalOpen, addModalTrack, settingsOpen, statsOpen,
    profileOpen, contextMenu, mobilePlayerOpen, isMobile, toast, profile, research, saveLocalProfile, refreshCatalog, showToast, patchSettings,
    playTrack, togglePlay, next, prev, seek, setVolume, toggleMute, toggleShuffle, cycleRepeat, toggleLike,
    isLiked, createPlaylist, deletePlaylist, renamePlaylist, importPlaylist, addToPlaylist,
    removeFromPlaylist, reorderPlaylist, replaceQueue, addNext, removeFromQueue, clearQueue, reorderQueue,
    clearHistory, getPlaylistTracks, playlistTrackRows, performSearch, goSearch, setSearchQuery, openView,
    goBack, openPlaylist, openArtist, openStats, openSettings, setSettingsOpen, setProfileOpen,
    openNowPlaying, closeNowPlaying, openLyrics, closeLyrics, retryLyrics, setLyricsSourceIndex,
    nudgeLyrics, openQueue, closeQueue, openAddToPlaylist, closeAddToPlaylist, openContextMenu,
    closeContextMenu,
  }), [
    catalog, tracks, playlists, playlistTracks, likes, queue, queueIds, queueTracks, history, settings,
    likedTracks, currentTrack, currentTrackId, isPlaying, currentTime, duration, volume, muted, shuffle,
    repeatMode, lyricsOffset, lyricsSource, loading, error, view, backStack, selectedPlaylistId,
    selectedArtist, searchQuery, searchResults, searchLoading, lyricsOpen, lyricsData, lyricsLoading,
    lyricsError, selectedSource, queueOpen, addModalOpen, addModalTrack, settingsOpen, statsOpen,
    profileOpen, contextMenu, mobilePlayerOpen, isMobile, toast, profile, research, saveLocalProfile, refreshCatalog, showToast, patchSettings,
    playTrack, togglePlay, next, prev, seek, setVolume, toggleMute, toggleShuffle, cycleRepeat, toggleLike,
    isLiked, createPlaylist, deletePlaylist, renamePlaylist, importPlaylist, addToPlaylist,
    removeFromPlaylist, reorderPlaylist, replaceQueue, addNext, removeFromQueue, clearQueue, reorderQueue,
    clearHistory, getPlaylistTracks, playlistTrackRows, performSearch, goSearch, openView, goBack,
    openPlaylist, openArtist, openStats, openSettings, openNowPlaying, closeNowPlaying, openLyrics,
    closeLyrics, retryLyrics, setLyricsSourceIndex, nudgeLyrics, openQueue, closeQueue,
    openAddToPlaylist, closeAddToPlaylist, openContextMenu, closeContextMenu,
  ]);

  return <MusicContext.Provider value={value}>{children}</MusicContext.Provider>;
}

export const useMusic = () => {
  const context = useContext(MusicContext);
  if (!context) throw new Error('useMusic must be used inside MusicProvider');
  return context;
};
