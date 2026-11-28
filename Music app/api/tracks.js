import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { data, error } = await supabase.from('tracks').select('*').order('plays', { ascending: false });
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'POST') {
      const body = req.body || {};
      if (!body.title || !body.artist || !body.preview_url) return res.status(400).json({ error: 'title, artist and preview_url are required' });
      const id = body.id || `custom_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
      const row = {
        id,
        title: body.title,
        artist: body.artist,
        album: body.album || body.title,
        artwork_url: body.artwork_url || '',
        preview_url: body.preview_url,
        duration: Number(body.duration || 180),
        genre: body.genre || 'Music',
        release_date: body.release_date || new Date().toISOString(),
        accent: body.accent || '#7c5cff',
        plays: Number(body.plays || 0),
        source: body.source || 'Custom',
      };
      const { data, error } = await supabase.from('tracks').insert(row).select().single();
      if (error) throw error;
      return res.status(201).json(data);
    }
    if (req.method === 'PUT') {
      const { id, ...patch } = req.body || {};
      if (!id) return res.status(400).json({ error: 'id is required' });
      const { data, error } = await supabase.from('tracks').update(patch).eq('id', id).select().single();
      if (error) throw error;
      return res.status(200).json(data);
    }
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API error:', err);
    return res.status(500).json({ error: err.message });
  }
}
