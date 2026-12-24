const StudentsAPI = {
  async getAll(level = 'all') {
    let query = supabaseClient
      .from('top_students')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (level !== 'all') {
      query = query.eq('level', level);
    }
    return await query;
  },

  async count() {
    return await supabaseClient.from('top_students').select('*', { count: 'exact', head: true });
  },

  async create(payload) {
    return await supabaseClient.from('top_students').insert([payload]);
  },

  async update(id, payload) {
    return await supabaseClient.from('top_students').update(payload).eq('id', id);
  },

  async delete(id) {
    return await supabaseClient.from('top_students').delete().eq('id', id);
  }
};
