export interface LocalProfile {
  name: string;
  location: string;
  savedAt: string;
}

export interface LocalResearch {
  location: string;
  genres: string[];
  moods: string[];
  combos: { name: string; genre: string; count: number }[];
  savedAt: string;
}

const PROFILE_KEY = 'adu.profile.v1';
const RESEARCH_KEY = 'adu.research.v1';
const STATE_KEY = 'adu.state.v1';

const storage = () => (typeof window === 'undefined' ? null : window.localStorage);

export function loadProfile(): LocalProfile | null {
  try {
    const raw = storage()?.getItem(PROFILE_KEY);
    return raw ? (JSON.parse(raw) as LocalProfile) : null;
  } catch { return null; }
}

export function saveProfile(profile: LocalProfile) {
  try { storage()?.setItem(PROFILE_KEY, JSON.stringify(profile)); } catch { /* storage unavailable */ }
}

export function clearProfile() {
  try {
    storage()?.removeItem(PROFILE_KEY);
    storage()?.removeItem(RESEARCH_KEY);
  } catch { /* storage unavailable */ }
}

export function loadResearch(): LocalResearch | null {
  try {
    const raw = storage()?.getItem(RESEARCH_KEY);
    return raw ? (JSON.parse(raw) as LocalResearch) : null;
  } catch { return null; }
}

export function saveResearch(research: LocalResearch) {
  try { storage()?.setItem(RESEARCH_KEY, JSON.stringify(research)); } catch { /* storage unavailable */ }
}

export function buildResearch(location: string): LocalResearch {
  const clean = location.trim();
  const lower = clean.toLowerCase();
  const hash = [...lower].reduce((acc, char) => (acc * 31 + char.charCodeAt(0)) >>> 0, 7);
  const genrePool = ['Pop', 'Alternative', 'Hip-Hop/Rap', 'R&B/Soul', 'Electronic', 'Country', 'Dance', 'Hard Rock', 'Singer/Songwriter', 'Rap', 'House'];
  const moodPool = ['Late night', 'Day drive', 'Focus', 'Weekend', 'Slow morning', 'Loud room', 'Quiet commute'];
  const start = hash % genrePool.length;
  const genres = Array.from({ length: 4 }, (_, index) => genrePool[(start + index * 3) % genrePool.length]);
  const moods = Array.from({ length: 4 }, (_, index) => moodPool[(hash + index * 2) % moodPool.length]);
  const combos = genres.map((genre, index) => ({
    name: `${moods[index]} ${genre.toLowerCase()}`, 
    genre, 
    count: 8 + ((hash + index * 5) % 9),
  }));
  return { location: clean, genres, moods, combos, savedAt: new Date().toISOString() };
}

export function loadState<T>(fallback: T): T {
  try {
    const raw = storage()?.getItem(STATE_KEY);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch { return fallback; }
}

export function saveState(state: unknown) {
  try { storage()?.setItem(STATE_KEY, JSON.stringify(state)); } catch { /* storage unavailable */ }
}
