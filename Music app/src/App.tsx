import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, Loader2, RefreshCw } from 'lucide-react';
import { MusicProvider, useMusic } from './context/MusicContext';
import { MiniPlayer, MobileNav, PlayerBar, Sidebar, TopBar } from './components/Chrome';
import {
  AddToPlaylistModal, ContextMenu, LyricsPanel, MobilePlayerOverlay, ProfileMenu,
  QueueDrawer, SettingsModal, Toast, registerSeekHook,
} from './components/Overlays';
import { ProfileGate } from './components/ProfileGate';
import {
  ArtistView, HomeView, LibraryView, NowPlayingView, PlaylistDetailView, SearchView,
  StatsView, registerGetPlaylistTracksHook, registerOpenLibraryHook, registerPlayTrackHook,
} from './pages/Views';

function AppShell() {
  const {
    loading, error, view, selectedPlaylistId, selectedArtist, refreshCatalog, seek, openView,
    goSearch, openLyrics, openQueue, togglePlay, next, prev, showToast, getPlaylistTracks,
    playTrack, isPlaying, mobilePlayerOpen, lyricsOpen, queueOpen, addModalOpen, settingsOpen,
    profileOpen, contextMenu,
  } = useMusic();

  useEffect(() => {
    registerSeekHook(seek);
    registerOpenLibraryHook(() => openView('library'));
    registerGetPlaylistTracksHook(getPlaylistTracks);
    registerPlayTrackHook((track, list) => { void playTrack(track, list); });
  }, [seek, openView, getPlaylistTracks, playTrack]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable)) return;
      if (event.code === 'Space') { event.preventDefault(); togglePlay(); }
      else if (event.key === 'ArrowRight') { event.preventDefault(); next(); }
      else if (event.key === 'ArrowLeft') { event.preventDefault(); prev(); }
      else if (event.key.toLowerCase() === 'l') openLyrics();
      else if (event.key.toLowerCase() === 'q') openQueue();
      else if (event.key === '/') { event.preventDefault(); document.getElementById('global-search')?.focus(); }
      else if (event.key === '?') showToast('Shortcuts: Space, ←/→, L lyrics, Q queue, / search');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [togglePlay, next, prev, openLyrics, openQueue, showToast]);

  const renderView = () => {
    switch (view) {
      case 'home': return <HomeView />;
      case 'search': return <SearchView />;
      case 'library': return <LibraryView />;
      case 'playlist': return <PlaylistDetailView />;
      case 'artist': return <ArtistView />;
      case 'stats': return <StatsView />;
      case 'now': return <NowPlayingView />;
      default: return <HomeView />;
    }
  };

  if (loading) {
    return (
      <div className="adu-shell relative grid h-screen w-screen place-items-center overflow-hidden text-white">
        <div className="glass-panel relative flex w-[min(420px,90vw)] flex-col items-center gap-4 rounded-2xl px-10 py-9 text-center">
          <img src="/logo.svg" alt="Adu" className="h-12 w-12" />
          <div><p className="font-display text-xl font-black tracking-tight">Loading Adu</p><p className="mt-1 text-xs text-white/45">Fetching tracks, playlists, lyrics and playback state…</p></div>
          <div className="adu-progress w-full" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="adu-shell relative grid h-screen w-screen place-items-center overflow-hidden p-6 text-white">
        <div className="glass-panel relative max-w-md rounded-2xl p-8 text-center">
          <AlertCircle size={34} className="mx-auto text-[#ff8fa8]" />
          <h1 className="mt-4 font-display text-2xl font-black">Couldn’t load Adu</h1>
          <p className="mt-2 text-sm leading-relaxed text-white/50">{error}</p>
          <button type="button" onClick={() => void refreshCatalog()} className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-xs font-black text-black"><RefreshCw size={14} />Try again</button>
        </div>
      </div>
    );
  }

  return (
    <div className="adu-shell relative flex h-screen w-screen flex-col overflow-hidden font-sans text-white">
      <video
        aria-hidden="true"
        tabIndex={-1}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        style={{ zIndex: -3, opacity: isPlaying ? 0.18 : 0.06, filter: 'grayscale(1) contrast(1.05)' }}
        src="/videos/background.mp4"
        poster="/images/wallpaper.jpg"
        autoPlay
        muted
        loop
        playsInline
        controls={false}
        disablePictureInPicture
        preload="auto"
        onError={(event) => { event.currentTarget.style.display = 'none'; }}
      />
      <div className="pointer-events-none absolute inset-0 bg-[#07070b]/82" style={{ zIndex: -2 }} />
      <div className="relative flex h-full w-full flex-col">
        <div className="flex min-h-0 flex-1">
          <Sidebar />
          <div className="flex min-w-0 flex-1 flex-col">
            <TopBar />
            <main className="scroll-area min-h-0 flex-1 overflow-y-auto px-5 pb-36 pt-6 sm:px-7 lg:px-10 lg:pb-8">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${view}-${selectedPlaylistId || ''}-${selectedArtist || ''}`}
                  initial={{ opacity: 0, scale: .995 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: .995 }}
                  transition={{ duration: .28, ease: [0.16, 1, 0.3, 1] }}
                >
                  {renderView()}
                </motion.div>
              </AnimatePresence>
            </main>
          </div>
        </div>
        <PlayerBar />
      </div>

      <MiniPlayer />
      <MobileNav />
      <AnimatePresence>{mobilePlayerOpen && <MobilePlayerOverlay key="mobile-player" />}</AnimatePresence>
      <AnimatePresence>{lyricsOpen && <LyricsPanel key="lyrics" />}</AnimatePresence>
      <AnimatePresence>{queueOpen && <QueueDrawer key="queue" />}</AnimatePresence>
      <AnimatePresence>{addModalOpen && <AddToPlaylistModal key="add-to-playlist" />}</AnimatePresence>
      <AnimatePresence>{settingsOpen && <SettingsModal key="settings" />}</AnimatePresence>
      <AnimatePresence>{profileOpen && <ProfileMenu key="profile" />}</AnimatePresence>
      <AnimatePresence>{contextMenu && <ContextMenu key="context-menu" />}</AnimatePresence>
      <Toast />
      <ProfileGate />
    </div>
  );
}

export default function App() {
  return <MusicProvider><AppShell /></MusicProvider>;
}
