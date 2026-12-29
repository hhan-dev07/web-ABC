// Sources: docs/architecture/shared-core.md#2-srcsharedapi-nơi-duy-nhất-gọi-mạng--baas; docs/database/schema.md#2-bảng-teachers
import { supabaseClient } from './supabase.client.js';

function unavailableResult() {
  return {
    data: null,
    error: new Error('Chưa cấu hình kết nối Supabase (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY).')
  };
}

export const TeachersAPI = {
  async getAll(category = 'all') {
    if (!supabaseClient) return unavailableResult();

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

      if (category && category !== 'all') {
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
    if (!supabaseClient) return unavailableResult();
    return await supabaseClient
      .from('teachers')
      .select('*')
      .eq('id', id)
      .maybeSingle();
  },

  async count() {
    if (!supabaseClient) return { count: 0, ...unavailableResult() };
    return await supabaseClient.from('teachers').select('*', { count: 'exact', head: true });
  },

  async create(payload) {
    if (!supabaseClient) return unavailableResult();
    return await supabaseClient.from('teachers').insert([payload]).select();
  },

  async update(id, payload) {
    if (!supabaseClient) return unavailableResult();
    return await supabaseClient.from('teachers').update(payload).eq('id', id).select();
  },

  async delete(id) {
    if (!supabaseClient) return unavailableResult();
    return await supabaseClient.from('teachers').delete().eq('id', id);
  }
};
