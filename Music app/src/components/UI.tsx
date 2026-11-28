import type { CSSProperties, MouseEvent as ReactMouseEvent, ReactNode } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowDown, ArrowUp, Check, Clock3, Heart, MoreHorizontal, Play, Plus, Trash2,
} from 'lucide-react';
import { useMusic } from '../context/MusicContext';
import { cx, formatTime, hexToRgba, rangeStyle } from '../lib/utils';
import type { Playlist, Track } from '../types';

export function IconButton({ label, children, onClick, active, className, disabled, title }: {
  label: string; children: ReactNode; onClick?: (event: ReactMouseEvent<HTMLButtonElement>) => void;
  active?: boolean; className?: string; disabled?: boolean; title?: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={title || label}
      disabled={disabled}
      onClick={onClick}
      className={cx(
        'grid h-9 w-9 place-items-center rounded-full text-white/70 transition-all duration-300 ease-[cubic-bezier(.22,1,.36,1)] hover:scale-105 hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-40',
        active && 'bg-white/15 text-white shadow-[0_0_20px_rgba(255,255,255,.08)]',
        className,
      )}
    >
      {children}
    </button>
  );
}

export function PlaylistCover({ playlist, className = 'h-12 w-12', rounded = 'rounded-xl' }: { playlist: Playlist; className?: string; rounded?: string }) {
  const style: CSSProperties = playlist.cover_url
    ? {}
    : { backgroundColor: hexToRgba(playlist.accent, 0.18) };
  return (
    <div className={cx('relative shrink-0 overflow-hidden border border-white/10 bg-white/5 shadow-lg', className, rounded)} style={style}>
      {playlist.cover_url ? (
        <img src={playlist.cover_url} alt={playlist.name} className="h-full w-full object-cover" loading="lazy" />
      ) : (
        <div className="grid h-full w-full place-items-center text-[clamp(1.2rem,3vw,2.6rem)]">{playlist.emoji || '🎵'}</div>
      )}
    </div>
  );
}

export function Range({ value, max, onChange, className, ariaLabel }: {
  value: number; max: number; onChange: (value: number) => void; className?: string; ariaLabel: string;
}) {
  return (
    <input
      aria-label={ariaLabel}
      type="range"
      min={0}
      max={Math.max(1, max)}
      step={0.1}
      value={Math.min(value, Math.max(1, max))}
      onChange={(event) => onChange(Number(event.target.value))}
      style={rangeStyle(value, max)}
      className={cx('range-input h-1.5 w-full cursor-pointer appearance-none rounded-full', className)}
    />
  );
}

export function SectionHeader({ title, action, onAction, subtitle }: { title: string; action?: string; onAction?: () => void; subtitle?: string }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <div>
        <h2 className="font-display text-[clamp(1.35rem,2vw,1.8rem)] font-extrabold tracking-tight text-white">{title}</h2>
        {subtitle && <p className="mt-1 text-xs text-white/40">{subtitle}</p>}
      </div>
      {action && (
        <button type="button" onClick={onAction} className="group flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-white/50 transition hover:text-white">
          <Play size={12} fill="currentColor" className="transition-transform group-hover:translate-x-0.5" />
          {action}
        </button>
      )}
    </div>
  );
}

export function MediaCard({ title, subtitle, image, accent, badge, onPlay, onClick, className }: {
  title: string; subtitle?: string; image?: string | null; accent?: string; badge?: string;
  onPlay?: () => void; onClick?: () => void; className?: string;
}) {
  const color = accent || '#7c5cff';
  return (
    <motion.div
      whileHover={{ y: -6 }}
      transition={{ type: 'spring', stiffness: 320, damping: 26 }}
      className={cx('group relative min-w-0', className)}
    >
      <button type="button" onClick={onClick} className="block w-full text-left">
        <div className="relative aspect-square overflow-hidden rounded-2xl border border-white/10 bg-white/5 shadow-[0_16px_40px_rgba(0,0,0,.35)]">
          {image ? <img src={image} alt={title} className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.06]" loading="lazy" /> : (
            <div className="grid h-full w-full place-items-center" style={{ backgroundColor: hexToRgba(color, .18) }}>
              <span className="font-display text-4xl font-black text-white/80">M</span>
            </div>
          )}
          <div className="absolute inset-0 bg-black/35" />
          {badge && <span className="absolute bottom-3 left-3 rounded-full border border-white/10 bg-black/60 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-white/80 backdrop-blur">{badge}</span>}
          {onPlay && (
            <span
              role="button"
              tabIndex={0}
              aria-label={`Play ${title}`}
              onClick={(event) => { event.stopPropagation(); onPlay(); }}
              onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); event.stopPropagation(); onPlay(); } }}
              className="absolute bottom-3 right-3 grid h-11 w-11 translate-y-3 place-items-center rounded-full bg-white text-black opacity-0 shadow-xl transition-all duration-500 ease-[cubic-bezier(.22,1,.36,1)] hover:scale-110 group-hover:translate-y-0 group-hover:opacity-100"
            >
              <Play size={18} fill="currentColor" className="ml-0.5" />
            </span>
          )}
        </div>
        <div className="mt-3 min-w-0">
          <p className="truncate text-sm font-bold text-white/90 transition group-hover:text-white">{title}</p>
          {subtitle && <p className="mt-1 truncate text-[11px] uppercase tracking-[0.08em] text-white/35">{subtitle}</p>}
        </div>
      </button>
    </motion.div>
  );
}

