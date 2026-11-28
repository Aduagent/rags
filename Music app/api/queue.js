import supabase from './db-client.js';

const writeQueue = async (ids) => {
  const { error: deleteError } = await supabase.from('queue').delete().neq('id', -1);
  if (deleteError) throw deleteError;
  if (!ids.length) return [];
  const rows = ids.map((track_id, index) => ({ track_id, position: index + 1 }));
  const { data, error } = await supabase.from('queue').insert(rows).select().order('position', { ascending: true });
  if (error) throw error;
  return data || [];
};

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { data, error } = await supabase.from('queue').select('*').order('position', { ascending: true });
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'POST') {
      const { trackIds } = req.body || {};
      if (!Array.isArray(trackIds)) return res.status(400).json({ error: 'trackIds must be an array' });
      const data = await writeQueue(trackIds.map(String));
      return res.status(200).json(data);
    }
    if (req.method === 'PUT') {
      const { trackId, next } = req.body || {};
      if (!trackId) return res.status(400).json({ error: 'trackId is required' });
      const current = await supabase.from('queue').select('*').order('position', { ascending: true });
      if (current.error) throw current.error;
      const ids = (current.data || []).map((row) => row.track_id).filter((id) => id !== trackId);
      if (next) ids.splice(1, 0, String(trackId));
      else ids.push(String(trackId));
      const data = await writeQueue(ids);
      return res.status(200).json(data);
    }
    if (req.method === 'DELETE') {
      const { id, all } = req.body || {};
      if (all) {
        const { error } = await supabase.from('queue').delete().neq('id', -1);
        if (error) throw error;
        return res.status(200).json([]);
      }
      if (!id) return res.status(400).json({ error: 'id or all is required' });
      const { error } = await supabase.from('queue').delete().eq('id', id);
      if (error) throw error;
      const { data, error: readError } = await supabase.from('queue').select('*').order('position', { ascending: true });
      if (readError) throw readError;
      return res.status(200).json(data);
    }
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API error:', err);
    return res.status(500).json({ error: err.message });
  }
}
