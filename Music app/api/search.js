import supabase from './db-client.js';

const PALETTE = ['#7c5cff', '#00d4a4', '#ff5f8f', '#ff9f43', '#38bdf8', '#facc15', '#a78bfa', '#fb7185', '#34d399', '#f472b6'];
const hash = (value) => [...String(value)].reduce((acc, char) => (acc * 31 + char.charCodeAt(0)) >>> 0, 7);

const mapItunes = (item, index) => ({
  id: String(item.trackId),
  title: item.trackName || 'Untitled',
  artist: item.artistName || 'Unknown artist',
  album: item.collectionName || item.trackName || 'Single',
  artwork_url: (item.artworkUrl100 || '').replace('100x100bb', '600x600bb'),
  preview_url: item.previewUrl || '',
  duration: Math.round((item.trackTimeMillis || 180000) / 1000),
  genre: item.primaryGenreName || 'Music',
  release_date: item.releaseDate || new Date().toISOString(),
  accent: PALETTE[(hash(item.trackId) + index) % PALETTE.length],
  plays: 100 + (hash(item.trackName) % 9000),
  source: 'iTunes Search API',
});

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
    const q = String(req.query.q || '').trim();
    const [tracksResult, playlistsResult] = await Promise.all([
      supabase.from('tracks').select('*').limit(300),
      supabase.from('playlists').select('*').limit(200),
    ]);
    if (tracksResult.error) throw tracksResult.error;
    if (playlistsResult.error) throw playlistsResult.error;

    const lower = q.toLowerCase();
    const localTracks = (tracksResult.data || []).filter((track) => !q || [track.title, track.artist, track.album, track.genre].some((field) => String(field || '').toLowerCase().includes(lower)));
    const localPlaylists = (playlistsResult.data || []).filter((playlist) => !q || [playlist.name, playlist.description, playlist.owner].some((field) => String(field || '').toLowerCase().includes(lower)));
    let remoteTracks = [];
    let remote = false;

    if (q.length >= 2 && localTracks.length < 8) {
      try {
        const url = `https://itunes.apple.com/search?${new URLSearchParams({ term: q, entity: 'song', limit: '24', country: 'US' })}`;
        const response = await fetch(url, { headers: { 'User-Agent': 'Melofy/1.0 (+https://github.com/realidkroo/Mochy-Music)' }, signal: AbortSignal.timeout(8000) });
        if (response.ok) {
          const payload = await response.json();
          remoteTracks = (payload.results || []).filter((item) => item.previewUrl && item.trackId).map(mapItunes);
          if (remoteTracks.length) {
            const { error } = await supabase.from('tracks').upsert(remoteTracks, { onConflict: 'id' });
            if (error) throw error;
            remote = true;
          }
        }
      } catch (err) {
        console.warn('Remote search unavailable:', err.message);
      }
    }

    const byId = new Map();
    for (const track of [...localTracks, ...remoteTracks]) byId.set(track.id, track);
    const tracks = [...byId.values()].sort((a, b) => {
      if (!q) return Number(b.plays || 0) - Number(a.plays || 0);
      const score = (item) => String(item.title || '').toLowerCase().startsWith(lower) ? 2 : String(item.artist || '').toLowerCase().includes(lower) ? 1 : 0;
      return score(b) - score(a) || Number(b.plays || 0) - Number(a.plays || 0);
    });
    return res.status(200).json({ tracks, playlists: localPlaylists, remote });
  } catch (err) {
    console.error('API error:', err);
    return res.status(500).json({ error: err.message });
  }
}
