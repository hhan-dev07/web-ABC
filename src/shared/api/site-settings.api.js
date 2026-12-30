// Sources: docs/database/schema.md#9-bảng-site_settings; docs/architecture/shared-core.md#2-srcsharedapi-nơi-duy-nhất-gọi-mạng--baas; docs/02_REQUIREMENTS.md#FR-016
import { supabaseClient, unavailableResult } from './supabase.client.js';

export const SiteSettingsAPI = {
  async getAll() {
    if (!supabaseClient) return unavailableResult();
    return await supabaseClient
      .from('site_settings')
      .select('key, value, updated_at');
  },

  async upsert(key, value) {
    if (!supabaseClient) return unavailableResult();
    return await supabaseClient
      .from('site_settings')
      .upsert(
        {
          key,
          value,
          updated_at: new Date().toISOString()
        },
        { onConflict: 'key' }
      )
      .select();
  },

  async remove(key) {
    if (!supabaseClient) return unavailableResult();
    return await supabaseClient
      .from('site_settings')
      .delete()
      .eq('key', key);
  }
};
