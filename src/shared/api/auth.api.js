// Sources: docs/architecture/shared-core.md#2-srcsharedapi-nơi-duy-nhất-gọi-mạng--baas
import { supabaseClient } from './supabase.client.js';

function requireClient() {
  if (!supabaseClient) {
    throw new Error('Chưa cấu hình kết nối Supabase (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY).');
  }
  return supabaseClient;
}

export const AuthAPI = {
  async getSession() {
    const client = requireClient();
    const { data: { session } } = await client.auth.getSession();
    return session;
  },

  async getAAL() {
    return await requireClient().auth.mfa.getAuthenticatorAssuranceLevel();
  },

  async listFactors() {
    return await requireClient().auth.mfa.listFactors();
  },

  async unenrollFactor(factorId) {
    return await requireClient().auth.mfa.unenroll({ factorId });
  },

  async enrollTOTP(friendlyName = 'Admin Trung Tam ABC') {
    return await requireClient().auth.mfa.enroll({ factorType: 'totp', friendlyName });
  },

  async verifyOTP(factorId, code) {
    return await requireClient().auth.mfa.challengeAndVerify({ factorId, code });
  },

  async signIn(email, password) {
    return await requireClient().auth.signInWithPassword({ email, password });
  },

  async signOut() {
    return await requireClient().auth.signOut();
  }
};
