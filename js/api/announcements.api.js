const AnnouncementsAPI = {
  async getAll(onlyActive = false) {
    let query = supabaseClient
      .from('announcements')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (onlyActive) {
      query = query.eq('is_active', true);
    }
    return await query;
  },

  async count() {
    return await supabaseClient.from('announcements').select('*', { count: 'exact', head: true });
  },

  async create(payload) {
    return await supabaseClient.from('announcements').insert([payload]).select();
  },

  async update(id, payload) {
    return await supabaseClient.from('announcements').update(payload).eq('id', id).select();
  },

  async delete(id) {
    return await supabaseClient.from('announcements').delete().eq('id', id);
  }
};
