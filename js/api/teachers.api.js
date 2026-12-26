const TeachersAPI = {
  async getAll(category = 'all') {
    const buildQuery = (withPinnedOrder) => {
      let query = supabaseClient
        .from('teachers')
        .select('*');

      if (withPinnedOrder) {
        query = query.order('is_pinned', { ascending: false });
      }
      query = query
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false });

      if (category !== 'all') {
        query = query.eq('category', category);
      }
      return query;
    };

    const res = await buildQuery(true);
    if (res.error && String(res.error.message || '').toLowerCase().includes('is_pinned')) {
      return await buildQuery(false);
    }
    return res;
  },

  async getById(id) {
    return await supabaseClient
      .from('teachers')
      .select('*')
      .eq('id', id)
      .maybeSingle();
  },

  async count() {
    return await supabaseClient.from('teachers').select('*', { count: 'exact', head: true });
  },

  async create(payload) {
    return await supabaseClient.from('teachers').insert([payload]).select();
  },

  async update(id, payload) {
    return await supabaseClient.from('teachers').update(payload).eq('id', id).select();
  },

  async delete(id) {
    return await supabaseClient.from('teachers').delete().eq('id', id);
  }
};
