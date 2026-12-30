// Sources: docs/architecture/home-modules.md#1-danh-sách-module-dự-kiến-srcpublic; docs/02_REQUIREMENTS.md#FR-005
import { ZALO_URL } from '../shared/config/env.js';
import { faqKnowledgeBase } from '../shared/data/faq.data.js';
import { escapeAttr, escapeHtml } from '../shared/utils/dom.js';
import { normalizeVNPhone } from '../shared/utils/phone.js';
import { animateChatMessage, animateChatOpen } from './animations.js';
import { handleLeadSubmission } from './lead-form.js';

const MINH_AVATAR = 'images/vodinhminh.jpg';
const MINH_FALLBACK = 'https://placehold.co/80x80/F97316/FFFFFF?text=Minh';

let isChatOpen = false;
let chatWindowEl = null;
let chatMessagesEl = null;
let chatUnreadDotEl = null;
let chatToggleIconEl = null;
let activeFaqList = faqKnowledgeBase;
let runtimeZaloUrl = ZALO_URL;
let hasUserInteracted = false;

function formatFaqAnswerHtml(faq) {
  if (!faq) return '';
  if (faq.isPlainText) {
    return escapeHtml(faq.answer).replace(/\r?\n/g, '<br>');
  }
  return faq.answer;
}

export function applyChatboxSettings({ faqList, zaloUrl } = {}) {
  if (typeof zaloUrl === 'string' && zaloUrl.trim()) {
    runtimeZaloUrl = zaloUrl.trim();
  }
  if (Array.isArray(faqList) && faqList.length > 0) {
    activeFaqList = faqList;
    if (!hasUserInteracted) {
      resetChat();
    }
  }
}

function scrollToBottomChat() {
  window.setTimeout(() => {
    if (chatMessagesEl) {
      chatMessagesEl.scrollTop = chatMessagesEl.scrollHeight;
    }
  }, 60);
}

function appendBotMessage(htmlContent, quickReplies = []) {
  if (!chatMessagesEl) return;

  const buttonsHtml = quickReplies.length > 0
    ? `<div class="flex flex-wrap gap-1.5 pt-0.5">
        ${quickReplies.map((btn) => {
          const isFaq = btn.action.startsWith('faq_');
          const dataAttr = isFaq
            ? `data-chat-faq="${escapeAttr(btn.action)}"`
            : `data-chat-action="${escapeAttr(btn.action)}"`;
          return `<button type="button" ${dataAttr} data-chat-label="${escapeAttr(btn.label)}"
                    class="text-[11px] font-semibold bg-amber-50 hover:bg-[#F97316] text-[#78350F] hover:text-white border border-amber-200 px-3 py-1.5 rounded-full transition-colors text-left cursor-pointer">
                    ${escapeHtml(btn.label)}
                  </button>`;
        }).join('')}
      </div>`
    : '';

  const wrapper = document.createElement('div');
  wrapper.className = 'flex items-start gap-2.5';
  wrapper.innerHTML = `
    <img src="${MINH_AVATAR}"
         data-fallback-src="${MINH_FALLBACK}"
         alt="Thầy Minh" class="w-7 h-7 rounded-full object-cover object-top mt-1 shrink-0 border border-amber-200" />
    <div class="space-y-2 max-w-[86%]">
      <div class="bg-white border border-amber-200/80 text-slate-700 px-3.5 py-2.5 rounded-2xl rounded-tl-sm shadow-sm text-[13px] leading-relaxed">
        ${htmlContent}
      </div>
      ${buttonsHtml}
    </div>
  `;
  chatMessagesEl.appendChild(wrapper);
  animateChatMessage(wrapper);
  scrollToBottomChat();
}

function appendUserMessage(text) {
  if (!chatMessagesEl) return;

  const wrapper = document.createElement('div');
  wrapper.className = 'flex justify-end';
  wrapper.innerHTML = `
    <div class="bg-[#78350F] text-white px-3.5 py-2.5 rounded-2xl rounded-tr-sm shadow-sm text-[13px] max-w-[82%] leading-relaxed">
      ${escapeHtml(text)}
    </div>
  `;
  chatMessagesEl.appendChild(wrapper);
  animateChatMessage(wrapper);
  scrollToBottomChat();
}