export function TrackRow({ track, index, showAlbum = true, compact = false, list }: {
  track: Track; index: number; showAlbum?: boolean; compact?: boolean; list?: Track[];
}) {
  const { currentTrack, isPlaying, playTrack, toggleLike, isLiked, openContextMenu, openArtist, removeFromPlaylist, playlistTrackRows, selectedPlaylistId, reorderPlaylist, view } = useMusic();
  const active = currentTrack?.id === track.id;
  const liked = isLiked(track.id);
  const rows = view === 'playlist' && selectedPlaylistId && selectedPlaylistId !== 'liked' ? playlistTrackRows(selectedPlaylistId) : [];
  const row = rows.find((item) => item.track_id === track.id);
  const rowIndex = rows.findIndex((item) => item.track_id === track.id);

  const move = (direction: -1 | 1) => {
    const target = rowIndex + direction;
    if (!selectedPlaylistId || target < 0 || target >= rows.length) return;
    const reordered = [...rows];
    [reordered[rowIndex], reordered[target]] = [reordered[target], reordered[rowIndex]];
    void reorderPlaylist(selectedPlaylistId, reordered);
  };

  return (
    <div
      onContextMenu={(event) => { event.preventDefault(); openContextMenu(event.clientX, event.clientY, track); }}
      className={cx(
        'group grid items-center gap-3 rounded-xl px-3 py-2 transition-all duration-300 ease-[cubic-bezier(.22,1,.36,1)] hover:bg-white/[.07]',
        active ? 'bg-white/[.09] shadow-[inset_0_0_0_1px_rgba(255,255,255,.06)]' : '',
        showAlbum ? 'grid-cols-[32px_48px_minmax(0,1.35fr)_minmax(0,1fr)_96px_96px]' : 'grid-cols-[32px_48px_minmax(0,1fr)_96px_96px]',
        compact && 'py-1.5',
      )}
    >
      <div className="relative grid place-items-center text-xs text-white/35">
        {active && isPlaying ? (
          <div className="flex h-4 items-end gap-[2px]">
            <span className="eq-bar h-2 w-[2px] bg-white" />
            <span className="eq-bar h-4 w-[2px] bg-white [animation-delay:.18s]" />
            <span className="eq-bar h-3 w-[2px] bg-white [animation-delay:.36s]" />
          </div>
        ) : <span className="group-hover:opacity-0">{index + 1}</span>}
        {!active && <button type="button" aria-label={`Play ${track.title}`} onClick={() => void playTrack(track, list)} className="absolute opacity-0 transition group-hover:opacity-100"><Play size={13} fill="currentColor" /></button>}
      </div>
      <button type="button" onClick={() => void playTrack(track, list)} className="relative h-11 w-11 overflow-hidden rounded-lg border border-white/10 bg-white/5">
        <img src={track.artwork_url} alt="" className="h-full w-full object-cover" loading="lazy" />
        <span className="absolute inset-0 grid place-items-center bg-black/50 opacity-0 transition group-hover:opacity-100"><Play size={15} fill="currentColor" /></span>
      </button>
      <div className="min-w-0">
        <button type="button" onClick={() => void playTrack(track, list)} className={cx('block max-w-full truncate text-left text-[13px] font-semibold', active ? 'text-white' : 'text-white/85')}>{track.title}</button>
        <button type="button" onClick={() => openArtist(track.artist)} className="mt-0.5 block max-w-full truncate text-left text-[11px] text-white/40 transition hover:text-white/75">{track.artist}</button>
      </div>
      {showAlbum && <div className="min-w-0 truncate text-[11px] text-white/35">{track.album}</div>}
      <div className="flex items-center justify-end gap-1">
        {row && (
          <>
            <IconButton label="Move up" onClick={() => move(-1)} className="!h-7 !w-7 opacity-0 group-hover:opacity-100"><ArrowUp size={12} /></IconButton>
            <IconButton label="Move down" onClick={() => move(1)} className="!h-7 !w-7 opacity-0 group-hover:opacity-100"><ArrowDown size={12} /></IconButton>
            <IconButton label="Remove from playlist" onClick={() => void removeFromPlaylist(row.id)} className="!h-7 !w-7 opacity-0 group-hover:opacity-100"><Trash2 size={12} /></IconButton>
          </>
        )}
        <IconButton label={liked ? 'Unlike' : 'Like'} active={liked} onClick={() => void toggleLike(track.id)} className="h-8 w-8"><Heart size={14} fill={liked ? 'currentColor' : 'none'} className={liked ? 'text-[#ff5f8f]' : ''} /></IconButton>
      </div>
      <div className="flex items-center justify-end gap-1 text-[11px] text-white/35">
        <Clock3 size={11} className="opacity-0 group-hover:opacity-100" />
        <span>{formatTime(track.duration)}</span>
        <IconButton label="More options" onClick={(event) => { const rect = event.currentTarget.getBoundingClientRect(); openContextMenu(rect.left, rect.bottom + 6, track); }} className="h-8 w-8 opacity-0 group-hover:opacity-100"><MoreHorizontal size={15} /></IconButton>
      </div>
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cx('animate-pulse rounded-xl bg-white/[.06]', className)} />;
}

export function EmptyState({ icon, title, description, action }: { icon?: ReactNode; title: string; description: string; action?: ReactNode }) {
  return (
    <div className="grid min-h-[260px] place-items-center rounded-3xl border border-dashed border-white/10 bg-white/[.02] p-8 text-center">
      <div>
        <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-white/5 text-white/50">{icon || <Plus size={22} />}</div>
        <h3 className="font-display text-xl font-bold text-white">{title}</h3>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-white/40">{description}</p>
        {action && <div className="mt-5">{action}</div>}
      </div>
    </div>
  );
}

export function CheckPill({ children }: { children: ReactNode }) {
  return <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white/70"><Check size={11} />{children}</span>;
}
