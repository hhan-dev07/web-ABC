// Sources: docs/02_REQUIREMENTS.md#FR-007; docs/architecture/admin-modules.md#1-danh-sách-module-dự-kiến-srcadmin
import { AuthAPI } from '../shared/api/auth.api.js';

let currentMfaFactorId = null;
let onAuthenticatedCallback = null;
let authListenersBound = false;

function showLoginSubView(viewName) {
  const loginForm = document.getElementById('login-form');
  const enrollBox = document.getElementById('mfa-enroll-box');
  const verifyForm = document.getElementById('mfa-verify-form');
  const subtitle = document.getElementById('login-subtitle');

  loginForm?.classList.add('hidden');
  enrollBox?.classList.add('hidden');
  verifyForm?.classList.add('hidden');

  if (viewName === 'enroll') {
    if (subtitle) subtitle.textContent = 'Bước 2/2: Thiết lập mã xác thực OTP';
    enrollBox?.classList.remove('hidden');
  } else if (viewName === 'verify') {
    if (subtitle) subtitle.textContent = 'Bước 2/2: Nhập mã OTP bảo mật';
    verifyForm?.classList.remove('hidden');
    document.getElementById('mfa-verify-code')?.focus();
  } else {
    if (subtitle) subtitle.textContent = 'Đăng nhập bằng tài khoản Admin được cấp';
    loginForm?.classList.remove('hidden');
  }
}

function showUnauthenticated(message = '') {
  document.getElementById('login-section')?.classList.remove('hidden');
  document.getElementById('dashboard-section')?.classList.add('hidden');
  showLoginSubView('password');

  const errEl = document.getElementById('login-error');
  if (errEl) {
    if (message) {
      errEl.textContent = message;
      errEl.classList.remove('hidden');
    } else {
      errEl.classList.add('hidden');
    }
  }
}

function bindAuthForms() {
  if (authListenersBound) return;
  authListenersBound = true;

  document.getElementById('login-form')?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const email = (document.getElementById('admin-email')?.value || '').trim();
    const password = document.getElementById('admin-password')?.value || '';
    const errEl = document.getElementById('login-error');
    const btn = document.getElementById('login-btn');

    errEl?.classList.add('hidden');
    if (btn) {
      btn.disabled = true;
      btn.textContent = 'Đang kiểm tra mật khẩu...';
    }

    try {
      const { error } = await AuthAPI.signIn(email, password);
      if (error) {
        if (errEl) {
          errEl.textContent = 'Sai email hoặc mật khẩu quản trị. Vui lòng thử lại.';
          errEl.classList.remove('hidden');
        }
      } else {
        await checkAuth();
      }
    } catch (err) {
      if (errEl) {
        errEl.textContent = err?.message || 'Không thể kết nối máy chủ xác thực.';
        errEl.classList.remove('hidden');
      }
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = 'Tiếp tục xác thực OTP';
      }
    }
  });

  document.getElementById('mfa-enroll-form')?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const codeInput = document.getElementById('mfa-enroll-code');
    const code = (codeInput?.value || '').trim();
    const errEl = document.getElementById('mfa-enroll-error');
    const btn = document.getElementById('mfa-enroll-btn');

    errEl?.classList.add('hidden');
    if (btn) {
      btn.disabled = true;
      btn.textContent = 'Đang kích hoạt...';
    }

    try {
      const { error } = await AuthAPI.verifyOTP(currentMfaFactorId, code);
      if (error) {
        if (errEl) {
          errEl.textContent = 'Mã OTP chưa đúng hoặc đã hết hạn. Vui lòng nhập 6 số mới nhất trên điện thoại.';
          errEl.classList.remove('hidden');
        }
      } else {
        if (codeInput) codeInput.value = '';
        await checkAuth();
      }
    } catch (err) {
      if (errEl) {
        errEl.textContent = err?.message || 'Lỗi xác thực OTP.';
        errEl.classList.remove('hidden');
      }
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = 'Kích hoạt OTP & Vào quản trị';
      }
    }
  });

  document.getElementById('mfa-verify-form')?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const codeInput = document.getElementById('mfa-verify-code');
    const code = (codeInput?.value || '').trim();
    const errEl = document.getElementById('mfa-verify-error');
    const btn = document.getElementById('mfa-verify-btn');

    errEl?.classList.add('hidden');
    if (btn) {
      btn.disabled = true;
      btn.textContent = 'Đang xác thực OTP...';
    }

    try {
      const { error } = await AuthAPI.verifyOTP(currentMfaFactorId, code);
      if (error) {
        if (errEl) {
          errEl.textContent = 'Mã OTP không chính xác. Vui lòng kiểm tra lại 6 chữ số trên điện thoại.';
          errEl.classList.remove('hidden');
        }
      } else {
        if (codeInput) codeInput.value = '';
        await checkAuth();
      }
    } catch (err) {
      if (errEl) {
        errEl.textContent = err?.message || 'Lỗi xác thực OTP.';
        errEl.classList.remove('hidden');
      }
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = 'Xác nhận mã OTP';
      }
    }
  });
}

