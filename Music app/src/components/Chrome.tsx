import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ChevronLeft, Heart, Home, Library, ListMusic, Maximize2, Mic2, Music2, Pause, Play,
  Repeat, Repeat1, Search, Shuffle, SkipBack, SkipForward, Volume2, VolumeX,
} from 'lucide-react';
import { useMusic } from '../context/MusicContext';
import { cx, formatTime, rangeStyle } from '../lib/utils';
import { IconButton, PlaylistCover, Range } from './UI';

const NAV = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'search', label: 'Search', icon: Search },
  { id: 'library', label: 'Library', icon: Library },
] as const;

export function Sidebar() {
  const { view, playlists, openView, openPlaylist, currentTrack, isPlaying, openNowPlaying } = useMusic();
  return (
    <aside className="hidden h-full w-[248px] shrink-0 flex-col border-r border-white/[.07] bg-[#080811]/80 backdrop-blur-xl 2xl:w-[276px] lg:flex">
      <div className="flex h-[76px] items-center gap-3 px-5">
        <img src="/logo.svg" alt="Adu" className="adu-logo h-10 w-10" />
        <div className="min-w-0">
          <span className="block font-display text-xl font-black leading-none tracking-tight">Adu</span>
          <span className="mt-1 block text-[8px] font-bold uppercase tracking-[0.22em] text-white/35">Your library</span>
        </div>
      </div>
      <nav className="px-3">
        {NAV.map((item) => {
          const Icon = item.icon;
          const active = view === item.id || (item.id === 'library' && view === 'playlist');
          return (
            <button key={item.id} type="button" onClick={() => openView(item.id)} className={cx('mb-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all duration-300 ease-[cubic-bezier(.22,1,.36,1)]', active ? 'bg-white/10 text-white' : 'text-white/45 hover:bg-white/5 hover:text-white/85')}>
              <Icon size={17} />{item.label}
            </button>
          );
        })}
      </nav>
      <div className="mt-5 flex min-h-0 flex-1 flex-col px-3">
        <div className="flex items-center justify-between px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white/30">
          <span>Playlists</span><span>{playlists.length}</span>
        </div>
        <div className="scroll-area min-h-0 flex-1 overflow-y-auto pr-1">
          {playlists.slice(0, 13).map((playlist) => (
            <button key={playlist.id} type="button" onClick={() => openPlaylist(playlist.id)} className={cx('group flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition hover:bg-white/[.06]', view === 'playlist' && playlist.id === 'liked' && 'bg-white/[.06]')}>
              <PlaylistCover playlist={playlist} className="h-7 w-7" rounded="rounded-md" />
              <span className={cx('truncate text-[12px]', playlist.id === 'liked' ? 'font-bold text-[#ff7ab8]' : 'text-white/55 group-hover:text-white/90')}>{playlist.name}</span>
            </button>
          ))}
        </div>
      </div>
      <button type="button" onClick={openNowPlaying} className="m-3 flex items-center gap-3 rounded-2xl border border-white/[.06] bg-white/[.04] p-2.5 text-left transition hover:bg-white/[.08]">
        {currentTrack ? <img src={currentTrack.artwork_url} alt="" className="h-11 w-11 rounded-lg object-cover" /> : <div className="h-11 w-11 rounded-lg bg-white/10" />}
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-bold text-white/90">{currentTrack?.title || 'Nothing playing'}</p>
          <p className="truncate text-[10px] text-white/40">{currentTrack?.artist || 'Pick a track'}</p>
        </div>
        {isPlaying && <div className="flex h-4 items-end gap-[2px]"><span className="eq-bar h-2 w-[2px] bg-white/70" /><span className="eq-bar h-4 w-[2px] bg-white/70 [animation-delay:.2s]" /><span className="eq-bar h-3 w-[2px] bg-white/70 [animation-delay:.4s]" /></div>}
      </button>
    </aside>
  );
}

