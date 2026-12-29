// Sources: docs/architecture/shared-core.md#2-srcsharedapi-nơi-duy-nhất-gọi-mạng--baas
import { requireSupabaseClient } from './supabase.client.js';

export const AuthAPI = {
  async getSession() {
    const client = requireSupabaseClient();
    const { data: { session } } = await client.auth.getSession();
    return session;
  },

  async getAAL() {
    return await requireSupabaseClient().auth.mfa.getAuthenticatorAssuranceLevel();
  },

  async listFactors() {
    return await requireSupabaseClient().auth.mfa.listFactors();
  },

  async unenrollFactor(factorId) {
    return await requireSupabaseClient().auth.mfa.unenroll({ factorId });
  },

  async enrollTOTP(friendlyName = 'Admin Trung Tam ABC') {
    return await requireSupabaseClient().auth.mfa.enroll({ factorType: 'totp', friendlyName });
  },

  async verifyOTP(factorId, code) {
    return await requireSupabaseClient().auth.mfa.challengeAndVerify({ factorId, code });
  },

  async signIn(email, password) {
    return await requireSupabaseClient().auth.signInWithPassword({ email, password });
  },

  async signOut() {
    return await requireSupabaseClient().auth.signOut();
  }
};
