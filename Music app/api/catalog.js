import supabase from './db-client.js';

const DEFAULTS = {
  id: 'default',
  current_track_id: null,
  volume: 0.72,
  muted: false,
  shuffle: false,
  repeat_mode: 'off',
  lyrics_offset: 0,
  lyrics_source: '0',
  user_name: 'SHREY Jaiswal',
};

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

    const results = await Promise.all([
      supabase.from('tracks').select('*').order('plays', { ascending: false }),
      supabase.from('playlists').select('*').order('created_at', { ascending: true }),
      supabase.from('playlist_tracks').select('*').order('position', { ascending: true }),
      supabase.from('likes').select('*').order('created_at', { ascending: false }),
      supabase.from('queue').select('*').order('position', { ascending: true }),
      supabase.from('history').select('*').order('played_at', { ascending: false }).limit(100),
      supabase.from('settings').select('*').eq('id', 'default').maybeSingle(),
    ]);

    for (const result of results) if (result.error) throw result.error;

    let settings = results[6].data;
    if (!settings) {
      const created = await supabase.from('settings').insert(DEFAULTS).select().single();
      if (created.error) throw created.error;
      settings = created.data;
    }

    return res.status(200).json({
      tracks: results[0].data || [],
      playlists: results[1].data || [],
      playlistTracks: results[2].data || [],
      likes: results[3].data || [],
      queue: results[4].data || [],
      history: results[5].data || [],
      settings,
    });
  } catch (err) {
    console.error('API error:', err);
    return res.status(500).json({ error: err.message });
  }
}
