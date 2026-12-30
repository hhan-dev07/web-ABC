// Sources: docs/architecture/shared-core.md#2-srcsharedapi-nơi-duy-nhất-gọi-mạng--baas; docs/database/schema.md#1-bảng-news_posts
import {
  isMissingColumnError,
  supabaseClient,
  unavailableResult
} from './supabase.client.js';

function stripExtendedNewsColumns(payload) {
  if (!payload || typeof payload !== 'object') return payload;
  const { status, is_featured, event_date, location, ...legacyPayload } = payload;
  return legacyPayload;
}

export const NewsAPI = {
  async getPublic(category = 'all') {
    if (!supabaseClient) return unavailableResult();

    let query = supabaseClient
      .from('news_posts')
      .select('*')
      .in('status', ['published', 'ended'])
      .order('is_featured', { ascending: false })
      .order('event_date', { ascending: true, nullsFirst: false })
      .order('created_at', { ascending: false });

    if (category && category !== 'all') {
      query = query.eq('category', category);
    }

    const res = await query;
    if (!isMissingColumnError(res.error)) {
      return { data: res.data, error: res.error, schemaLegacy: false };
    }

    // Graceful fallback when running against the un-migrated Supabase schema
    let fallbackQuery = supabaseClient
      .from('news_posts')
      .select('*')
      .order('created_at', { ascending: false });

    if (category && category !== 'all') {
      fallbackQuery = fallbackQuery.eq('category', category);
    }

    const fallbackRes = await fallbackQuery;
    return { data: fallbackRes.data, error: fallbackRes.error, schemaLegacy: true };
  },

  async getAll(category = 'all', status = 'all') {
    if (!supabaseClient) return unavailableResult();

    let query = supabaseClient
      .from('news_posts')
      .select('*')
      .order('created_at', { ascending: false });

    if (category && category !== 'all') {
      query = query.eq('category', category);
    }
    if (status && status !== 'all') {
      query = query.eq('status', status);
    }

    const res = await query;
    if (!isMissingColumnError(res.error)) {
      return { data: res.data, error: res.error, schemaLegacy: false };
    }

    // Graceful fallback if the `status` column does not exist yet
    let fallbackQuery = supabaseClient
      .from('news_posts')
      .select('*')
      .order('created_at', { ascending: false });

    if (category && category !== 'all') {
      fallbackQuery = fallbackQuery.eq('category', category);
    }

    const fallbackRes = await fallbackQuery;
    return { data: fallbackRes.data, error: fallbackRes.error, schemaLegacy: true };
  },

  async create(payload) {
    if (!supabaseClient) return unavailableResult();
    const res = await supabaseClient.from('news_posts').insert([payload]);
    if (!isMissingColumnError(res.error)) return res;
    return await supabaseClient.from('news_posts').insert([stripExtendedNewsColumns(payload)]);
  },

  async update(id, payload) {
    if (!supabaseClient) return unavailableResult();
    const res = await supabaseClient.from('news_posts').update(payload).eq('id', id);
    if (!isMissingColumnError(res.error)) return res;
    return await supabaseClient.from('news_posts').update(stripExtendedNewsColumns(payload)).eq('id', id);
  },

  async delete(id) {
    if (!supabaseClient) return unavailableResult();
    return await supabaseClient.from('news_posts').delete().eq('id', id);
  },

  async getSystemStats() {
    if (!supabaseClient) return unavailableResult();
    return await supabaseClient.rpc('get_system_stats');
  }
};
