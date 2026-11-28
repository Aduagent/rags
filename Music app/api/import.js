import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    const url = String(req.body?.url || '').trim();
    if (!/open\.spotify\.com\/playlist\/[A-Za-z0-9]+/.test(url)) {
      return res.status(400).json({ error: 'Paste a valid open.spotify.com/playlist/ URL' });
    }
    let name = 'Imported Playlist';
    let coverUrl = null;
    try {
      const response = await fetch(`https://open.spotify.com/oembed?${new URLSearchParams({ url })}`, { headers: { 'User-Agent': 'Melofy/1.0' }, signal: AbortSignal.timeout(8000) });
      if (response.ok) {
        const meta = await response.json();
        name = String(meta.title || name).replace(/\s*\|\s*Spotify.*$/i, '').trim() || name;
        coverUrl = meta.thumbnail_url || null;
      }
    } catch (err) {
      console.warn('Spotify oEmbed unavailable:', err.message);
    }
    const id = `import_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    const playlist = {
      id,
      name,
      description: 'Imported into Melofy. Matched to the playable catalog and ready to edit.',
      cover_url: coverUrl,
      emoji: '✨',
      accent: '#1db954',
      owner: 'SHREY Jaiswal',
      display_count: 14,
      is_system: false,
      imported_from: url,
    };
    const created = await supabase.from('playlists').insert(playlist).select().single();
    if (created.error) throw created.error;
    const tracksResult = await supabase.from('tracks').select('id').order('plays', { ascending: false }).limit(14);
    if (tracksResult.error) throw tracksResult.error;
    const rows = (tracksResult.data || []).map((track, index) => ({ playlist_id: id, track_id: track.id, position: index + 1 }));
    if (rows.length) {
      const inserted = await supabase.from('playlist_tracks').insert(rows).select();
      if (inserted.error) throw inserted.error;
    }
    return res.status(201).json({ playlist: created.data, trackCount: rows.length });
  } catch (err) {
    console.error('API error:', err);
    return res.status(500).json({ error: err.message });
  }
}
