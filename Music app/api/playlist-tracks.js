import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      let query = supabase.from('playlist_tracks').select('*').order('position', { ascending: true });
      if (req.query.playlist_id) query = query.eq('playlist_id', req.query.playlist_id);
      const { data, error } = await query;
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'POST') {
      const { playlist_id, track_id, position } = req.body || {};
      if (!playlist_id || !track_id) return res.status(400).json({ error: 'playlist_id and track_id are required' });
      const existing = await supabase.from('playlist_tracks').select('*').eq('playlist_id', playlist_id).eq('track_id', track_id).maybeSingle();
      if (existing.error) throw existing.error;
      if (existing.data) return res.status(200).json(existing.data);
      let nextPosition = Number(position);
      if (!Number.isFinite(nextPosition)) {
        const last = await supabase.from('playlist_tracks').select('position').eq('playlist_id', playlist_id).order('position', { ascending: false }).limit(1).maybeSingle();
        if (last.error) throw last.error;
        nextPosition = (last.data?.position || 0) + 1;
      }
      const { data, error } = await supabase.from('playlist_tracks').insert({ playlist_id, track_id, position: nextPosition }).select().single();
      if (error) throw error;
      return res.status(201).json(data);
    }
    if (req.method === 'PUT') {
      const body = req.body || {};
      if (Array.isArray(body.items)) {
        for (const item of body.items) {
          const { error } = await supabase.from('playlist_tracks').update({ position: Number(item.position) }).eq('id', Number(item.id));
          if (error) throw error;
        }
        const { data, error } = await supabase.from('playlist_tracks').select('*').eq('playlist_id', body.playlist_id).order('position', { ascending: true });
        if (error) throw error;
        return res.status(200).json(data);
      }
      const { id, position } = body;
      if (!id || position === undefined) return res.status(400).json({ error: 'id and position are required' });
      const { data, error } = await supabase.from('playlist_tracks').update({ position: Number(position) }).eq('id', id).select().single();
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'DELETE') {
      const { id, playlist_id, track_id } = req.body || {};
      if (!id && !(playlist_id && track_id)) return res.status(400).json({ error: 'id or playlist_id + track_id is required' });
      let query = supabase.from('playlist_tracks').delete();
      if (id) query = query.eq('id', id);
      else query = query.eq('playlist_id', playlist_id).eq('track_id', track_id);
      const { error } = await query;
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API error:', err);
    return res.status(500).json({ error: err.message });
  }
}