export function TopBar() {
  const { searchQuery, goSearch, settings, profile, profileOpen, setProfileOpen, goBack, backStack, view } = useMusic();
  const [value, setValue] = useState(searchQuery);
  useEffect(() => setValue(searchQuery), [searchQuery]);
  return (
    <header className="relative z-20 flex h-[76px] shrink-0 items-center gap-3 border-b border-white/[.07] bg-[#080811]/70 px-4 backdrop-blur-xl sm:px-7">
      <img src="/logo.svg" alt="Adu" className="adu-logo h-9 w-9 lg:hidden" />
      {backStack.length > 0 && view !== 'home' && (
        <IconButton label="Go back" onClick={goBack} className="hidden lg:grid"><ChevronLeft size={18} /></IconButton>
      )}
      <form onSubmit={(event) => { event.preventDefault(); goSearch(value); }} className="relative w-full max-w-[520px]">
        <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/35" />
        <input
          id="global-search"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="Search Adu"
          className="h-10 w-full rounded-full border border-white/[.07] bg-white/[.06] pl-11 pr-4 text-sm text-white placeholder:text-white/30 outline-none transition focus:border-white/20 focus:bg-white/[.09] focus:shadow-[0_0_0_3px_rgba(255,255,255,.04)]"
        />
      </form>
      <div className="ml-auto flex items-center gap-2">
        <span className="hidden text-[11px] font-bold uppercase tracking-[0.14em] text-white/45 xl:block">{profile?.location || 'Local library'}</span>
        <span className="hidden text-[11px] font-bold uppercase tracking-[0.14em] text-white/45 sm:block">{settings.user_name}</span>
        <button type="button" aria-label="Open profile menu" onClick={() => setProfileOpen(!profileOpen)} className="grid h-9 w-9 place-items-center rounded-full border border-white/12 bg-[#1b1b24] text-xs font-black text-white transition hover:scale-105">
          {settings.user_name.slice(0, 1).toUpperCase()}
        </button>
      </div>
    </header>
  );
}

