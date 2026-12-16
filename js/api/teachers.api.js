const TeachersAPI = {
  async getAll(category = 'all') {
    let query = supabaseClient
      .from('teachers')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (category !== 'all') {
      query = query.eq('category', category);
    }
    return await query;
  },

  async count() {
    return await supabaseClient.from('teachers').select('*', { count: 'exact', head: true });
  },

  async create(payload) {
    return await supabaseClient.from('teachers').insert([payload]);
  },

  async update(id, payload) {
    return await supabaseClient.from('teachers').update(payload).eq('id', id);
  },

  async delete(id) {
    return await supabaseClient.from('teachers').delete().eq('id', id);
  }
};
