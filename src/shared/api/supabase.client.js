// Sources: docs/architecture/shared-core.md#2-srcsharedapi-nơi-duy-nhất-gọi-mạng--baas
import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../config/env.js';

const SUPABASE_UNAVAILABLE_MSG =
  'Chưa cấu hình kết nối Supabase (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY).';

export const supabaseClient = (SUPABASE_URL && SUPABASE_ANON_KEY)
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

export function unavailableResult(extra = {}) {
  return {
    data: null,
    error: new Error(SUPABASE_UNAVAILABLE_MSG),
    ...extra
  };
}

export function requireSupabaseClient() {
  if (!supabaseClient) {
    throw new Error(SUPABASE_UNAVAILABLE_MSG);
  }
  return supabaseClient;
}

export function isMissingColumnError(error) {
  if (!error) return false;
  return error.code === '42703' || /column .* does not exist/i.test(error.message || '');
}

export function isMissingTableError(error) {
  if (!error) return false;
  return (
    error.code === '42P01' ||
    error.code === 'PGRST205' ||
    /relation .* does not exist|could not find the table|schema cache/i.test(error.message || '')
  );
}
