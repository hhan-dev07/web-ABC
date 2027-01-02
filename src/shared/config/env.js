// Sources: docs/architecture/shared-core.md#1-srcsharedconfigenvjs
const metaEnv = (typeof import.meta !== 'undefined' && import.meta.env) ? import.meta.env : {};

export const SUPABASE_URL = (metaEnv.VITE_SUPABASE_URL || '').trim();
export const SUPABASE_ANON_KEY = (metaEnv.VITE_SUPABASE_ANON_KEY || '').trim();

export const CLOUDINARY_CONFIG = {
  cloudName: (metaEnv.VITE_CLOUDINARY_CLOUD_NAME || '').trim(),
  uploadPreset: (metaEnv.VITE_CLOUDINARY_UPLOAD_PRESET || '').trim()
};

export const APP_LINKS = {
  chPlay: 'https://play.google.com/store/apps/details?id=com.abcedu.app',
  appStore: 'https://apps.apple.com/us/app/abc-learning-hub/id6783284168'
};

export const ZALO_URL = 'https://zalo.me/0903932858';
export const HOTLINE = '0903932858';
export const GOOGLE_SCRIPT_URL = (
  metaEnv.VITE_GOOGLE_SCRIPT_URL ||
  'https://script.google.com/macros/s/AKfycbytKX5aUU9Iz8i-A7jVClnaFrERoxNeQrHO8xXAjm9Ai3V1qTyfL7NuvK28ZYEgxm2cmw/exec'
).trim();

if (typeof window !== 'undefined' && (!SUPABASE_URL || !SUPABASE_ANON_KEY)) {
  console.warn('[env] Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. Supabase features will fall back to static data.');
}
