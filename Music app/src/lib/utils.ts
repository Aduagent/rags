import type { CSSProperties } from 'react';
import type { LyricsLine } from '../types';

export const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ');

export const formatTime = (seconds: number) => {
  const safe = Math.max(0, Math.floor(Number(seconds) || 0));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

export const formatNumber = (value: number) => new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(Number(value) || 0);

export const greeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
};

export const firstName = (name: string) => (name || 'friend').trim().split(/\s+/)[0].toUpperCase();

export const hexToRgba = (hex: string, alpha: number) => {
  let value = String(hex || '#7c5cff').replace('#', '');
  if (value.length === 3) value = value.split('').map((c) => c + c).join('');
  const num = parseInt(value, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

export const rangeStyle = (_value: number, _max: number): CSSProperties => ({ accentColor: '#e8e8ee' });

export const parseLrc = (lrc: string): LyricsLine[] => {
  const lines: LyricsLine[] = [];
  const regex = /\[(\d{1,2}):(\d{2}(?:\.\d{1,3})?)\]([^\n]*)/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(lrc || '')) !== null) {
    const minutes = Number(match[1]);
    const seconds = Number(match[2]);
    const text = match[3].trim();
    lines.push({ time: minutes * 60 + seconds, text });
  }
  return lines.filter((line) => line.text.length > 0).sort((a, b) => a.time - b.time);
};

export const plainLyricsToLines = (plain: string): LyricsLine[] => (plain || '')
  .split('\n')
  .map((line) => line.trim())
  .filter(Boolean)
  .map((text, index) => ({ time: index * 4, text }));

export const getActiveLineIndex = (lines: LyricsLine[], time: number, offset: number) => {
  if (!lines.length) return -1;
  const adjusted = time - Number(offset || 0);
  let low = 0;
  let high = lines.length - 1;
  let answer = -1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (lines[mid].time <= adjusted) {
      answer = mid;
      low = mid + 1;
    } else high = mid - 1;
  }
  return answer;
};

export const shuffleArray = <T,>(items: T[]) => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

export const timeAgo = (date?: string) => {
  if (!date) return 'just now';
  const diff = Math.round((new Date(date).getTime() - Date.now()) / 1000);
  const abs = Math.abs(diff);
  if (abs < 60) return 'just now';
  const units: [Intl.RelativeTimeFormatUnit, number][] = [['day', 86400], ['hour', 3600], ['minute', 60]];
  for (const [unit, seconds] of units) {
    if (abs >= seconds) return new Intl.RelativeTimeFormat('en', { numeric: 'auto' }).format(Math.round(diff / seconds), unit);
  }
  return 'just now';
};