export function PlayerBar() {
  const {
    currentTrack, isPlaying, currentTime, duration, volume, muted, shuffle, repeatMode,
    togglePlay, next, prev, seek, setVolume, toggleMute, toggleShuffle, cycleRepeat,
    toggleLike, isLiked, openLyrics, openQueue, openNowPlaying,
  } = useMusic();
  const liked = currentTrack ? isLiked(currentTrack.id) : false;
  return (
    <footer className="hidden h-[88px] shrink-0 items-center border-t border-white/[.07] bg-[#07070d]/80 px-6 backdrop-blur-xl lg:flex">
      <div className="flex w-[30%] min-w-0 items-center gap-3">
        <button type="button" onClick={openNowPlaying} className="group relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-white/10">
          {currentTrack && <img src={currentTrack.artwork_url} alt="" className="h-full w-full object-cover" />}
          <span className="absolute inset-0 grid place-items-center bg-black/40 opacity-0 transition group-hover:opacity-100"><Maximize2 size={14} /></span>
        </button>
        <div className="min-w-0">
          <p className="truncate text-xs font-bold text-white/90">{currentTrack?.title || 'Select a song'}</p>
          <p className="truncate text-[10px] text-white/40">{currentTrack?.artist || 'Pick a track'}</p>
        </div>
        {currentTrack && <IconButton label={liked ? 'Unlike' : 'Like'} onClick={() => void toggleLike(currentTrack.id)} active={liked} className="h-8 w-8"><Heart size={14} fill={liked ? 'currentColor' : 'none'} className={liked ? 'text-[#ff5f8f]' : ''} /></IconButton>}
      </div>
      <div className="flex flex-1 flex-col items-center gap-1.5 px-6">
        <div className="flex items-center gap-3">
          <IconButton label="Shuffle" active={shuffle} onClick={toggleShuffle} className="h-8 w-8"><Shuffle size={14} /></IconButton>
          <IconButton label="Previous" onClick={prev} className="h-8 w-8"><SkipBack size={17} fill="currentColor" /></IconButton>
          <button type="button" aria-label={isPlaying ? 'Pause' : 'Play'} onClick={togglePlay} className="grid h-9 w-9 place-items-center rounded-full bg-white text-black transition-all duration-300 hover:scale-110 active:scale-95">
            {isPlaying ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" className="ml-0.5" />}
          </button>
          <IconButton label="Next" onClick={next} className="h-8 w-8"><SkipForward size={17} fill="currentColor" /></IconButton>
          <IconButton label={`Repeat ${repeatMode}`} active={repeatMode !== 'off'} onClick={cycleRepeat} className="h-8 w-8">{repeatMode === 'one' ? <Repeat1 size={14} /> : <Repeat size={14} />}</IconButton>
        </div>
        <div className="flex w-full max-w-[540px] items-center gap-3">
          <span className="w-9 text-right text-[10px] tabular-nums text-white/35">{formatTime(currentTime)}</span>
          <Range ariaLabel="Seek" value={currentTime} max={duration || 1} onChange={seek} />
          <span className="w-9 text-[10px] tabular-nums text-white/35">{formatTime(duration)}</span>
        </div>
      </div>
      <div className="flex w-[30%] items-center justify-end gap-1">
        <IconButton label="Lyrics" onClick={openLyrics}><Mic2 size={15} /></IconButton>
        <IconButton label="Queue" onClick={openQueue}><ListMusic size={16} /></IconButton>
        <IconButton label={muted ? 'Unmute' : 'Mute'} onClick={toggleMute}>{muted || volume === 0 ? <VolumeX size={16} /> : <Volume2 size={16} />}</IconButton>
        <div className="w-24"><Range ariaLabel="Volume" value={muted ? 0 : volume} max={1} onChange={setVolume} /></div>
      </div>
    </footer>
  );
}

export function MiniPlayer() {
  const { currentTrack, isPlaying, currentTime, duration, togglePlay, toggleLike, isLiked, openNowPlaying } = useMusic();
  if (!currentTrack) return null;
  const liked = isLiked(currentTrack.id);
  const progress = duration ? (currentTime / duration) * 100 : 0;
  return (
    <motion.button
      type="button"
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      onClick={openNowPlaying}
      className="fixed bottom-[62px] left-2 right-2 z-30 flex h-[58px] items-center gap-3 overflow-hidden rounded-2xl border border-white/10 glass-panel bg-[#15151a]/80 px-2.5 text-left shadow-[0_16px_40px_rgba(0,0,0,.5)] backdrop-blur-xl lg:hidden"
    >
      <img src={currentTrack.artwork_url} alt="" className="h-10 w-10 rounded-lg object-cover" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-bold text-white">{currentTrack.title}</p>
        <p className="truncate text-[10px] text-white/45">{currentTrack.artist}</p>
      </div>
      <span role="button" tabIndex={0} aria-label={liked ? 'Unlike' : 'Like'} onClick={(event) => { event.stopPropagation(); void toggleLike(currentTrack.id); }} onKeyDown={(event) => { if (event.key === 'Enter') { event.stopPropagation(); void toggleLike(currentTrack.id); } }} className="grid h-9 w-9 place-items-center rounded-full text-white/70"><Heart size={15} fill={liked ? 'currentColor' : 'none'} className={liked ? 'text-[#ff5f8f]' : ''} /></span>
      <span role="button" tabIndex={0} aria-label={isPlaying ? 'Pause' : 'Play'} onClick={(event) => { event.stopPropagation(); togglePlay(); }} onKeyDown={(event) => { if (event.key === 'Enter') { event.stopPropagation(); togglePlay(); } }} className="grid h-9 w-9 place-items-center rounded-full bg-white text-black">{isPlaying ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" className="ml-0.5" />}</span>
      <span className="absolute bottom-0 left-0 h-[2px] bg-white/80 transition-[width] duration-150" style={{ width: `${progress}%` }} />
    </motion.button>
  );
}

export function MobileNav() {
  const { view, openView } = useMusic();
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 flex h-[62px] items-center justify-around border-t border-white/[.07] bg-[#07070d]/90 backdrop-blur-xl lg:hidden">
      {NAV.map((item) => {
        const Icon = item.icon;
        const active = view === item.id || (item.id === 'library' && view === 'playlist');
        return (
          <button key={item.id} type="button" onClick={() => openView(item.id)} className={cx('relative flex w-24 flex-col items-center gap-1 py-2 text-[10px] font-semibold transition', active ? 'text-white' : 'text-white/40')}>
            <Icon size={19} />
            <span>{item.id === 'library' ? 'Library' : item.label}</span>
            {active && <motion.span layoutId="mobile-nav-underline" className="absolute top-0 h-[2px] w-8 rounded-full bg-white" />}
          </button>
        );
      })}
    </nav>
  );
}
