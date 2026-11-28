import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3, ChevronLeft, Clock3, Headphones, Heart, Link2, ListMusic, Loader2,
  Mic2, MoreHorizontal, Pause, Play, Plus, Search, Share2, Shuffle, SkipBack,
  SkipForward, Sparkles, Trash2, X,
} from 'lucide-react';
import { useMusic } from '../context/MusicContext';
import { cx, firstName, formatNumber, formatTime, greeting, hexToRgba, timeAgo } from '../lib/utils';
import { EmptyState, IconButton, MediaCard, PlaylistCover, Range, SectionHeader, Skeleton, TrackRow } from '../components/UI';
import type { Playlist, Track } from '../types';

const fadeUp = { initial: { opacity: 0, scale: .995 }, animate: { opacity: 1, scale: 1 }, transition: { duration: .42, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] } };

export function HomeView() {
  const { tracks, playlists, settings, profile, research, getPlaylistTracks, playTrack, openPlaylist, showToast } = useMusic();
  const featured = playlists.filter((playlist) => playlist.imported_from === 'featured').slice(0, 3);
  const popular = playlists.filter((playlist) => playlist.imported_from === 'featured').slice(3).concat(playlists.filter((playlist) => playlist.imported_from !== 'featured').slice(0, 4)).slice(0, 8);
  const jumpBack = [...tracks].sort((a, b) => Number(b.plays || 0) - Number(a.plays || 0)).slice(0, 10);
  const newReleases = [...tracks].sort((a, b) => new Date(b.release_date || 0).getTime() - new Date(a.release_date || 0).getTime()).slice(0, 10);
  const curated = playlists.filter((playlist) => playlist.imported_from === 'spotify import').slice(0, 8);

  const playPlaylist = (playlist: Playlist) => {
    const list = getPlaylistTracks(playlist.id);
    if (!list.length) { showToast('This playlist is empty'); return; }
    void playTrack(list[0], list);
  };
  const playFeatured = () => { if (featured[0]) playPlaylist(featured[0]); };

  return (
    <motion.div {...fadeUp} className="pb-10">
      <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-white/35">Welcome back</p>
      <h1 className="mt-2 font-display text-[clamp(2rem,4vw,3.4rem)] font-black leading-none tracking-tight text-white">{greeting()}, {firstName(profile?.name || settings.user_name || 'friend')}</h1>

      {profile && research && (
        <section className="mt-8 rounded-2xl border border-white/10 bg-white/[.03] p-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/30">Built from your answers</p>
              <h2 className="mt-2 font-display text-2xl font-black tracking-tight">Research for {profile.name} in {profile.location}</h2>
              <p className="mt-1 text-xs text-white/40">Local playlist and song combinations saved on this device.</p>
            </div>
            <span className="hidden text-[10px] font-bold uppercase tracking-[0.16em] text-white/30 sm:block">{research.genres.join(' • ')}</span>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {research.combos.map((combo, index) => {
              const matched = tracks.filter((track) => track.genre === combo.genre).slice(0, combo.count);
              const fallback = tracks.slice(index * 4, index * 4 + combo.count);
              const comboTracks = matched.length ? matched : fallback;
              return (
                <button key={combo.name} type="button" onClick={() => comboTracks[0] && void playTrack(comboTracks[0], comboTracks)} className="rounded-xl border border-white/10 bg-black/20 p-4 text-left transition hover:bg-white/[.06]">
                  <p className="truncate text-sm font-bold text-white/90">{combo.name}</p>
                  <p className="mt-1 text-[11px] text-white/40">{combo.genre} • {comboTracks.length} songs</p>
                </button>
              );
            })}
          </div>
        </section>
      )}

      <section className="mt-8">
        <div className="mb-4 flex items-center justify-between"><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/30">Featured collections</p><button type="button" onClick={playFeatured} className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-white/45 hover:text-white"><Play size={11} fill="currentColor" />Play featured</button></div>
        <div className="no-scrollbar flex snap-x gap-4 overflow-x-auto pb-2">
          {featured.map((playlist, index) => (
            <motion.button key={playlist.id} type="button" whileHover={{ y: -4 }} onClick={() => openPlaylist(playlist.id)} className="relative min-w-[300px] flex-1 snap-start overflow-hidden rounded-2xl border border-white/10 p-5 text-left sm:min-w-[340px]" style={{ backgroundColor: hexToRgba(playlist.accent, .14) }}>
              <span className="rounded-full border border-white/10 bg-black/30 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-white/60">Playlist</span>
              <h3 className="mt-7 max-w-[75%] font-display text-[clamp(1.4rem,2.4vw,2.1rem)] font-black leading-tight tracking-tight">{playlist.name}</h3>
              <p className="mt-3 max-w-[80%] text-[11px] uppercase leading-relaxed tracking-[0.08em] text-white/40">{playlist.description}</p>
              <div className="mt-7 flex items-center gap-2"><span className="rounded-full bg-black/35 px-3 py-2 text-[9px] font-bold uppercase tracking-wider text-white/60">{playlist.display_count} tracks</span><span className="truncate text-[9px] font-bold uppercase tracking-wider text-white/30">by {playlist.owner}</span></div>
              <span role="button" tabIndex={0} aria-label={`Play ${playlist.name}`} onClick={(event) => { event.stopPropagation(); playPlaylist(playlist); }} onKeyDown={(event) => { if (event.key === 'Enter') { event.stopPropagation(); playPlaylist(playlist); } }} className="absolute right-5 top-5 grid h-11 w-11 place-items-center rounded-full bg-white text-black shadow-xl transition hover:scale-110"><Play size={17} fill="currentColor" className="ml-0.5" /></span>
              <span className="absolute -bottom-10 -right-8 h-32 w-32 rounded-full bg-white/5 blur-2xl" />
              {index === 0 && <span className="absolute bottom-5 right-5 h-1.5 w-16 rounded-full bg-white/60" />}
            </motion.button>
          ))}
        </div>
      </section>

      <div className="my-8 h-px bg-white/10" />

      <section>
        <SectionHeader title="Jump back in" subtitle="Your most played tracks" />
        <div className="no-scrollbar flex gap-4 overflow-x-auto pb-3">
          {jumpBack.map((track) => (
            <div key={track.id} className="w-[150px] shrink-0 sm:w-[170px]">
              <MediaCard title={track.title} subtitle={track.artist} image={track.artwork_url} accent={track.accent} onPlay={() => void playTrack(track, jumpBack)} onClick={() => void playTrack(track, jumpBack)} />
            </div>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <SectionHeader title="Popular playlists" action="Play featured" onAction={playFeatured} />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
          {popular.map((playlist) => <MediaCard key={playlist.id} title={playlist.name} subtitle={playlist.owner} image={playlist.cover_url} accent={playlist.accent} badge={`${playlist.display_count} tracks`} onPlay={() => playPlaylist(playlist)} onClick={() => openPlaylist(playlist.id)} />)}
        </div>
      </section>

      <section className="mt-10">
        <SectionHeader title="New releases" action="Play all" onAction={() => newReleases[0] && void playTrack(newReleases[0], newReleases)} />
        <div className="no-scrollbar flex gap-4 overflow-x-auto pb-3">
          {newReleases.map((track) => <div key={track.id} className="w-[150px] shrink-0 sm:w-[170px]"><MediaCard title={track.title} subtitle={track.artist} image={track.artwork_url} accent={track.accent} onPlay={() => void playTrack(track, newReleases)} onClick={() => void playTrack(track, newReleases)} /></div>)}
        </div>
      </section>

      <section className="mt-10">
        <SectionHeader title="Your curated mixes" action="Open library" onAction={() => useMusicOpenLibrary()} />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
          {curated.map((playlist) => <MediaCard key={playlist.id} title={playlist.name} subtitle={playlist.owner} image={playlist.cover_url} accent={playlist.accent} onPlay={() => playPlaylist(playlist)} onClick={() => openPlaylist(playlist.id)} />)}
        </div>
      </section>
    </motion.div>
  );
}
let openLibraryHook: (() => void) | null = null;
export function registerOpenLibraryHook(fn: () => void) { openLibraryHook = fn; }
const useMusicOpenLibrary = () => { if (openLibraryHook) openLibraryHook(); };

export function SearchView() {
  const {
    searchQuery, setSearchQuery, performSearch, searchResults, searchLoading, tracks, playlists,
    playTrack, openPlaylist, openArtist, goSearch,
  } = useMusic();
  useEffect(() => {
    if (!searchQuery.trim()) return;
    const timer = window.setTimeout(() => { void performSearch(searchQuery); }, 350);
    return () => window.clearTimeout(timer);
  }, [searchQuery, performSearch]);
  const genres = Array.from(new Set(tracks.map((track) => track.genre).filter(Boolean))).slice(0, 12);
  const quickLinks = playlists.slice(0, 8);
  const results = searchResults?.tracks || [];
  const resultPlaylists = searchResults?.playlists || [];
  const top = results[0];

  return (
    <motion.div {...fadeUp} className="pb-10">
      <form onSubmit={(event) => { event.preventDefault(); void performSearch(searchQuery); }} className="relative mb-7 max-w-2xl">
        <Search size={18} className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-white/35" />
        <input autoFocus value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Artists, songs, albums or genres" className="h-14 w-full rounded-2xl border border-white/10 bg-white/[.06] pl-13 pr-5 text-base font-semibold text-white outline-none placeholder:text-white/25 focus:border-white/25 focus:bg-white/[.09]" />
        {searchLoading && <Loader2 size={17} className="absolute right-5 top-1/2 -translate-y-1/2 animate-spin text-white/40" />}
      </form>

      {!searchQuery.trim() ? (
        <>
          <SectionHeader title="Browse all" subtitle="Genres from your library" />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
            {genres.map((genre, index) => {
              const palette = ['#7c5cff', '#22d3ee', '#ff5f8f', '#facc15', '#34d399', '#a78bfa'];
              const color = palette[index % palette.length];
              return <button key={genre} type="button" onClick={() => goSearch(genre)} className="relative h-32 overflow-hidden rounded-2xl border border-white/10 p-4 text-left transition hover:-translate-y-1" style={{ backgroundColor: hexToRgba(color, .18) }}><span className="font-display text-xl font-black">{genre}</span><span className="absolute -bottom-4 -right-3 rotate-[-18deg] text-6xl opacity-20">♪</span></button>;
            })}
          </div>
          <section className="mt-9"><SectionHeader title="Quick links" /><div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">{quickLinks.map((playlist) => <button key={playlist.id} type="button" onClick={() => openPlaylist(playlist.id)} className="flex items-center gap-3 overflow-hidden rounded-xl border border-white/[.07] bg-white/[.04] text-left transition hover:bg-white/[.08]"><PlaylistCover playlist={playlist} className="h-14 w-14" rounded="rounded-none" /><span className="truncate pr-3 text-xs font-bold text-white/80">{playlist.name}</span></button>)}</div></section>
        </>
      ) : searchLoading && !searchResults ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">{Array.from({ length: 8 }).map((_, index) => <Skeleton key={index} className="aspect-square" />)}</div>
      ) : !results.length && !resultPlaylists.length ? (
        <EmptyState icon={<Search size={22} />} title={`No results for “${searchQuery}”`} description="Try an artist, a song title, or a genre. Search also checks the iTunes catalog and adds new previews to your library." action={<button type="button" onClick={() => setSearchQuery('')} className="rounded-full bg-white px-5 py-2.5 text-xs font-bold text-black">Clear search</button>} />
      ) : (
        <>
          {top && (
            <section className="mb-9"><SectionHeader title="Top result" /><div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[.04] p-6 sm:p-8"><div className="relative z-10 flex items-center gap-5"><img src={top.artwork_url} alt="" className="h-24 w-24 rounded-2xl object-cover shadow-2xl sm:h-28 sm:w-28" /><div className="min-w-0"><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/40">Song</p><h2 className="mt-2 truncate font-display text-3xl font-black sm:text-5xl">{top.title}</h2><button type="button" onClick={() => openArtist(top.artist)} className="mt-2 text-sm text-white/50 hover:text-white">{top.artist} • {top.album}</button></div><button type="button" onClick={() => void playTrack(top, results)} className="ml-auto hidden h-14 w-14 shrink-0 place-items-center rounded-full bg-white text-black shadow-xl transition hover:scale-110 sm:grid"><Play size={20} fill="currentColor" className="ml-0.5" /></button></div><div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full blur-3xl" style={{ background: hexToRgba(top.accent, .25) }} /></div></section>
          )}
          {resultPlaylists.length > 0 && <section className="mb-9"><SectionHeader title="Featured playlists" action="Play all" onAction={() => { const list = resultPlaylists.flatMap((playlist) => useMusicGetPlaylistTracks(playlist.id)); if (list[0]) void playTrack(list[0], list); }} /><div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">{resultPlaylists.map((playlist) => <MediaCard key={playlist.id} title={playlist.name} subtitle={playlist.owner} image={playlist.cover_url} accent={playlist.accent} badge={`${playlist.display_count} tracks`} onClick={() => openPlaylist(playlist.id)} onPlay={() => { const list = useMusicGetPlaylistTracks(playlist.id); if (list[0]) void playTrack(list[0], list); }} />)}</div></section>}
          <section><SectionHeader title="More audio results" action="Play all" onAction={() => results[0] && void playTrack(results[0], results)} /><div className="rounded-2xl border border-white/[.06] bg-black/20 p-2">{results.slice(0, 20).map((track, index) => <TrackRow key={track.id} track={track} index={index} list={results} />)}</div></section>
        </>
      )}
    </motion.div>
  );
}
let getPlaylistTracksHook: ((id: string) => Track[]) | null = null;
export function registerGetPlaylistTracksHook(fn: (id: string) => Track[]) { getPlaylistTracksHook = fn; }
const useMusicGetPlaylistTracks = (id: string) => getPlaylistTracksHook ? getPlaylistTracksHook(id) : [];

export function LibraryView() {
  const { playlists, openPlaylist, importPlaylist, createPlaylist, renamePlaylist, deletePlaylist, showToast } = useMusic();
  const [url, setUrl] = useState('');
  const [importError, setImportError] = useState('');
  const [importing, setImporting] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [emoji, setEmoji] = useState('🎧');
  const [createError, setCreateError] = useState('');
  const [creating, setCreating] = useState(false);

  const doImport = async () => {
    if (!/open\.spotify\.com\/playlist\//.test(url.trim())) { setImportError('Paste a valid Spotify playlist URL.'); return; }
    setImporting(true); setImportError('');
    try { await importPlaylist(url.trim()); setUrl(''); }
    catch (err) { setImportError(err instanceof Error ? err.message : 'Import failed'); }
    finally { setImporting(false); }
  };
  const doCreate = async () => {
    if (!name.trim()) { setCreateError('Playlist name is required.'); return; }
    setCreating(true); setCreateError('');
    try { await createPlaylist({ name: name.trim(), description: description.trim() || 'A fresh playlist.', emoji, accent: '#7c5cff', imported_from: 'local' }); setName(''); setDescription(''); setCreateOpen(false); }
    catch (err) { setCreateError(err instanceof Error ? err.message : 'Could not create playlist'); }
    finally { setCreating(false); }
  };
  const menu = (playlist: Playlist) => {
    const choice = window.prompt(`Playlist: ${playlist.name}\nType a new name to rename, or type DELETE to remove it.`, playlist.name);
    if (choice === null) return;
    if (choice.trim().toUpperCase() === 'DELETE') {
      if (playlist.is_system) { showToast('Liked Songs cannot be deleted'); return; }
      if (window.confirm(`Delete “${playlist.name}”?`)) void deletePlaylist(playlist.id);
    } else if (choice.trim() && choice.trim() !== playlist.name) void renamePlaylist(playlist.id, choice.trim());
  };

  return (
    <motion.div {...fadeUp} className="pb-10">
      <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-white/35">Your collection</p>
      <h1 className="mt-2 font-display text-[clamp(2.2rem,4vw,3.5rem)] font-black tracking-tight">Library</h1>
      <div className="mt-7 grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,.85fr)]">
        <section className="rounded-[26px] border border-white/[.07] bg-white/[.03] p-5 sm:p-6">
          <div className="flex items-center gap-2"><Link2 size={17} className="text-white/60" /><h2 className="font-display text-lg font-black">Import playlist</h2></div>
          <p className="mt-2 text-xs text-white/40">Paste a Spotify playlist URL. We read its title and cover, then build a clean, editable playlist.</p>
          <input value={url} onChange={(event) => { setUrl(event.target.value); setImportError(''); }} placeholder="https://open.spotify.com/playlist/..." className="mt-4 h-11 w-full rounded-xl border border-white/10 bg-black/30 px-4 text-sm outline-none placeholder:text-white/25 focus:border-white/25" />
          {importError && <p className="mt-2 text-xs text-[#ff8fa8]">{importError}</p>}
          <button type="button" disabled={importing} onClick={() => void doImport()} className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-white/90 text-xs font-black text-black transition hover:bg-white disabled:opacity-60">{importing ? <Loader2 size={15} className="animate-spin" /> : <Plus size={15} />}Add to library</button>
        </section>
        <section className="relative overflow-hidden rounded-2xl border border-white/[.07] bg-white/[.03] p-5 sm:p-6">
          <Sparkles size={20} className="text-white/60" /><h2 className="mt-4 font-display text-lg font-black">Make it yours</h2><p className="mt-2 text-xs leading-relaxed text-white/40">Create a playlist, reorder songs, and keep every change in your library.</p>
          <button type="button" onClick={() => setCreateOpen(true)} className="mt-5 rounded-full bg-white px-5 py-2.5 text-xs font-black text-black transition hover:scale-105">Create playlist</button>
        </section>
      </div>

      <section className="mt-9"><div className="mb-4 flex items-center justify-between"><h2 className="font-display text-2xl font-black">Stored playlists</h2><span className="text-xs text-white/30">{playlists.length} collections</span></div>
        {playlists.length ? <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">{playlists.map((playlist) => (
          <div key={playlist.id} className="group relative">
            <MediaCard title={playlist.name} subtitle={playlist.owner} image={playlist.cover_url} accent={playlist.accent} badge={`${playlist.display_count} tracks`} onClick={() => openPlaylist(playlist.id)} onPlay={() => { const list = useMusicGetPlaylistTracks(playlist.id); if (list[0]) void useMusicPlayTrack(list[0], list); }} />
            <button type="button" aria-label={`Options for ${playlist.name}`} onClick={() => menu(playlist)} className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-black/60 text-white/70 opacity-0 backdrop-blur transition group-hover:opacity-100"><MoreHorizontal size={15} /></button>
          </div>
        ))}</div> : <EmptyState title="No playlists yet" description="Create one or import a Spotify playlist to get started." />}
      </section>

      {createOpen && <div className="fixed inset-0 z-[64] grid place-items-center p-4"><button type="button" aria-label="Close" onClick={() => setCreateOpen(false)} className="absolute inset-0 bg-black/70 backdrop-blur-md" /><motion.div initial={{ opacity: 0, y: 20, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }} className="relative w-full max-w-md rounded-[28px] border border-white/10 bg-[#111114] p-6 shadow-2xl"><div className="flex items-center justify-between"><h2 className="font-display text-xl font-black">Create playlist</h2><IconButton label="Close" onClick={() => setCreateOpen(false)}><X size={17} /></IconButton></div><div className="mt-5 space-y-4"><label className="block"><span className="text-xs font-bold text-white/55">Name</span><input value={name} onChange={(event) => { setName(event.target.value); setCreateError(''); }} className="mt-2 h-11 w-full rounded-xl border border-white/10 bg-black/30 px-3 text-sm outline-none focus:border-white/25" placeholder="Midnight drive" /></label><label className="block"><span className="text-xs font-bold text-white/55">Description</span><textarea value={description} onChange={(event) => setDescription(event.target.value)} className="mt-2 h-24 w-full resize-none rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm outline-none focus:border-white/25" placeholder="What is the mood?" /></label><label className="block"><span className="text-xs font-bold text-white/55">Cover emoji</span><input value={emoji} onChange={(event) => setEmoji(event.target.value.slice(0, 2))} className="mt-2 h-11 w-20 rounded-xl border border-white/10 bg-black/30 px-3 text-center text-xl outline-none focus:border-white/25" /></label>{createError && <p className="text-xs text-[#ff8fa8]">{createError}</p>}<button type="button" disabled={creating} onClick={() => void doCreate()} className="h-11 w-full rounded-xl bg-white text-xs font-black text-black disabled:opacity-60">{creating ? 'Creating…' : 'Create playlist'}</button></div></motion.div></div>}
    </motion.div>
  );
}
let playTrackHook: ((track: Track, list?: Track[]) => void) | null = null;
export function registerPlayTrackHook(fn: (track: Track, list?: Track[]) => void) { playTrackHook = fn; }
const useMusicPlayTrack = (track: Track, list?: Track[]) => { if (playTrackHook) playTrackHook(track, list); };

export function PlaylistDetailView() {
  const {
    selectedPlaylistId, playlists, getPlaylistTracks, playlistTrackRows, playTrack, goBack,
    goSearch, deletePlaylist, showToast, toggleLike, isLiked,
  } = useMusic();
  const playlist = playlists.find((item) => item.id === selectedPlaylistId);
  const list = selectedPlaylistId ? getPlaylistTracks(selectedPlaylistId) : [];
  const rows = selectedPlaylistId ? playlistTrackRows(selectedPlaylistId) : [];
  if (!playlist) return <EmptyState title="Playlist not found" description="Choose a playlist from the sidebar or your library." action={<button type="button" onClick={goBack} className="rounded-full bg-white px-5 py-2.5 text-xs font-bold text-black">Go back</button>} />;
  const playAll = () => { if (list[0]) void playTrack(list[0], list); else showToast('This playlist is empty'); };
  return (
    <motion.div {...fadeUp} className="-mx-4 -mt-2 pb-10 sm:-mx-6">
      <div className="relative overflow-hidden px-5 pb-8 pt-5 sm:px-8" style={{ backgroundColor: hexToRgba(playlist.accent, .12) }}>
        <button type="button" onClick={goBack} className="mb-6 flex items-center gap-2 text-xs font-bold text-white/50 hover:text-white"><ChevronLeft size={15} />Back</button>
        <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-end">
          <PlaylistCover playlist={playlist} className="h-36 w-36 shadow-[0_24px_60px_rgba(0,0,0,.5)] sm:h-48 sm:w-48" rounded="rounded-[24px]" />
          <div className="min-w-0"><p className="text-[10px] font-bold uppercase tracking-[0.22em] text-white/50">Playlist</p><h1 className="mt-2 break-words font-display text-[clamp(2.4rem,6vw,5.4rem)] font-black leading-[.95] tracking-tight">{playlist.name}</h1><p className="mt-4 text-xs text-white/55">{playlist.owner} • {list.length || playlist.display_count} tracks</p><p className="mt-2 max-w-2xl text-xs leading-relaxed text-white/35">{playlist.description}</p></div>
        </div>
      </div>
      <div className="px-5 sm:px-8">
        <div className="flex flex-wrap items-center gap-3 py-6"><button type="button" onClick={playAll} className="grid h-12 w-12 place-items-center rounded-full bg-white text-black shadow-xl transition hover:scale-105"><Play size={19} fill="currentColor" className="ml-0.5" /></button><span className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/35">Play whole playlist</span><button type="button" onClick={() => goSearch('')} className="ml-auto rounded-full border border-white/10 px-4 py-2 text-xs font-bold text-white/60 hover:bg-white/5 hover:text-white">Find songs</button>{!playlist.is_system && <button type="button" onClick={() => { if (window.confirm(`Delete “${playlist.name}”?`)) void deletePlaylist(playlist.id); }} className="rounded-full border border-white/10 px-4 py-2 text-xs font-bold text-white/60 hover:bg-white/5 hover:text-white">Delete</button>}</div>
        <div className="mb-2 grid grid-cols-[32px_48px_minmax(0,1.35fr)_minmax(0,1fr)_96px_96px] gap-4 border-b border-white/[.07] px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-white/25"><span>#</span><span /><span>Title</span><span>Album</span><span className="text-right">Like</span><span className="text-right">Time</span></div>
        {list.length ? <div className="space-y-0.5">{list.map((track, index) => <TrackRow key={`${track.id}-${index}`} track={track} index={index} list={list} />)}</div> : <EmptyState icon={<Plus size={22} />} title="Nothing here yet" description="Search for songs and use the menu to add them to this playlist." action={<button type="button" onClick={() => goSearch('')} className="rounded-full bg-white px-5 py-2.5 text-xs font-bold text-black">Find songs</button>} />}
        {rows.length > 0 && <p className="mt-5 text-[10px] text-white/25">Tip: hover a row to reorder or remove songs. {rows.length} editable entries.</p>}
      </div>
    </motion.div>
  );
}

export function ArtistView() {
  const { selectedArtist, tracks, playlists, playTrack, openPlaylist, goBack } = useMusic();
  const name = selectedArtist || 'Artist';
  const artistTracks = tracks.filter((track) => track.artist.toLowerCase().includes(name.toLowerCase()));
  const popular = artistTracks.length ? artistTracks : tracks.slice(0, 8);
  const listeners = popular.reduce((sum, track) => sum + Number(track.plays || 0), 0);
  const featured = playlists.slice(0, 6);
  const more = tracks.filter((track) => !popular.includes(track)).slice(0, 8);
  return (
    <motion.div {...fadeUp} className="pb-10">
      <button type="button" onClick={goBack} className="mb-5 flex items-center gap-2 text-xs font-bold text-white/50 hover:text-white"><ChevronLeft size={15} />Back</button>
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[.04] p-7 sm:p-10"><p className="text-[10px] font-bold uppercase tracking-[0.22em] text-white/40">Artist</p><h1 className="mt-3 font-display text-[clamp(2.8rem,7vw,6rem)] font-black leading-none tracking-tight">{name}</h1><p className="mt-4 text-xs text-white/45">{formatNumber(listeners)} catalog plays • {popular.length} songs</p><button type="button" onClick={() => popular[0] && void playTrack(popular[0], popular)} className="mt-6 flex items-center gap-2 rounded-full bg-white px-6 py-3 text-xs font-black text-black transition hover:scale-105"><Play size={14} fill="currentColor" />Play popular</button><div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[#7c5cff]/20 blur-3xl" /></div>
      <section className="mt-9"><SectionHeader title="Popular" /><div className="rounded-2xl border border-white/[.06] bg-black/20 p-2">{popular.map((track, index) => <TrackRow key={track.id} track={track} index={index} showAlbum={false} list={popular} />)}</div></section>
      <section className="mt-9"><SectionHeader title="Featured playlists" /><div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">{featured.map((playlist) => <MediaCard key={playlist.id} title={playlist.name} subtitle={playlist.owner} image={playlist.cover_url} accent={playlist.accent} onClick={() => openPlaylist(playlist.id)} />)}</div></section>
      <section className="mt-9"><SectionHeader title="More audio results" /><div className="rounded-2xl border border-white/[.06] bg-black/20 p-2">{more.map((track, index) => <TrackRow key={track.id} track={track} index={index} list={more} />)}</div></section>
    </motion.div>
  );
}

export function StatsView() {
  const { history, tracks, clearHistory, goBack } = useMusic();
  const stats = useMemo(() => {
    const totalPlays = history.length;
    const minutes = Math.round(history.reduce((sum, item) => sum + Number(item.play_seconds || 0), 0) / 60);
    const unique = new Set(history.map((item) => item.track_id)).size;
    const counts: Record<string, number> = {};
    const genres: Record<string, number> = {};
    for (const item of history) {
      counts[item.track_id] = (counts[item.track_id] || 0) + 1;
      const track = tracks.find((entry) => entry.id === item.track_id);
      if (track) genres[track.genre] = (genres[track.genre] || 0) + 1;
    }
    const topTracks = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([id, count]) => ({ track: tracks.find((entry) => entry.id === id), count })).filter((entry) => entry.track);
    const topGenres = Object.entries(genres).sort((a, b) => b[1] - a[1]).slice(0, 5);
    return { totalPlays, minutes, unique, topTracks, topGenres };
  }, [history, tracks]);
  return (
    <motion.div {...fadeUp} className="pb-10">
      <button type="button" onClick={goBack} className="mb-5 flex items-center gap-2 text-xs font-bold text-white/50 hover:text-white"><ChevronLeft size={15} />Back</button>
      <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-white/35">On your phone, all yours</p>
      <div className="mt-2 flex items-end justify-between gap-4"><h1 className="font-display text-[clamp(2.2rem,4vw,3.5rem)] font-black tracking-tight">Listening recap</h1><button type="button" onClick={() => void clearHistory()} className="rounded-full border border-white/10 px-4 py-2 text-xs font-bold text-white/50 hover:bg-white/5 hover:text-white">Clear history</button></div>
      <div className="mt-7 grid gap-4 sm:grid-cols-3">{(() => { const cards: { label: string; value: number; Icon: typeof BarChart3 }[] = [{ label: 'Total plays', value: stats.totalPlays, Icon: BarChart3 }, { label: 'Minutes listened', value: stats.minutes, Icon: Headphones }, { label: 'Unique tracks', value: stats.unique, Icon: Sparkles }]; return cards.map(({ label, value, Icon }) => <div key={label} className="rounded-3xl border border-white/[.07] bg-white/[.03] p-6"><Icon size={20} className="text-white/45" /><p className="mt-5 font-display text-4xl font-black">{formatNumber(value)}</p><p className="mt-1 text-[10px] font-bold uppercase tracking-[0.16em] text-white/35">{label}</p></div>); })()}</div>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <section className="rounded-3xl border border-white/[.07] bg-white/[.03] p-5"><h2 className="font-display text-xl font-black">Top tracks</h2><div className="mt-4 space-y-2">{stats.topTracks.length ? stats.topTracks.map(({ track, count }, index) => track && <div key={track.id} className="flex items-center gap-3 rounded-xl bg-black/20 p-2"><span className="w-5 text-center text-xs text-white/30">{index + 1}</span><img src={track.artwork_url} alt="" className="h-10 w-10 rounded-lg object-cover" /><div className="min-w-0 flex-1"><p className="truncate text-xs font-bold">{track.title}</p><p className="truncate text-[10px] text-white/35">{track.artist}</p></div><span className="text-xs text-white/40">{count}×</span></div>) : <p className="py-8 text-center text-sm text-white/35">Start listening to build your recap.</p>}</div></section>
        <section className="rounded-3xl border border-white/[.07] bg-white/[.03] p-5"><h2 className="font-display text-xl font-black">Top genres</h2><div className="mt-5 space-y-4">{stats.topGenres.length ? stats.topGenres.map(([genre, count], index) => <div key={genre}><div className="flex justify-between text-xs"><span className="font-semibold text-white/70">{genre}</span><span className="text-white/35">{count}</span></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-white/5"><motion.div initial={{ width: 0 }} animate={{ width: `${Math.max(12, 100 - index * 16)}%` }} transition={{ duration: .8, ease: [0.22, 1, 0.36, 1] }} className="h-full rounded-full bg-white/70" /></div></div>) : <p className="py-8 text-center text-sm text-white/35">No genre data yet.</p>}</div></section>
      </div>
      <section className="mt-6 rounded-3xl border border-white/[.07] bg-white/[.03] p-5"><h2 className="font-display text-xl font-black">Recent activity</h2><div className="mt-4 space-y-1">{history.slice(0, 8).map((item) => { const track = tracks.find((entry) => entry.id === item.track_id); return track && <div key={item.id} className="flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-white/[.04]"><img src={track.artwork_url} alt="" className="h-9 w-9 rounded-lg object-cover" /><div className="min-w-0 flex-1"><p className="truncate text-xs font-bold">{track.title}</p><p className="text-[10px] text-white/30">{timeAgo(item.played_at)} • {formatTime(item.play_seconds)} listened</p></div></div>; })}</div></section>
    </motion.div>
  );
}

export function NowPlayingView() {
  const {
    currentTrack, isPlaying, currentTime, duration, togglePlay, next, prev, seek, toggleLike,
    isLiked, openLyrics, openQueue, goBack, showToast, shuffle, repeatMode, toggleShuffle, cycleRepeat,
  } = useMusic();
  if (!currentTrack) return <EmptyState title="Nothing playing" description="Pick a song from your library to open the immersive player." action={<button type="button" onClick={goBack} className="rounded-full bg-white px-5 py-2.5 text-xs font-bold text-black">Browse music</button>} />;
  const liked = isLiked(currentTrack.id);
  const share = async () => {
    const text = `${currentTrack.title} — ${currentTrack.artist}`;
    const nav = navigator as Navigator & { share?: (data: { title: string; text: string; url: string }) => Promise<void> };
    try { if (typeof nav.share === 'function') await nav.share({ title: 'Adu', text, url: currentTrack.preview_url }); else { await nav.clipboard?.writeText(`${text} ${currentTrack.preview_url}`); showToast('Track link copied'); } } catch { /* dismissed */ }
  };
  return (
    <motion.div {...fadeUp} className="relative -mx-4 -mt-2 flex min-h-[calc(100%-16px)] flex-col overflow-hidden rounded-b-2xl bg-[#0b0b11] px-6 py-5 sm:-mx-6 sm:px-10">
      <button type="button" onClick={goBack} className="flex w-fit items-center gap-2 text-xs font-bold text-white/45 hover:text-white"><ChevronLeft size={15} />Back</button>
      <div className="flex flex-1 flex-col items-center justify-center gap-10 py-8 lg:flex-row lg:gap-16">
        <motion.img key={currentTrack.id} initial={{ opacity: 0, scale: .92, rotate: -3 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 220, damping: 24 }} src={currentTrack.artwork_url} alt={currentTrack.title} className="aspect-square w-[min(62vw,340px)] rounded-[32px] border border-white/10 object-cover shadow-[0_40px_100px_rgba(0,0,0,.65)]" />
        <div className="w-full max-w-md text-center lg:text-left">
          <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-white/40">Now playing</p>
          <h1 className="mt-3 font-display text-[clamp(2.6rem,6vw,5.2rem)] font-black leading-none tracking-tight">{currentTrack.title}</h1>
          <p className="mt-4 text-lg text-white/45">{currentTrack.artist}</p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
            <button type="button" onClick={togglePlay} className="flex h-12 items-center gap-2 rounded-full bg-white px-7 text-sm font-black text-black transition hover:scale-105">{isPlaying ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}{isPlaying ? 'Pause' : 'Play'}</button>
            <IconButton label="Lyrics" onClick={openLyrics} className="h-12 w-12 bg-white/5"><Mic2 size={17} /></IconButton>
            <IconButton label="Share" onClick={() => void share()} className="h-12 w-12 bg-white/5"><Share2 size={16} /></IconButton>
            <IconButton label={liked ? 'Unlike' : 'Like'} active={liked} onClick={() => void toggleLike(currentTrack.id)} className="h-12 w-12 bg-white/5"><Heart size={17} fill={liked ? 'currentColor' : 'none'} className={liked ? 'text-[#ff5f8f]' : ''} /></IconButton>
            <IconButton label="Queue" onClick={openQueue} className="h-12 w-12 bg-white/5"><ListMusic size={17} /></IconButton>
          </div>
          <div className="mt-9"><Range ariaLabel="Seek" value={currentTime} max={duration || 1} onChange={seek} /><div className="mt-2 flex justify-between text-[10px] tabular-nums text-white/35"><span>{formatTime(currentTime)}</span><span>{formatTime(duration)}</span></div></div>
          <div className="mt-5 flex items-center justify-center gap-2 lg:justify-start"><IconButton label="Shuffle" active={shuffle} onClick={toggleShuffle}><Shuffle size={15} /></IconButton><IconButton label="Previous" onClick={prev}><SkipBack size={19} fill="currentColor" /></IconButton><IconButton label="Next" onClick={next}><SkipForward size={19} fill="currentColor" /></IconButton><IconButton label="Repeat" active={repeatMode !== 'off'} onClick={cycleRepeat}><Clock3 size={15} /></IconButton><span className="ml-2 text-[10px] uppercase tracking-[0.16em] text-white/25">Audio only • background video</span></div>
        </div>
      </div>
    </motion.div>
  );
}
