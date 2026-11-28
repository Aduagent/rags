import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { data, error } = await supabase.from('likes').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'POST') {
      const { trackId } = req.body || {};
      if (!trackId) return res.status(400).json({ error: 'trackId is required' });
      const existing = await supabase.from('likes').select('track_id').eq('track_id', trackId).maybeSingle();
      if (existing.error) throw existing.error;
      if (existing.data) {
        const { error } = await supabase.from('likes').delete().eq('track_id', trackId);
        if (error) throw error;
        return res.status(200).json({ liked: false, trackId });
      }
      const { data, error } = await supabase.from('likes').insert({ track_id: trackId }).select().single();
      if (error) throw error;
      return res.status(201).json({ liked: true, trackId, row: data });
    }
    if (req.method === 'DELETE') {
      const { trackId, all } = req.body || {};
      let query = supabase.from('likes').delete();
      if (all) query = query.neq('track_id', '');
      else if (trackId) query = query.eq('track_id', trackId);
      else return res.status(400).json({ error: 'trackId or all is required' });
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
