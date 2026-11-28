import supabase from './db-client.js';

const cleanTitle = (title) => {
  let value = String(title || '').trim();
  const patterns = [
    /\s*\(.*?(official|video|audio|lyrics|lyric|visualizer|hd|hq|4k|remaster|remix|live|acoustic|version|edit|extended|radio|clean|explicit).*?\)/gi,
    /\s*\[.*?(official|video|audio|lyrics|lyric|visualizer|hd|hq|4k|remaster|remix|live|acoustic|version|edit|extended|radio|clean|explicit).*?\]/gi,
    /\s*【.*?】/g,
    /\s*\|.*$/g,
    /\s*-\s*(official|video|audio|lyrics|lyric|visualizer).*$/gi,
    /\s*\(feat\..*?\)/gi,
    /\s*\(ft\..*?\)/gi,
    /\s*feat\..*$/gi,
    /\s*ft\..*$/gi,
  ];
  for (const pattern of patterns) value = value.replace(pattern, '');
  return value.trim();
};
const cleanArtist = (artist) => {
  let value = String(artist || '').trim();
  const separators = [' & ', ' and ', ', ', ' x ', ' X ', ' feat. ', ' feat ', ' ft. ', ' ft ', ' featuring ', ' with '];
  for (const separator of separators) {
    if (value.toLowerCase().includes(separator.toLowerCase())) {
      value = value.split(new RegExp(separator.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'))[0];
      break;
    }
  }
  return value.trim();
};
const similarity = (a, b) => {
  const x = String(a).trim().toLowerCase();
  const y = String(b).trim().toLowerCase();
  if (x === y) return 1;
  if (!x || !y) return 0;
  if (x.includes(y) || y.includes(x)) return 0.8;
  const prev = Array.from({ length: y.length + 1 }, (_, i) => i);
  for (let i = 1; i <= x.length; i++) {
    let diagonal = prev[0];
    prev[0] = i;
    for (let j = 1; j <= y.length; j++) {
      const temp = prev[j];
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diagonal + (x[i - 1] === y[j - 1] ? 0 : 1));
      diagonal = temp;
    }
  }
  return Math.max(0, 1 - prev[y.length] / Math.max(x.length, y.length));
};

const queryLrc = async (params) => {
  const url = `https://lrclib.net/api/search?${new URLSearchParams(params)}`;
  const response = await fetch(url, { headers: { 'User-Agent': 'Melofy/1.0 (+https://github.com/realidkroo/Mochy-Music)' }, signal: AbortSignal.timeout(9000) });
  if (!response.ok) throw new Error(`LRCLIB returned ${response.status}`);
  const data = await response.json();
  return (Array.isArray(data) ? data : []).filter((item) => item.syncedLyrics || item.plainLyrics);
};

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
    const title = String(req.query.title || '').trim();
    const artist = String(req.query.artist || '').trim();
    if (!title || !artist) return res.status(400).json({ error: 'title and artist are required' });
    const album = String(req.query.album || '').trim();
    const duration = Number(req.query.duration || -1);
    const trackId = String(req.query.trackId || `${artist}-${title}`);
    const cacheKey = trackId;
    const refresh = req.query.refresh === '1';
    let cached = false;
    let results = [];

    if (!refresh) {
      const cache = await supabase.from('lyrics').select('*').eq('id', cacheKey).maybeSingle();
      if (cache.error) throw cache.error;
      const age = cache.data?.updated_at ? Date.now() - new Date(cache.data.updated_at).getTime() : Infinity;
      if (cache.data && Array.isArray(cache.data.payload) && age < 7 * 24 * 60 * 60 * 1000) {
        results = cache.data.payload;
        cached = true;
      }
    }

    if (!results.length) {
      const cleanT = cleanTitle(title);
      const cleanA = cleanArtist(artist);
      const attempts = [
        { track_name: cleanT, artist_name: cleanA, album_name: album },
        { track_name: cleanT, artist_name: cleanA },
        { track_name: cleanT },
        { q: `${cleanA} ${cleanT}` },
        { q: cleanT },
        { track_name: title, artist_name: artist },
      ];
      for (const params of attempts) {
        const cleaned = {};
        for (const [key, value] of Object.entries(params)) if (value) cleaned[key] = value;
        try {
          const found = await queryLrc(cleaned);
          if (found.length) {
            const byId = new Map();
            for (const item of found) byId.set(item.id, item);
            results = [...byId.values()];
            break;
          }
        } catch (err) {
          console.warn('LRCLIB attempt failed:', err.message);
        }
      }
      if (results.length) {
        const best = results.find((item) => item.syncedLyrics) || results[0];
        await supabase.from('lyrics').upsert({
          id: cacheKey,
          payload: results,
          provider: 'LRCLIB',
          synced_lyrics: best.syncedLyrics || '',
          plain_lyrics: best.plainLyrics || '',
          updated_at: new Date().toISOString(),
        }, { onConflict: 'id' });
      }
    }

    if (!results.length) return res.status(404).json({ error: 'No lyrics found for this track yet.' });

    const scored = results.map((item, index) => ({
      ...item,
      label: `${item.trackName || 'Unknown'} • ${item.artistName || 'Unknown'}${item.syncedLyrics ? ' • synced' : ' • plain'}`,
      score: (item.syncedLyrics ? 2 : 0) + similarity(title, item.trackName) + similarity(artist, item.artistName) - Math.min(Math.abs(Number(item.duration || 0) - duration) / 20, 2),
      index,
    })).sort((a, b) => b.score - a.score);
    const requested = Number(req.query.source);
    const selected = Number.isInteger(requested) && requested >= 0 && requested < scored.length ? requested : 0;
    const chosen = scored[selected] || scored[0];
    return res.status(200).json({
      trackId: cacheKey,
      sources: scored,
      syncedLyrics: chosen.syncedLyrics || '',
      plainLyrics: chosen.plainLyrics || '',
      provider: 'LRCLIB',
      cached,
      selected,
    });
  } catch (err) {
    console.error('API error:', err);
    return res.status(500).json({ error: err.message });
  }
}
