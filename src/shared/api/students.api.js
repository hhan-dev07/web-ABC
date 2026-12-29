// Sources: docs/database/schema.md#7-bảng-top_students; docs/architecture/shared-core.md#2-srcsharedapi-nơi-duy-nhất-gọi-mạng--baas; docs/02_REQUIREMENTS.md#FR-014
import { supabaseClient, unavailableResult } from './supabase.client.js';

export const StudentsAPI = {
  async getAll(level = 'all') {
    if (!supabaseClient) return unavailableResult();

    let query = supabaseClient
      .from('top_students')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (level && level !== 'all') {
      query = query.eq('level', level);
    }

    return await query;
  },

  async count() {
    if (!supabaseClient) return unavailableResult({ count: 0 });
    return await supabaseClient
      .from('top_students')
      .select('*', { count: 'exact', head: true });
  },

  async create(payload) {
    if (!supabaseClient) return unavailableResult();
    return await supabaseClient
      .from('top_students')
      .insert([payload]);
  },

  async update(id, payload) {
    if (!supabaseClient) return unavailableResult();
    return await supabaseClient
      .from('top_students')
      .update(payload)
      .eq('id', id);
  },

  async delete(id) {
    if (!supabaseClient) return unavailableResult();
    return await supabaseClient
      .from('top_students')
      .delete()
      .eq('id', id);
  }
};
