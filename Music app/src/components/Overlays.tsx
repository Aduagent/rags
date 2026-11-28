import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDown, ArrowUp, BarChart3, Check, ChevronDown, Copy, Heart, Link2, ListMusic,
  ListPlus, Loader2, Mic2, MoreHorizontal, Pause, Play, Plus, RefreshCw, Repeat,
  Repeat1, Settings, Share2, Shuffle, SkipBack, SkipForward, Sparkles, Trash2, UserRound, X,
} from 'lucide-react';
import { useMusic } from '../context/MusicContext';
import { cx, formatTime, getActiveLineIndex, hexToRgba, parseLrc, plainLyricsToLines } from '../lib/utils';
import { IconButton, PlaylistCover, Range } from './UI';

function Backdrop({ onClick, className }: { onClick: () => void; className?: string }) {
  return <motion.button type="button" aria-label="Close overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .45, ease: [0.16, 1, 0.3, 1] }} onClick={onClick} className={cx('absolute inset-0 bg-[#03030a]/80 backdrop-blur-xl', className)} />;
}

export function LyricsPanel() {
  const {
    lyricsOpen, lyricsData, lyricsLoading, lyricsError, selectedSource, setLyricsSourceIndex,
    nudgeLyrics, lyricsOffset, currentTime, currentTrack, retryLyrics, closeLyrics, isPlaying,
  } = useMusic();
  const source = lyricsData?.sources?.[selectedSource] || lyricsData?.sources?.[0];
  const lines = useMemo(() => {
    if (source?.syncedLyrics) return parseLrc(source.syncedLyrics);
    return plainLyricsToLines(source?.plainLyrics || lyricsData?.plainLyrics || '');
  }, [source, lyricsData]);
  const active = getActiveLineIndex(lines, currentTime, lyricsOffset);
  const lineRefs = useRef<Array<HTMLParagraphElement | null>>([]);
  useEffect(() => {
    if (active >= 0) lineRefs.current[active]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [active]);

  if (!lyricsOpen) return null;
  return (
    <div className="fixed inset-0 z-[70]">
      <Backdrop onClick={closeLyrics} />
      <motion.section
        initial={{ opacity: 0, y: 40, scale: .94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 28, scale: .96 }}
        transition={{ duration: .62, ease: [0.16, 1, 0.3, 1] }}
        className="glass-panel relative flex h-full w-full flex-col overflow-hidden rounded-none border-0"
      >

        <div className="relative z-10 mx-auto flex h-full w-full max-w-5xl flex-col">
          <div className="flex items-center justify-between border-b border-white/[.08] px-5 py-4 sm:px-8">
            <div className="flex items-center gap-3">
              <img src="/logo.svg" alt="Adu" className="adu-logo h-9 w-9" />
              <div>
                <h2 className="font-display text-sm font-black uppercase tracking-[0.24em] text-white">Synced lyrics</h2>
                <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.2em] text-white/35">Synced lyrics</p>
              </div>
              {lyricsData?.cached && <span className="adu-pill">Cached</span>}
              <span className="adu-pill"><span className="adu-dot" />{lyricsLoading ? 'Loading' : isPlaying ? 'Playing' : 'Ready'}</span>
            </div>
            <IconButton label="Close lyrics" onClick={closeLyrics}><X size={17} /></IconButton>
          </div>
          <div className="flex flex-wrap items-center gap-2 border-b border-white/[.07] px-5 py-3 sm:px-8">
            <select
              aria-label="Lyrics source"
              value={selectedSource}
              onChange={(event) => setLyricsSourceIndex(Number(event.target.value))}
              className="glass-panel max-w-[260px] rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/70 outline-none"
            >
              {(lyricsData?.sources || []).map((item, index) => <option key={`${item.id}-${index}`} value={index} className="bg-[#15151a]">{item.label || `${item.trackName} • ${item.artistName}`}</option>)}
              {!lyricsData?.sources?.length && <option value={0} className="bg-[#15151a]">LRCLIB best match</option>}
            </select>
            <div className="glass-panel ml-auto flex items-center gap-1 rounded-full border border-white/10 bg-white/5 p-1">
              <button type="button" onClick={() => nudgeLyrics(-0.5)} className="rounded-full px-2 py-1 text-[10px] font-bold text-white/50 hover:bg-white/10 hover:text-white">−0.5s</button>
              <span className="min-w-[48px] text-center text-[10px] tabular-nums text-white/60">{lyricsOffset > 0 ? '+' : ''}{lyricsOffset.toFixed(1)}s</span>
              <button type="button" onClick={() => nudgeLyrics(0.5)} className="rounded-full px-2 py-1 text-[10px] font-bold text-white/50 hover:bg-white/10 hover:text-white">+0.5s</button>
            </div>
            <IconButton label="Refresh lyrics" onClick={retryLyrics} className="glass-panel h-8 w-8"><RefreshCw size={13} /></IconButton>
          </div>
          <div className="scroll-area relative flex-1 overflow-y-auto px-6 py-10 sm:px-12">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-[#06060d]/90" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-[#06060d]/90" />
            {lyricsLoading ? (
              <div className="grid h-full place-items-center">
                <div className="w-full max-w-md space-y-5">
                  <div className="adu-progress w-full" />
                  {Array.from({ length: 7 }).map((_, index) => <div key={index} className="mx-auto h-4 animate-pulse rounded-full bg-white/10" style={{ width: `${45 + (index % 4) * 12}%` }} />)}
                </div>
              </div>
            ) : lyricsError ? (
              <div className="grid h-full place-items-center text-center">
                <div>
                  <Mic2 size={34} className="mx-auto mb-4 text-white/25" />
                  <h3 className="font-display text-xl font-bold text-white">Lyrics unavailable</h3>
                  <p className="mx-auto mt-2 max-w-sm text-sm text-white/40">{lyricsError}</p>
                  <button type="button" onClick={retryLyrics} className="mt-5 rounded-full bg-white px-5 py-2.5 text-xs font-bold text-black transition hover:scale-105">Try again</button>
                </div>
              </div>
            ) : lines.length ? (
              <div className="mx-auto flex max-w-3xl flex-col gap-6 py-[32%]">
                {lines.map((line, index) => (
                  <motion.p
                    key={`${line.time}-${index}`}
                    ref={(element) => { lineRefs.current[index] = element; }}
                    animate={{ opacity: index === active ? 1 : index === active + 1 || index === active - 1 ? .42 : .2, scale: index === active ? 1.035 : 1, y: 0 }}
                    transition={{ duration: .5, ease: [0.16, 1, 0.3, 1] }}
                    onClick={() => line.time >= 0 && useMusicSeek(line.time)}
                    className={cx('cursor-pointer text-center font-display text-[clamp(1.2rem,3.4vw,2.1rem)] font-extrabold leading-tight tracking-tight transition-colors', index === active ? 'text-white' : 'text-white/65')}
                  >
                    {line.text}
                  </motion.p>
                ))}
              </div>
            ) : (
              <div className="grid h-full place-items-center text-white/35">Open a track to see synced lyrics.</div>
            )}
          </div>
          <div className="flex items-center justify-between border-t border-white/[.07] px-5 py-3 text-[10px] uppercase tracking-[0.16em] text-white/35 sm:px-8">
            <span>{currentTrack ? `${currentTrack.title} • ${currentTrack.artist}` : 'Adu'}</span>
            <span>{lyricsData?.provider || 'LRCLIB'} • synced</span>
          </div>
        </div>
      </motion.section>
    </div>
  );
}

// Small helper kept outside the component so the lyric click handler stays tidy.
let seekHook: ((time: number) => void) | null = null;
export function registerSeekHook(fn: (time: number) => void) { seekHook = fn; }
const useMusicSeek = (time: number) => { if (seekHook) seekHook(time); };

export function QueueDrawer() {
  const { queueOpen, queue, tracks, currentTrackId, closeQueue, removeFromQueue, clearQueue, reorderQueue, playTrack } = useMusic();
  if (!queueOpen) return null;
  const ids = queue.map((row) => row.track_id);
  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= ids.length) return;
    const next = [...ids];
    [next[index], next[target]] = [next[target], next[index]];
    void reorderQueue(next);
  };
  return (
    <div className="fixed inset-0 z-[65]">
      <Backdrop onClick={closeQueue} />
      <motion.aside initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', stiffness: 260, damping: 30 }} className="glass-panel absolute right-0 top-0 flex h-full w-full max-w-[400px] flex-col border-l border-white/10 bg-[#0c0c0f]/80 shadow-[-30px_0_80px_rgba(0,0,0,.6)]">
        <div className="flex items-center justify-between border-b border-white/[.07] px-5 py-5">
          <div><h2 className="font-display text-xl font-black">Queue</h2><p className="mt-1 text-[11px] text-white/35">{queue.length} tracks • persisted</p></div>
          <IconButton label="Close queue" onClick={closeQueue}><X size={17} /></IconButton>
        </div>
        <div className="scroll-area flex-1 overflow-y-auto p-4">
          <p className="mb-2 px-2 text-[10px] font-bold uppercase tracking-[0.18em] text-white/30">Now playing</p>
          {queue.slice(0, 1).map((row) => {
            const track = tracks.find((item) => item.id === row.track_id);
            return track ? <QueueRow key={row.id} trackTitle={track.title} artist={track.artist} artwork={track.artwork_url} active /> : null;
          })}
          <div className="mt-6 flex items-center justify-between px-2">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/30">Next up</p>
            <button type="button" onClick={() => void clearQueue()} className="text-[10px] font-bold uppercase tracking-wider text-white/30 hover:text-white">Clear</button>
          </div>
          <div className="mt-2 space-y-1">
            {queue.slice(1).map((row, index) => {
              const track = tracks.find((item) => item.id === row.track_id);
              if (!track) return null;
              const actualIndex = index + 1;
              return (
                <div key={row.id} className="group flex items-center gap-2 rounded-xl p-1.5 hover:bg-white/5">
                  <button type="button" onClick={() => void playTrack(track, ids.map((id) => tracks.find((item) => item.id === id)).filter(Boolean) as typeof tracks)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                    <img src={track.artwork_url} alt="" className="h-10 w-10 rounded-lg object-cover" />
                    <span className="min-w-0"><span className="block truncate text-xs font-bold text-white/85">{track.title}</span><span className="block truncate text-[10px] text-white/35">{track.artist}</span></span>
                  </button>
                  <IconButton label="Move up" onClick={() => move(actualIndex, -1)} className="h-7 w-7 opacity-0 group-hover:opacity-100"><ArrowUp size={12} /></IconButton>
                  <IconButton label="Move down" onClick={() => move(actualIndex, 1)} className="h-7 w-7 opacity-0 group-hover:opacity-100"><ArrowDown size={12} /></IconButton>
                  <IconButton label="Remove from queue" onClick={() => void removeFromQueue(row.id)} className="h-7 w-7 opacity-0 group-hover:opacity-100"><X size={12} /></IconButton>
                </div>
              );
            })}
          </div>
        </div>
      </motion.aside>
    </div>
  );
}