function appendInlineLeadForm(contextNote) {
  if (!chatMessagesEl) return;

  const safeContext = String(contextNote || 'Đăng ký học').trim();
  const formId = `chat-inline-form-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const wrapper = document.createElement('div');
  wrapper.className = 'flex items-start gap-2.5';
  wrapper.innerHTML = `
    <div class="w-7 shrink-0"></div>
    <div class="bg-white border border-amber-200 rounded-2xl p-3.5 shadow-soft w-[86%] space-y-2.5">
      <p class="text-xs font-bold text-[#451A03] flex items-center gap-1.5">
        <i class="fa-solid fa-clipboard-check text-[#F97316]"></i>
        <span>Đăng ký học (${escapeHtml(safeContext)})</span>
      </p>
      <form id="${escapeAttr(formId)}" class="space-y-2">
        <input type="text" name="parentName" required maxlength="120" placeholder="Tên Ba/Mẹ (VD: Chị Lan)" class="w-full px-3 py-2 rounded-xl border border-amber-200 bg-[#FFFBEB] text-xs focus:outline-none focus:border-[#F97316] focus:bg-white" />
        <input type="tel" name="parentPhone" required placeholder="Số điện thoại / Zalo *" class="w-full px-3 py-2 rounded-xl border border-amber-200 bg-[#FFFBEB] text-xs focus:outline-none focus:border-[#F97316] focus:bg-white" />
        <button type="submit" class="w-full bg-[#F97316] hover:bg-[#EA580C] text-white font-bold text-xs py-2.5 rounded-xl transition-colors cursor-pointer">
          Gửi thông tin cho Thầy Minh
        </button>
        <div class="lead-feedback hidden"></div>
      </form>
      <a href="${escapeAttr(runtimeZaloUrl)}" target="_blank" rel="noopener noreferrer" class="flex items-center justify-center gap-1.5 w-full bg-blue-50 hover:bg-blue-100 text-[#0068FF] font-bold text-[11px] py-2 rounded-xl border border-blue-200 transition-colors">
        <span class="w-4 h-4 rounded-full bg-[#0068FF] text-white text-[9px] font-bold flex items-center justify-center">Z</span>
        <span>Hoặc nhắn trực tiếp Zalo</span>
      </a>
    </div>
  `;
  chatMessagesEl.appendChild(wrapper);
  scrollToBottomChat();

  const formEl = document.getElementById(formId);
  if (!formEl) return;

  formEl.addEventListener('submit', async (event) => {
    event.preventDefault();
    const nameInput = formEl.elements.namedItem('parentName');
    const phoneInput = formEl.elements.namedItem('parentPhone');
    const feedbackEl = formEl.querySelector('.lead-feedback');

    await handleLeadSubmission({
      formEl,
      parentName: nameInput ? nameInput.value : '',
      rawPhone: phoneInput ? phoneInput.value : '',
      program: safeContext,
      source: 'Chatbox Thầy Minh',
      phoneInputEl: phoneInput,
      feedbackEl,
      compact: true,
      onSuccess: () => {
        if (nameInput) nameInput.disabled = true;
        if (phoneInput) phoneInput.disabled = true;
        const submitBtn = formEl.querySelector('button[type="submit"]');
        if (submitBtn) submitBtn.classList.add('hidden');
        scrollToBottomChat();
      }
    });
    scrollToBottomChat();
  });
}

export function openChatbox() {
  isChatOpen = true;
  if (chatWindowEl) {
    chatWindowEl.classList.remove('hidden');
    chatWindowEl.classList.add('flex');
    animateChatOpen(chatWindowEl);
  }
  if (chatUnreadDotEl) chatUnreadDotEl.classList.add('hidden');
  if (chatToggleIconEl) chatToggleIconEl.className = 'fa-solid fa-chevron-down';
  scrollToBottomChat();
}

export function toggleChatbox() {
  if (!isChatOpen) {
    openChatbox();
    return;
  }
  isChatOpen = false;
  if (chatWindowEl) {
    chatWindowEl.classList.add('hidden');
    chatWindowEl.classList.remove('flex');
  }
  if (chatToggleIconEl) chatToggleIconEl.className = 'fa-solid fa-comment-dots';
}

export function showAllFaqMenu() {
  openChatbox();
  appendBotMessage(
    'Dưới đây là <strong>các câu hỏi Ba/Mẹ quan tâm nhất</strong> tại Trung Tâm ABC, Ba/Mẹ bấm chọn để xem giải đáp ngay nhé:',
    activeFaqList.map((item) => ({
      action: item.id,
      label: item.shortLabel
    }))
  );
}

export function resetChat() {
  if (!chatMessagesEl) return;
  chatMessagesEl.innerHTML = '';
  const topReplies = activeFaqList.slice(0, 3).map((item) => ({
    action: item.id,
    label: item.shortLabel.replace(/^\d+\.\s*/, '')
  }));
  appendBotMessage(
    'Chào Ba/Mẹ! Thầy là <strong>Thầy Minh</strong> phụ trách tư vấn tuyển sinh tại <strong>Trung Tâm Luyện Chữ Đẹp &amp; Bồi Dưỡng Văn Hóa ABC</strong>. Ba/Mẹ đang quan tâm chương trình nào cho bé hôm nay ạ?',
    [
      ...topReplies,
      { action: 'show_all_faq', label: 'Xem các câu hỏi thường gặp' }
    ]
  );
}

function handleChatAction(action, label) {
  hasUserInteracted = true;
  appendUserMessage(label);

  window.setTimeout(() => {
    if (action === 'show_all_faq') {
      showAllFaqMenu();
      return;
    }

    if (action === 'open_lead_form') {
      appendBotMessage('Ba/Mẹ để lại Tên và Số điện thoại/Zalo bên dưới để Thầy Minh gửi lịch học và tư vấn lộ trình phù hợp cho bé nhé!');
      appendInlineLeadForm('Đăng ký học');
      return;
    }

    const matchedFaq = activeFaqList.find((item) => item.id === action);
    if (matchedFaq) {
      appendBotMessage(
        `${formatFaqAnswerHtml(matchedFaq)}<br><br><span class="text-xs text-slate-500">Ba/Mẹ có thể để lại SĐT/Zalo bên dưới hoặc nhắn trực tiếp Zalo trung tâm để được tư vấn nhanh ạ!</span>`,
        [
          { action: 'open_lead_form', label: 'Đăng ký học ngay' },
          { action: 'show_all_faq', label: 'Xem các câu hỏi thường gặp' }
        ]
      );
      if (action === 'faq_3') {
        appendInlineLeadForm(matchedFaq.shortLabel);
      }
    }
  }, 240);
}

export function openChatForProgram(programLabel) {
  const safeLabel = String(programLabel || 'Chương trình học ABC').trim();
  openChatbox();
  appendUserMessage(`Tôi muốn đăng ký học lộ trình ${safeLabel}`);
  window.setTimeout(() => {
    appendBotMessage(
      `Dạ vâng ạ! Chương trình <strong>${escapeHtml(safeLabel)}</strong> tại <strong>Trung Tâm ABC</strong> đang tuyển sinh khóa mới với sĩ số nhỏ 8–12 học viên/lớp. Ba/Mẹ để lại thông tin bên dưới để Thầy Minh gửi lịch học chi tiết và tư vấn lộ trình phù hợp cho bé nhé!`
    );
    appendInlineLeadForm(safeLabel);
  }, 260);
}

function extractPhoneCandidate(text) {
  // Ignore class grades, FAQ counts, formatted prices (e.g. 550.000 / 1.450.000đ), and 4-digit years (e.g. 2026)
  const scrubbed = String(text || '')
    .replace(/lớp\s*\d{1,2}/gi, ' ')
    .replace(/10\s*câu/gi, ' ')
    .replace(/\b\d{1,3}(?:[.,]\d{3})+\b(?:\s*(?:đ|d|vnđ|vnd))?/gi, ' ')
    .replace(/\b(?:19|20)\d{2}\b/g, ' ');

  const matches = scrubbed.match(/\+?[0-9][0-9\s.-]{2,}/g);
  if (!matches) return null;

  for (const raw of matches) {
    const candidate = raw.trim().replace(/[.-]+$/, '');
    const normalized = normalizeVNPhone(candidate);
    if (normalized) {
      return { raw: candidate, normalized, isPhoneAttempt: true };
    }
  }

  for (const raw of matches) {
    const candidate = raw.trim().replace(/[.-]+$/, '');
    const digits = candidate.replace(/\D/g, '');
    const looksLikePhonePrefix = /^\+?84\d{2,}|^0\d{2,}/.test(candidate.replace(/[\s.-]/g, ''));
    if (looksLikePhonePrefix || (digits.length >= 7 && digits.length <= 15)) {
      return { raw: candidate, normalized: null, isPhoneAttempt: true };
    }
  }

  return null;
}

function handleTextSubmission(text) {
  hasUserInteracted = true;
  appendUserMessage(text);

  const phoneMatch = extractPhoneCandidate(text);
  if (phoneMatch?.normalized) {
    const normalizedPhone = phoneMatch.normalized;
    window.setTimeout(() => {
      appendBotMessage(
        `Cảm ơn Ba/Mẹ đã để lại số <strong>${escapeHtml(normalizedPhone)}</strong>! Ba/Mẹ điền thêm Tên bên dưới để hệ thống lưu phiếu tư vấn chính thức cho Thầy Minh nhé:`,
        [{ action: 'show_all_faq', label: 'Xem các câu hỏi thường gặp' }]
      );
      appendInlineLeadForm(`SĐT ${normalizedPhone}`);
      const forms = chatMessagesEl?.querySelectorAll('form');
      const latestForm = forms && forms.length > 0 ? forms[forms.length - 1] : null;
      const phoneInput = latestForm?.elements?.namedItem('parentPhone');
      if (phoneInput) phoneInput.value = normalizedPhone;
    }, 240);
    return;
  }

  const lowerText = text.toLowerCase();
  const foundFaq = activeFaqList.find((faq) =>
    (faq.keywords || []).some((kw) => lowerText.includes(kw))
  );

  if (foundFaq) {
    window.setTimeout(() => {
      appendBotMessage(formatFaqAnswerHtml(foundFaq), [
        { action: 'open_lead_form', label: 'Đăng ký học ngay' },
        { action: 'show_all_faq', label: 'Xem các câu hỏi thường gặp' }
      ]);
    }, 260);
    return;
  }

  if (phoneMatch?.isPhoneAttempt) {
    const rawNum = phoneMatch.raw;
    window.setTimeout(() => {
      appendBotMessage(
        `<span class="text-red-700 font-semibold"><i class="fa-solid fa-triangle-exclamation mr-1"></i>Số điện thoại &ldquo;${escapeHtml(rawNum)}&rdquo; chưa hợp lệ!</span><br>Ba/Mẹ vui lòng nhập đúng <strong>10 chữ số</strong> (bắt đầu bằng 03, 05, 07, 08 hoặc 09, ví dụ: <strong>0901234567</strong>) để Thầy Minh liên hệ Zalo nhé.`
      );
    }, 200);
    return;
  }

  window.setTimeout(() => {
    appendBotMessage(
      'Dạ Thầy đã nhận được câu hỏi của Ba/Mẹ! Để tư vấn chính xác nhất cho bé, Ba/Mẹ có thể chọn nhanh trong danh sách <strong>các câu hỏi thường gặp</strong> bên dưới hoặc để lại <strong>Số điện thoại/Zalo</strong> để Thầy Minh hỗ trợ trực tiếp nhé:',
      [
        { action: 'show_all_faq', label: 'Xem các câu hỏi thường gặp' },
        { action: 'open_lead_form', label: 'Đăng ký học ngay' }
      ]
    );
  }, 260);
}

export function initChatbox() {
  chatWindowEl = document.getElementById('chat-window');
  chatMessagesEl = document.getElementById('chat-messages');
  chatUnreadDotEl = document.getElementById('chat-unread-dot');
  chatToggleIconEl = document.getElementById('chat-toggle-icon');

  resetChat();

  const chatInputForm = document.getElementById('chat-input-form');
  const chatTextInput = document.getElementById('chat-text-input');
  if (chatInputForm && chatTextInput) {
    chatInputForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const text = chatTextInput.value.trim();
      if (!text) return;
      chatTextInput.value = '';
      handleTextSubmission(text);
    });
  }

  document.addEventListener('click', (event) => {
    const headerOrGlobalAction = event.target.closest('[data-chat-action]');
    if (headerOrGlobalAction) {
      const action = headerOrGlobalAction.dataset.chatAction;
      const label = headerOrGlobalAction.dataset.chatLabel || headerOrGlobalAction.textContent.trim();

      if (action === 'open') {
        openChatbox();
        return;
      }
      if (action === 'toggle') {
        toggleChatbox();
        return;
      }
      if (action === 'reset') {
        resetChat();
        return;
      }
      if (action === 'faq-menu') {
        showAllFaqMenu();
        return;
      }

      handleChatAction(action, label);
      return;
    }

    const faqBtn = event.target.closest('[data-chat-faq]');
    if (faqBtn) {
      const faqId = faqBtn.dataset.chatFaq;
      const label = faqBtn.dataset.chatLabel || faqBtn.textContent.trim();
      handleChatAction(faqId, label);
    }
  });
}
