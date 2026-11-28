import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { data, error } = await supabase.from('history').select('*').order('played_at', { ascending: false }).limit(100);
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'POST') {
      const { trackId, playSeconds } = req.body || {};
      if (!trackId) return res.status(400).json({ error: 'trackId is required' });
      const { data, error } = await supabase.from('history').insert({ track_id: trackId, play_seconds: Math.max(0, Math.round(Number(playSeconds || 0))) }).select().single();
      if (error) throw error;
      const track = await supabase.from('tracks').select('plays').eq('id', trackId).maybeSingle();
      if (!track.error && track.data) {
        await supabase.from('tracks').update({ plays: Number(track.data.plays || 0) + 1 }).eq('id', trackId);
      }
      return res.status(201).json(data);
    }
    if (req.method === 'DELETE') {
      const { all } = req.body || {};
      if (!all) return res.status(400).json({ error: 'all is required' });
      const { error } = await supabase.from('history').delete().neq('id', -1);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API error:', err);
    return res.status(500).json({ error: err.message });
  }
}
