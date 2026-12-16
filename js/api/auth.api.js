const AuthAPI = {
  async getSession() {
    const { data: { session } } = await supabaseClient.auth.getSession();
    return session;
  },

  async getAAL() {
    return await supabaseClient.auth.mfa.getAuthenticatorAssuranceLevel();
  },

  async listFactors() {
    return await supabaseClient.auth.mfa.listFactors();
  },

  async unenrollFactor(factorId) {
    return await supabaseClient.auth.mfa.unenroll({ factorId });
  },

  async enrollTOTP(friendlyName = 'Admin Trung Tam ABC') {
    return await supabaseClient.auth.mfa.enroll({ factorType: 'totp', friendlyName });
  },

  async verifyOTP(factorId, code) {
    return await supabaseClient.auth.mfa.challengeAndVerify({ factorId, code });
  },

  async signIn(email, password) {
    return await supabaseClient.auth.signInWithPassword({ email, password });
  },

  async signOut() {
    return await supabaseClient.auth.signOut();
  }
};