export function initAuthMfa({ onAuthenticated } = {}) {
  onAuthenticatedCallback = typeof onAuthenticated === 'function' ? onAuthenticated : null;
  bindAuthForms();
}

export async function checkAuth() {
  let session = null;
  try {
    session = await AuthAPI.getSession();
  } catch (err) {
    showUnauthenticated(err?.message || 'Không thể kiểm tra phiên đăng nhập.');
    return;
  }

  if (!session) {
    showUnauthenticated();
    return;
  }

  const { data: aalData, error: aalError } = await AuthAPI.getAAL();
  if (aalError) {
    console.error('Lỗi kiểm tra MFA:', aalError.message);
    showUnauthenticated('Lỗi kiểm tra bảo mật 2 lớp (MFA): ' + aalError.message);
    return;
  }

  if (aalData?.currentLevel === 'aal2') {
    document.getElementById('login-section')?.classList.add('hidden');
    document.getElementById('dashboard-section')?.classList.remove('hidden');
    const badge = document.getElementById('user-badge');
    if (badge) {
      badge.textContent = `Đang đăng nhập (Bảo mật OTP): ${session.user?.email || 'Admin'}`;
    }
    if (onAuthenticatedCallback) {
      await onAuthenticatedCallback(session);
    }
    return;
  }

  document.getElementById('login-section')?.classList.remove('hidden');
  document.getElementById('dashboard-section')?.classList.add('hidden');

  const { data: factorsData, error: factorsError } = await AuthAPI.listFactors();
  if (factorsError) {
    showUnauthenticated('Không thể kiểm tra danh sách bảo mật OTP: ' + factorsError.message);
    return;
  }

  const verifiedFactor = factorsData?.totp?.find((f) => f.status === 'verified');

  if (verifiedFactor) {
    currentMfaFactorId = verifiedFactor.id;
    showLoginSubView('verify');
    return;
  }

  const unverifiedFactors = factorsData?.all?.filter((f) => f.status === 'unverified') || [];
  for (const factor of unverifiedFactors) {
    await AuthAPI.unenrollFactor(factor.id);
  }

  const { data: enrollData, error: enrollErr } = await AuthAPI.enrollTOTP();
  if (enrollErr) {
    showUnauthenticated('Không thể khởi tạo mã QR OTP: ' + enrollErr.message);
    return;
  }

  const qrCode = String(enrollData?.totp?.qr_code || '');
  if (!/^data:image\/(svg\+xml|png|jpeg|webp)[;,]/i.test(qrCode)) {
    showUnauthenticated('Mã QR OTP trả về không hợp lệ. Vui lòng thử lại.');
    return;
  }

  currentMfaFactorId = enrollData.id;
  const qrImg = document.getElementById('mfa-qr-img');
  const secretCode = document.getElementById('mfa-secret-code');
  if (qrImg) qrImg.src = qrCode;
  if (secretCode) secretCode.textContent = enrollData.totp.secret;
  showLoginSubView('enroll');
}

export async function handleLogout() {
  try {
    await AuthAPI.signOut();
  } catch (err) {
    console.error('Lỗi đăng xuất:', err);
  } finally {
    currentMfaFactorId = null;
    await checkAuth();
  }
}
