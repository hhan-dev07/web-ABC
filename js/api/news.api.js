const NewsAPI = {
  async getAll(category = 'all') {
    let query = supabaseClient
      .from('news_posts')
      .select('*')
      .order('created_at', { ascending: false });

    if (category !== 'all') {
      query = query.eq('category', category);
    }
    return await query;
  },

  async getById(id) {
    return await supabaseClient
      .from('news_posts')
      .select('*')
      .eq('id', id)
      .maybeSingle();
  },

  async create(payload) {
    return await supabaseClient.from('news_posts').insert([payload]);
  },

  async update(id, payload) {
    return await supabaseClient.from('news_posts').update(payload).eq('id', id);
  },

  async delete(id) {
    return await supabaseClient.from('news_posts').delete().eq('id', id);
  },

  async getSystemStats() {
    return await supabaseClient.rpc('get_system_stats');
  }
};