function QueueRow({ trackTitle, artist, artwork, active }: { trackTitle: string; artist: string; artwork: string; active?: boolean }) {
  return (
    <div className={cx('flex items-center gap-3 rounded-2xl border p-2.5', active ? 'border-white/10 bg-white/[.07]' : 'border-transparent')}>
      <img src={artwork} alt="" className="h-12 w-12 rounded-xl object-cover" />
      <div className="min-w-0"><p className="truncate text-xs font-bold text-white">{trackTitle}</p><p className="truncate text-[10px] text-white/40">{artist}</p></div>
      {active && <div className="ml-auto flex h-4 items-end gap-[2px]"><span className="eq-bar h-2 w-[2px] bg-white" /><span className="eq-bar h-4 w-[2px] bg-white [animation-delay:.2s]" /><span className="eq-bar h-3 w-[2px] bg-white [animation-delay:.4s]" /></div>}
    </div>
  );
}

export function AddToPlaylistModal() {
  const { addModalOpen, addModalTrack, playlists, closeAddToPlaylist, addToPlaylist, createPlaylist } = useMusic();
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  if (!addModalOpen || !addModalTrack) return null;
  const submit = async () => {
    if (!name.trim()) { setError('Give your playlist a name first.'); return; }
    setBusy(true);
    try {
      const playlist = await createPlaylist({ name: name.trim(), emoji: '✨', accent: '#7c5cff', imported_from: 'local' });
      await addToPlaylist(playlist.id, addModalTrack.id);
      setName(''); setError(''); closeAddToPlaylist();
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not create playlist'); }
    finally { setBusy(false); }
  };
  return (
    <div className="fixed inset-0 z-[68] grid place-items-center p-4">
      <Backdrop onClick={closeAddToPlaylist} />
      <motion.section initial={{ opacity: 0, y: 24, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: .98 }} className="glass-panel relative w-full max-w-md overflow-hidden rounded-[28px] border border-white/10 bg-[#111114]/80 p-5 shadow-2xl">
        <div className="flex items-start justify-between">
          <div><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/35">Add to playlist</p><h2 className="mt-1 font-display text-xl font-black text-white">{addModalTrack.title}</h2><p className="text-xs text-white/40">{addModalTrack.artist}</p></div>
          <IconButton label="Close" onClick={closeAddToPlaylist}><X size={17} /></IconButton>
        </div>
        <div className="scroll-area mt-5 max-h-[300px] space-y-1 overflow-y-auto pr-1">
          {playlists.filter((playlist) => playlist.id !== 'liked').map((playlist) => (
            <button key={playlist.id} type="button" onClick={() => { void addToPlaylist(playlist.id, addModalTrack.id); closeAddToPlaylist(); }} className="flex w-full items-center gap-3 rounded-xl p-2 text-left transition hover:bg-white/[.07]">
              <PlaylistCover playlist={playlist} className="h-10 w-10" rounded="rounded-lg" />
              <span className="min-w-0 flex-1"><span className="block truncate text-xs font-bold text-white/85">{playlist.name}</span><span className="block truncate text-[10px] text-white/35">{playlist.display_count} tracks</span></span>
              <Plus size={15} className="text-white/40" />
            </button>
          ))}
        </div>
        <div className="mt-4 rounded-2xl border border-white/10 bg-white/[.03] p-3">
          <label htmlFor="new-playlist-name" className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/35">Create new playlist</label>
          <div className="mt-2 flex gap-2">
            <input id="new-playlist-name" value={name} onChange={(event) => { setName(event.target.value); setError(''); }} placeholder="Late night drive" className="h-10 min-w-0 flex-1 rounded-xl border border-white/10 bg-black/30 px-3 text-sm text-white outline-none placeholder:text-white/25 focus:border-white/25" />
            <button type="button" disabled={busy} onClick={() => void submit()} className="grid h-10 w-10 place-items-center rounded-xl bg-white text-black transition hover:scale-105 disabled:opacity-50">{busy ? <Loader2 size={15} className="animate-spin" /> : <Plus size={17} />}</button>
          </div>
          {error && <p className="mt-2 text-xs text-[#ff8fa8]">{error}</p>}
        </div>
      </motion.section>
    </div>
  );
}

export function SettingsModal() {
  const {
    settingsOpen, setSettingsOpen, settings, patchSettings, volume, muted, shuffle, repeatMode,
    lyricsOffset, lyricsSource, lyricsData, setVolume, toggleMute, toggleShuffle, cycleRepeat,
    nudgeLyrics, clearHistory, showToast,
  } = useMusic();
  const [name, setName] = useState(settings.user_name);
  useEffect(() => setName(settings.user_name), [settings.user_name]);
  if (!settingsOpen) return null;
  return (
    <div className="fixed inset-0 z-[66] grid place-items-center p-4">
      <Backdrop onClick={() => setSettingsOpen(false)} />
      <motion.section initial={{ opacity: 0, y: 24, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: .98 }} className="glass-panel relative max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-[28px] border border-white/10 bg-[#111114]/80 p-6 shadow-2xl">
        <div className="flex items-center justify-between"><div><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/35">Preferences</p><h2 className="mt-1 font-display text-2xl font-black">Settings</h2></div><IconButton label="Close settings" onClick={() => setSettingsOpen(false)}><X size={17} /></IconButton></div>
        <div className="mt-6 space-y-5">
          <label className="block"><span className="text-xs font-bold text-white/60">Display name</span><div className="mt-2 flex gap-2"><input value={name} onChange={(event) => setName(event.target.value)} className="h-10 flex-1 rounded-xl border border-white/10 bg-black/30 px-3 text-sm outline-none focus:border-white/25" /><button type="button" onClick={() => { if (!name.trim()) { showToast('Name cannot be empty'); return; } void patchSettings({ user_name: name.trim() }); showToast('Profile updated'); }} className="rounded-xl bg-white px-4 text-xs font-bold text-black">Save</button></div></label>
          <div className="rounded-2xl border border-white/10 bg-white/[.03] p-4"><div className="flex items-center justify-between"><span className="text-xs font-bold text-white/60">Volume</span><span className="text-xs tabular-nums text-white/40">{Math.round((muted ? 0 : volume) * 100)}%</span></div><div className="mt-3 flex items-center gap-3"><button type="button" onClick={toggleMute} className="text-xs text-white/45 hover:text-white">{muted ? 'Unmute' : 'Mute'}</button><Range ariaLabel="Settings volume" value={muted ? 0 : volume} max={1} onChange={setVolume} /></div></div>
          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={toggleShuffle} className={cx('rounded-2xl border p-4 text-left transition', shuffle ? 'border-white/25 bg-white/10' : 'border-white/10 bg-white/[.03]')}><Shuffle size={17} className="mb-3" /><p className="text-xs font-bold">Shuffle</p><p className="mt-1 text-[10px] text-white/35">{shuffle ? 'On' : 'Off'}</p></button>
            <button type="button" onClick={cycleRepeat} className={cx('rounded-2xl border p-4 text-left transition', repeatMode !== 'off' ? 'border-white/25 bg-white/10' : 'border-white/10 bg-white/[.03]')}><Repeat size={17} className="mb-3" /><p className="text-xs font-bold">Repeat</p><p className="mt-1 text-[10px] capitalize text-white/35">{repeatMode}</p></button>
          </div>
          <label className="block rounded-2xl border border-white/10 bg-white/[.03] p-4"><span className="text-xs font-bold text-white/60">Lyrics source</span><select value={lyricsSource} onChange={(event) => void patchSettings({ lyrics_source: event.target.value })} className="mt-3 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm outline-none">{(lyricsData?.sources || []).map((source, index) => <option key={source.id} value={index} className="bg-[#15151a]">{source.label || `${source.trackName} • ${source.artistName}`}</option>)}{!lyricsData?.sources?.length && <option value="0" className="bg-[#15151a]">LRCLIB best match</option>}</select></label>
          <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[.03] p-4"><div><p className="text-xs font-bold text-white/60">Lyrics timing</p><p className="mt-1 text-[10px] text-white/35">Nudge synced lines</p></div><div className="flex items-center gap-2"><button type="button" onClick={() => nudgeLyrics(-0.5)} className="h-8 w-8 rounded-full bg-white/5 hover:bg-white/10">−</button><span className="w-14 text-center text-xs tabular-nums">{lyricsOffset > 0 ? '+' : ''}{lyricsOffset.toFixed(1)}s</span><button type="button" onClick={() => nudgeLyrics(0.5)} className="h-8 w-8 rounded-full bg-white/5 hover:bg-white/10">+</button></div></div>
          <div className="flex gap-3"><button type="button" onClick={() => { void patchSettings({ volume: .72, muted: false, shuffle: false, repeat_mode: 'off', lyrics_offset: 0, lyrics_source: '0' }); showToast('Settings reset'); }} className="flex-1 rounded-xl border border-white/10 py-3 text-xs font-bold text-white/60 hover:bg-white/5">Reset settings</button><button type="button" onClick={() => void clearHistory()} className="flex-1 rounded-xl border border-white/10 py-3 text-xs font-bold text-white/60 hover:bg-white/5">Clear history</button></div>
        </div>
      </motion.section>
    </div>
  );
}

export function ProfileMenu() {
  const { profileOpen, setProfileOpen, settings, profile, openStats, openSettings, showToast } = useMusic();
  if (!profileOpen) return null;
  return (
    <>
      <button type="button" aria-label="Close profile menu" className="fixed inset-0 z-30 cursor-default" onClick={() => setProfileOpen(false)} />
      <motion.div initial={{ opacity: 0, y: -8, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }} className="glass-panel absolute right-4 top-[64px] z-40 w-64 overflow-hidden rounded-2xl border border-white/10 bg-[#15151a]/80 p-2 shadow-2xl sm:right-6">
        <div className="flex items-center gap-3 rounded-xl bg-white/[.04] p-3"><div className="grid h-10 w-10 place-items-center rounded-full border border-white/12 bg-[#1b1b24] text-sm font-black">{settings.user_name.slice(0, 1).toUpperCase() || 'A'}</div><div><p className="text-xs font-bold">{settings.user_name || profile?.name || 'Listener'}</p><p className="text-[10px] text-white/35">{profile?.location || 'Saved on this device'}</p></div></div>
        <button type="button" onClick={openStats} className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold text-white/65 hover:bg-white/[.06] hover:text-white"><BarChart3 size={15} />Listening stats</button>
        <button type="button" onClick={openSettings} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold text-white/65 hover:bg-white/[.06] hover:text-white"><Settings size={15} />Settings</button>
        <button type="button" onClick={() => { showToast('Adu saves your profile on this device.'); setProfileOpen(false); }} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold text-white/65 hover:bg-white/[.06] hover:text-white"><UserRound size={15} />About Adu</button>
      </motion.div>
    </>
  );
}

export function ContextMenu() {
  const { contextMenu, closeContextMenu, playTrack, addNext, replaceQueue, queueIds, openAddToPlaylist, openArtist, toggleLike, isLiked, showToast } = useMusic();
  useEffect(() => {
    if (!contextMenu) return;
    const close = () => closeContextMenu();
    window.addEventListener('click', close);
    window.addEventListener('resize', close);
    return () => { window.removeEventListener('click', close); window.removeEventListener('resize', close); };
  }, [contextMenu, closeContextMenu]);
  if (!contextMenu) return null;
  const { x, y, track } = contextMenu;
  const liked = isLiked(track.id);
  const left = Math.max(8, Math.min(x, window.innerWidth - 236));
  const top = Math.max(8, Math.min(y, window.innerHeight - 330));
  const item = (label: string, icon: ReactNode, action: () => void) => (
    <button type="button" onClick={(event) => { event.stopPropagation(); action(); closeContextMenu(); }} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-xs font-semibold text-white/65 transition hover:bg-white/[.07] hover:text-white">{icon}{label}</button>
  );
  return (
    <motion.div initial={{ opacity: 0, scale: .95, y: -4 }} animate={{ opacity: 1, scale: 1, y: 0 }} style={{ left, top }} className="glass-panel fixed z-[80] w-[228px] rounded-2xl border border-white/10 bg-[#17171c]/80 p-1.5 shadow-[0_20px_60px_rgba(0,0,0,.6)] backdrop-blur-xl" onClick={(event) => event.stopPropagation()}>
      <div className="mb-1 flex items-center gap-2 border-b border-white/[.07] px-3 py-2"><img src={track.artwork_url} alt="" className="h-8 w-8 rounded-md object-cover" /><div className="min-w-0"><p className="truncate text-[11px] font-bold text-white">{track.title}</p><p className="truncate text-[9px] text-white/35">{track.artist}</p></div></div>
      {item('Play now', <Play size={13} />, () => void playTrack(track))}
      {item('Play next', <ListPlus size={13} />, () => void addNext(track.id))}
      {item('Add to queue', <ListMusic size={13} />, () => void replaceQueue([...queueIds, track.id]))}
      {item('Add to playlist', <Plus size={13} />, () => openAddToPlaylist(track))}
      {item('Go to artist', <Sparkles size={13} />, () => openArtist(track.artist))}
      {item(liked ? 'Remove like' : 'Like song', <Heart size={13} fill={liked ? 'currentColor' : 'none'} />, () => void toggleLike(track.id))}
      {item('Copy audio link', <Link2 size={13} />, () => { void navigator.clipboard?.writeText(track.preview_url); showToast('Audio link copied'); })}
    </motion.div>
  );
}

export function Toast() {
  const { toast } = useMusic();
  return (
    <AnimatePresence>
      {toast && <motion.div initial={{ opacity: 0, y: 20, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10, scale: .98 }} className="pointer-events-none fixed bottom-28 left-1/2 z-[90] -translate-x-1/2 rounded-full border border-white/10 bg-white px-5 py-2.5 text-xs font-bold text-black shadow-[0_16px_50px_rgba(0,0,0,.5)] lg:bottom-24">{toast}</motion.div>}
    </AnimatePresence>
  );
}

export function MobilePlayerOverlay() {
  const {
    mobilePlayerOpen, closeNowPlaying, currentTrack, isPlaying, currentTime, duration, togglePlay,
    next, prev, seek, shuffle, repeatMode, toggleShuffle, cycleRepeat, toggleLike, isLiked,
    openLyrics, openQueue, showToast,
  } = useMusic();
  if (!mobilePlayerOpen || !currentTrack) return null;
  const liked = isLiked(currentTrack.id);
  const share = async () => {
    const text = `${currentTrack.title} — ${currentTrack.artist}`;
    const nav = navigator as Navigator & { share?: (data: { title: string; text: string; url: string }) => Promise<void> };
    try {
      if (typeof nav.share === 'function') await nav.share({ title: 'Adu', text, url: currentTrack.preview_url });
      else { await nav.clipboard?.writeText(`${text} ${currentTrack.preview_url}`); showToast('Track link copied'); }
    } catch { /* dismissed */ }
  };
  return (
    <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', stiffness: 240, damping: 30 }} className="fixed inset-0 z-[60] flex flex-col overflow-hidden bg-[#07070b] lg:hidden">
      <div className="flex h-14 items-center justify-between px-4"><IconButton label="Close player" onClick={closeNowPlaying}><ChevronDown size={20} /></IconButton><div className="text-center"><p className="text-[9px] font-bold uppercase tracking-[0.22em] text-white/45">Now playing</p></div><div className="flex"><IconButton label="Lyrics" onClick={openLyrics}><Mic2 size={15} /></IconButton><IconButton label="Queue" onClick={openQueue}><ListMusic size={16} /></IconButton></div></div>
      <div className="flex flex-1 flex-col justify-center px-7 pb-4">
        <motion.img key={currentTrack.id} initial={{ opacity: 0, scale: .94, rotate: -2 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 220, damping: 24 }} src={currentTrack.artwork_url} alt={currentTrack.title} className="aspect-square w-full rounded-[28px] border border-white/10 object-cover shadow-[0_30px_80px_rgba(0,0,0,.55)]" />
        <div className="mt-8 flex items-start justify-between gap-4"><div className="min-w-0"><h1 className="truncate font-display text-2xl font-black">{currentTrack.title}</h1><button type="button" onClick={() => { closeNowPlaying(); }} className="mt-1 truncate text-sm text-white/50">{currentTrack.artist}</button></div><IconButton label={liked ? 'Unlike' : 'Like'} active={liked} onClick={() => void toggleLike(currentTrack.id)}><Heart size={18} fill={liked ? 'currentColor' : 'none'} className={liked ? 'text-[#ff5f8f]' : ''} /></IconButton></div>
        <div className="mt-6"><Range ariaLabel="Seek" value={currentTime} max={duration || 1} onChange={seek} /><div className="mt-2 flex justify-between text-[10px] tabular-nums text-white/40"><span>{formatTime(currentTime)}</span><span>{formatTime(duration)}</span></div></div>
        <div className="mt-5 flex items-center justify-between"><IconButton label="Shuffle" active={shuffle} onClick={toggleShuffle} className="h-11 w-11"><Shuffle size={17} /></IconButton><IconButton label="Previous" onClick={prev} className="h-11 w-11"><SkipBack size={22} fill="currentColor" /></IconButton><button type="button" aria-label={isPlaying ? 'Pause' : 'Play'} onClick={togglePlay} className="grid h-16 w-16 place-items-center rounded-full bg-white text-black shadow-xl transition active:scale-95">{isPlaying ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" className="ml-1" />}</button><IconButton label="Next" onClick={next} className="h-11 w-11"><SkipForward size={22} fill="currentColor" /></IconButton><IconButton label="Repeat" active={repeatMode !== 'off'} onClick={cycleRepeat} className="h-11 w-11">{repeatMode === 'one' ? <Repeat1 size={17} /> : <Repeat size={17} />}</IconButton></div>
        <button type="button" onClick={openLyrics} className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-white/10 bg-black/25 text-xs font-bold text-white/75 transition hover:bg-black/40"><Mic2 size={14} />Show lyrics</button>
        <button type="button" onClick={() => void share()} className="mt-3 flex h-10 w-full items-center justify-center gap-2 text-[11px] font-semibold text-white/35 hover:text-white"><Share2 size={13} />Share track</button>
      </div>
    </motion.div>
  );
}
