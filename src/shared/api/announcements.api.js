// Sources: docs/database/schema.md#8-bảng-announcements; docs/architecture/shared-core.md#2-srcsharedapi-nơi-duy-nhất-gọi-mạng--baas; docs/02_REQUIREMENTS.md#FR-015
import { supabaseClient } from './supabase.client.js';

function unavailableResult() {
  return {
    data: null,
    error: new Error('Chưa cấu hình kết nối Supabase (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY).')
  };
}

export const AnnouncementsAPI = {
  async getAll(onlyActive = false) {
    if (!supabaseClient) return unavailableResult();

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
    if (!supabaseClient) return { count: 0, ...unavailableResult() };
    return await supabaseClient
      .from('announcements')
      .select('*', { count: 'exact', head: true });
  },

  async create(payload) {
    if (!supabaseClient) return unavailableResult();
    return await supabaseClient
      .from('announcements')
      .insert([payload])
      .select();
  },

  async update(id, payload) {
    if (!supabaseClient) return unavailableResult();
    return await supabaseClient
      .from('announcements')
      .update(payload)
      .eq('id', id)
      .select();
  },

  async delete(id) {
    if (!supabaseClient) return unavailableResult();
    return await supabaseClient
      .from('announcements')
      .delete()
      .eq('id', id);
  }
};
