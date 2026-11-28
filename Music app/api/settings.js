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
  res.setHeader('Access-Control-Allow-Methods', 'GET, PUT, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { data, error } = await supabase.from('settings').select('*').eq('id', 'default').maybeSingle();
      if (error) throw error;
      if (data) return res.status(200).json(data);
      const created = await supabase.from('settings').insert(DEFAULTS).select().single();
      if (created.error) throw created.error;
      return res.status(200).json(created.data);
    }
    if (req.method === 'PUT') {
      const body = req.body || {};
      const allowed = ['current_track_id', 'volume', 'muted', 'shuffle', 'repeat_mode', 'lyrics_offset', 'lyrics_source', 'user_name'];
      const patch = { id: 'default', updated_at: new Date().toISOString() };
      for (const key of allowed) if (body[key] !== undefined) patch[key] = body[key];
      const { data, error } = await supabase.from('settings').upsert(patch, { onConflict: 'id' }).select().single();
      if (error) throw error;
      return res.status(200).json(data);
    }
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API error:', err);
    return res.status(500).json({ error: err.message });
  }
}
