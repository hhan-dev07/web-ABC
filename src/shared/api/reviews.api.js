// Sources: backend/schema.sql (public.parent_reviews); src/shared/api/announcements.api.js
import {
  isMissingTableError,
  supabaseClient,
  unavailableResult
} from './supabase.client.js';

export const ReviewsAPI = {
  async getAll(onlyActive = false) {
    if (!supabaseClient) return unavailableResult({ missingTable: false });

    let query = supabaseClient
      .from('parent_reviews')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (onlyActive) {
      query = query.eq('is_active', true);
    }

    const res = await query;
    if (isMissingTableError(res.error)) {
      return { data: [], error: res.error, missingTable: true };
    }
    return { data: res.data || [], error: res.error, missingTable: false };
  },

  async create(payload) {
    if (!supabaseClient) return unavailableResult();
    return await supabaseClient.from('parent_reviews').insert([payload]);
  },

  async update(id, payload) {
    if (!supabaseClient) return unavailableResult();
    return await supabaseClient.from('parent_reviews').update(payload).eq('id', id);
  },

  async delete(id) {
    if (!supabaseClient) return unavailableResult();
    return await supabaseClient.from('parent_reviews').delete().eq('id', id);
  }
};
