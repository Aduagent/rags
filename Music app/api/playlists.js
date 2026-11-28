import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { data, error } = await supabase.from('playlists').select('*').order('created_at', { ascending: true });
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'POST') {
      const body = req.body || {};
      const name = String(body.name || '').trim();
      if (!name) return res.status(400).json({ error: 'Playlist name is required' });
      const id = body.id || `pl_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
      const row = {
        id,
        name,
        description: body.description || 'A fresh Melofy playlist.',
        cover_url: body.cover_url || null,
        emoji: body.emoji || '🎧',
        accent: body.accent || '#7c5cff',
        owner: body.owner || 'SHREY Jaiswal',
        display_count: Number(body.display_count || 0),
        is_system: Boolean(body.is_system || false),
        imported_from: body.imported_from || 'local',
      };
      const { data, error } = await supabase.from('playlists').insert(row).select().single();
      if (error) throw error;
      return res.status(201).json(data);
    }
    if (req.method === 'PUT') {
      const { id, ...rest } = req.body || {};
      if (!id) return res.status(400).json({ error: 'id is required' });
      const allowed = ['name', 'description', 'cover_url', 'emoji', 'accent', 'owner', 'display_count', 'is_system', 'imported_from'];
      const patch = {};
      for (const key of allowed) if (rest[key] !== undefined) patch[key] = rest[key];
      if (patch.name !== undefined) {
        patch.name = String(patch.name).trim();
        if (!patch.name) return res.status(400).json({ error: 'Playlist name cannot be empty' });
      }
      const { data, error } = await supabase.from('playlists').update(patch).eq('id', id).select().single();
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'DELETE') {
      const { id } = req.body || {};
      if (!id) return res.status(400).json({ error: 'id is required' });
      if (id === 'liked') return res.status(400).json({ error: 'Liked Songs cannot be deleted' });
      const { error } = await supabase.from('playlists').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API error:', err);
    return res.status(500).json({ error: err.message });
  }
}
