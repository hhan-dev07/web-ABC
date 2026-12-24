// Sources: docs/architecture/home-modules.md#1-danh-sách-module-dự-kiến-srcpublic; docs/02_REQUIREMENTS.md#FR-006
import { LeadsAPI } from '../shared/api/leads.api.js';
import { ZALO_URL } from '../shared/config/env.js';
import { escapeAttr, escapeHtml } from '../shared/utils/dom.js';
import { normalizeVNPhone } from '../shared/utils/phone.js';

function getOrCreateFeedbackEl(formEl, className) {
  let el = formEl.querySelector(`.${className}`);
  if (!el) {
    el = document.createElement('div');
    el.className = className;
    formEl.appendChild(el);
  }
  return el;
}

function renderPhoneError(feedbackEl, rawPhone, compact) {
  feedbackEl.className = compact
    ? 'lead-feedback text-[11px] font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl px-2.5 py-2 mt-2'
    : 'lead-feedback p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm font-medium';
  feedbackEl.innerHTML = `<i class="fa-solid fa-triangle-exclamation text-red-600 mr-1.5"></i>SĐT &ldquo;${escapeHtml(rawPhone)}&rdquo; chưa hợp lệ! Ba/Mẹ vui lòng nhập đủ 10 chữ số bắt đầu bằng 03, 05, 07, 08 hoặc 09 (ví dụ: <strong>0901234567</strong>).`;
}

function renderSubmitError(feedbackEl, errorMsg, compact) {
  feedbackEl.className = compact
    ? 'lead-feedback text-[11px] font-medium text-red-800 bg-red-50 border border-red-200 rounded-xl px-2.5 py-2 mt-2 space-y-1.5'
    : 'lead-feedback p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm font-medium space-y-2';
  const detail = errorMsg ? `<span class="block text-[11px] opacity-80">${escapeHtml(errorMsg)}</span>` : '';
  feedbackEl.innerHTML = `
    <p><i class="fa-solid fa-circle-exclamation text-red-600 mr-1.5"></i>Hiện chưa thể gửi thông tin do lỗi kết nối hệ thống. Ba/Mẹ vui lòng thử lại hoặc nhắn trực tiếp qua Zalo để được hỗ trợ ngay ạ.</p>
    ${detail}
    <a href="${escapeAttr(ZALO_URL)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 font-bold text-[#0068FF] hover:underline">
      <i class="fa-solid fa-comment-dots"></i>
      <span>Nhắn Zalo Trung Tâm ngay</span>
    </a>
  `;
}

function renderSubmitSuccess(feedbackEl, { parentName, parentPhone, compact }) {
  feedbackEl.className = compact
    ? 'lead-feedback text-emerald-800 bg-emerald-50 p-2.5 rounded-xl border border-emerald-200 text-xs space-y-1'
    : 'lead-feedback p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-medium';
  feedbackEl.innerHTML = compact
    ? `<p class="font-bold"><i class="fa-solid fa-circle-check text-[#43A047] mr-1"></i> Đã xác nhận đăng ký học!</p>
       <p>Phụ huynh: <strong>${escapeHtml(parentName)}</strong> &ndash; SĐT: <strong>${escapeHtml(parentPhone)}</strong></p>
       <p class="text-[11px] text-emerald-700">Thầy Minh đã nhận được thông tin và sẽ nhắn Zalo gửi chi tiết lịch học &amp; ưu đãi cho Ba/Mẹ sớm nhất ạ!</p>`
    : `<i class="fa-solid fa-circle-check text-[#43A047] mr-1.5"></i>Cảm ơn Ba/Mẹ <strong>${escapeHtml(parentName)}</strong>! Thông tin đăng ký (SĐT: <strong>${escapeHtml(parentPhone)}</strong>) đã được ghi nhận, Thầy Minh sẽ liên hệ qua Zalo/SĐT trong ít phút nữa.`;
}

/**
 * Unified lead submission handler for both `#lead-form` and inline chatbox forms.
 * Never fakes success when Supabase returns an error or network fails.
 */
export async function handleLeadSubmission({
  formEl,
  parentName,
  rawPhone,
  program,
  source,
  phoneInputEl = null,
  feedbackEl = null,
  compact = false,
  onSuccess = null
}) {
  if (!formEl) return { ok: false, reason: 'missing-form' };

  const targetFeedback = feedbackEl || getOrCreateFeedbackEl(formEl, 'lead-feedback');
  const submitBtn = formEl.querySelector('button[type="submit"]');

  if (phoneInputEl) {
    phoneInputEl.classList.remove('border-red-500', 'ring-2', 'ring-red-500');
  }

  const normalizedPhone = normalizeVNPhone(rawPhone);
  if (!normalizedPhone) {
    renderPhoneError(targetFeedback, rawPhone, compact);
    targetFeedback.classList.remove('hidden');
    if (phoneInputEl) {
      phoneInputEl.classList.add('border-red-500', 'ring-2', 'ring-red-500');
      phoneInputEl.focus();
    }
    return { ok: false, reason: 'invalid-phone' };
  }

  if (phoneInputEl) {
    phoneInputEl.value = normalizedPhone;
  }

  const safeName = String(parentName || '').trim() || 'Phụ huynh';
  const originalBtnHtml = submitBtn ? submitBtn.innerHTML : '';

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.classList.add('opacity-75', 'cursor-not-allowed');
    submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin mr-1.5"></i><span>Đang gửi thông tin...</span>';
  }
  targetFeedback.classList.add('hidden');

  try {
    const { error } = await LeadsAPI.submit({
      parentName: safeName,
      parentPhone: normalizedPhone,
      program: program || 'Đăng ký tư vấn',
      source: source || 'Form Đăng Ký Website'
    });

    if (error) {
      renderSubmitError(targetFeedback, error.message, compact);
      targetFeedback.classList.remove('hidden');
      return { ok: false, reason: 'api-error', error };
    }

    renderSubmitSuccess(targetFeedback, {
      parentName: safeName,
      parentPhone: normalizedPhone,
      compact
    });
    targetFeedback.classList.remove('hidden');

    if (typeof onSuccess === 'function') {
      onSuccess({ parentName: safeName, parentPhone: normalizedPhone });
    }
    return { ok: true, phone: normalizedPhone };
  } catch (err) {
    renderSubmitError(targetFeedback, err?.message || '', compact);
    targetFeedback.classList.remove('hidden');
    return { ok: false, reason: 'network-error', error: err };
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.classList.remove('opacity-75', 'cursor-not-allowed');
      submitBtn.innerHTML = originalBtnHtml;
    }
  }
}

export function initLeadForm() {
  const leadForm = document.getElementById('lead-form');
  if (!leadForm) return;

  const nameInput = document.getElementById('parent-name');
  const phoneInput = document.getElementById('parent-phone');
  const programSelect = document.getElementById('program-interest');
  const feedbackBox = document.getElementById('lead-form-success');

  leadForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const res = await handleLeadSubmission({
      formEl: leadForm,
      parentName: nameInput ? nameInput.value : '',
      rawPhone: phoneInput ? phoneInput.value : '',
      program: programSelect ? programSelect.value : 'Đăng ký tư vấn',
      source: 'Form Đăng Ký Website',
      phoneInputEl: phoneInput,
      feedbackEl: feedbackBox,
      compact: false,
      onSuccess: () => {
        leadForm.reset();
      }
    });
    return res;
  });
}
