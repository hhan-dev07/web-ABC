// Sources: docs/architecture/home-modules.md#1-danh-sách-module-srcpublic; docs/02_REQUIREMENTS.md#FR-015
import { AnnouncementsAPI } from '../shared/api/announcements.api.js';
import { ZALO_URL } from '../shared/config/env.js';
import { normalizeAnnouncementRow } from '../shared/data/announcements.data.js';
import { closeModal, escapeAttr, escapeHtml, openModal } from '../shared/utils/dom.js';
import { animateModalOpen } from './animations.js';

let activeAnnouncements = [];
let announcementModalEl = null;

function renderAnnouncementBellUI() {
  const badge = document.getElementById('announcement-bell-badge');
  const icon = document.getElementById('announcement-bell-icon');
  const listEl = document.getElementById('announcement-dropdown-list');
  const count = activeAnnouncements.length;

  if (badge) {
    if (count > 0) {
      badge.textContent = count > 9 ? '9+' : String(count);
      badge.classList.remove('hidden');
      badge.classList.add('flex');
    } else {
      badge.classList.add('hidden');
      badge.classList.remove('flex');
    }
  }

  if (icon) {
    icon.classList.toggle('bell-ring-anim', count > 0);
  }

  if (!listEl) return;
  if (count === 0) {
    listEl.innerHTML = `
      <div class="p-6 text-center space-y-1.5">
        <i class="fa-regular fa-bell-slash text-2xl text-amber-300"></i>
        <p class="text-xs font-medium text-slate-500">Hiện chưa có thông báo sự kiện sắp diễn ra.</p>
      </div>
    `;
    return;
  }

  listEl.innerHTML = activeAnnouncements
    .map((item) => `
      <button type="button" data-announcement-id="${escapeAttr(item.id)}"
        class="w-full text-left p-3.5 hover:bg-amber-50/80 transition-colors flex items-start gap-3 border-b border-slate-100 last:border-b-0 cursor-pointer">
        <div class="w-14 h-14 rounded-xl overflow-hidden bg-amber-50 border border-amber-200/70 shrink-0 flex items-center justify-center">
          ${item.imageUrl
            ? `<img src="${escapeAttr(item.imageUrl)}" alt="${escapeAttr(item.title)}" data-fallback-next-sibling="true" class="w-full h-full object-cover" /><i class="hidden fa-solid fa-bullhorn text-base text-[#F97316]"></i>`
            : '<i class="fa-solid fa-bullhorn text-base text-[#F97316]"></i>'
          }
        </div>
        <div class="flex-1 min-w-0">
          <span class="inline-block px-2 py-0.5 rounded-full bg-red-100 text-[#DC2626] text-[10px] font-bold uppercase tracking-wide mb-1">
            ${escapeHtml(item.badge)}
          </span>
          <p class="font-display font-bold text-xs sm:text-[13px] text-[#451A03] line-clamp-2 leading-snug">
            ${escapeHtml(item.title)}
          </p>
          ${item.eventTime
            ? `<p class="text-[11px] text-slate-500 mt-1 truncate"><i class="fa-regular fa-calendar text-[#F97316] mr-1"></i>${escapeHtml(item.eventTime)}</p>`
            : ''
          }
        </div>
      </button>
    `)
    .join('');
}

function closeAnnouncementDropdown() {
  document.getElementById('announcement-dropdown')?.classList.add('hidden');
}

function toggleAnnouncementBell() {
  const dropdown = document.getElementById('announcement-dropdown');
  if (!dropdown) return;

  if (activeAnnouncements.length === 1) {
    closeAnnouncementDropdown();
    openAnnouncementModal(activeAnnouncements[0].id);
    return;
  }

  dropdown.classList.toggle('hidden');
}

export function openAnnouncementModal(id) {
  const item = activeAnnouncements.find((a) => String(a.id) === String(id)) || activeAnnouncements[0];
  if (!item || !announcementModalEl) return;

  closeAnnouncementDropdown();

  const body = document.getElementById('announcement-modal-body');
  if (!body) return;

  const paragraphs = item.content
    .split(/\r?\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p class="text-sm sm:text-[15px] text-[#5C5147] leading-relaxed">${escapeHtml(p)}</p>`)
    .join('');

  const isExternalCta = /^https?:\/\//i.test(item.ctaLink);
  const ctaAttrs = isExternalCta ? ' target="_blank" rel="noopener noreferrer"' : ' data-action="close-announcement-modal"';

  body.innerHTML = `
    ${item.imageUrl ? `
      <div class="relative w-full bg-[#FAF8F4] overflow-hidden flex items-center justify-center border-b border-[#E7DFD3]">
        <img src="${escapeAttr(item.imageUrl)}" alt="${escapeAttr(item.title)}" class="w-full max-h-[52vh] object-contain mx-auto" />
      </div>
    ` : ''}

    <div class="p-6 sm:p-8 space-y-4">
      <div class="flex flex-wrap items-center gap-2">
        <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C2410C]/10 text-[#C2410C] text-[11px] font-semibold uppercase tracking-wide">
          <i class="fa-solid fa-bullhorn text-[10px]"></i>
          <span>${escapeHtml(item.badge)}</span>
        </span>
        ${item.eventTime ? `
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF8F4] border border-[#E7DFD3] text-[#1F1610] text-xs font-medium">
            <i class="fa-regular fa-calendar text-[#C2410C]"></i>
            <span>${escapeHtml(item.eventTime)}</span>
          </span>
        ` : ''}
      </div>

      <h3 class="font-serif font-semibold text-2xl sm:text-[26px] text-[#1F1610] leading-snug">
        ${escapeHtml(item.title)}
      </h3>

      ${item.summary ? `
        <p class="text-sm sm:text-[15px] font-medium text-[#1F1610] bg-[#FAF8F4] border-l-2 border-[#C2410C] rounded-r-xl px-4 py-3 leading-relaxed">
          ${escapeHtml(item.summary)}
        </p>
      ` : ''}

      <div class="space-y-3 pt-1">
        ${paragraphs}
      </div>

      <div class="pt-5 mt-4 border-t border-[#E7DFD3] flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-2.5">
          <a href="${escapeAttr(item.ctaLink)}"${ctaAttrs}
            class="inline-flex items-center gap-2 bg-[#C2410C] hover:bg-[#EA580C] text-white font-semibold text-xs sm:text-sm px-5 py-2.5 rounded-full transition-colors">
            <span>${escapeHtml(item.ctaLabel)}</span>
            <i class="fa-solid fa-arrow-right text-[10px]"></i>
          </a>
          <a href="${escapeAttr(ZALO_URL)}" target="_blank" rel="noopener noreferrer"
            class="inline-flex items-center gap-2 bg-[#0068FF] hover:bg-[#0054CC] text-white font-semibold text-xs sm:text-sm px-4 py-2.5 rounded-full transition-colors">
            <span class="w-4 h-4 rounded-full bg-white text-[#0068FF] text-[9px] font-bold flex items-center justify-center">Z</span>
            <span>Nhắn Zalo</span>
          </a>
        </div>

        <button type="button" data-action="close-announcement-modal"
          class="px-4 py-2.5 rounded-full bg-[#FAF8F4] hover:bg-[#F3EDE2] text-[#1F1610] border border-[#E7DFD3] font-medium text-xs sm:text-sm transition-colors cursor-pointer">
          Đóng
        </button>
      </div>
    </div>
  `;

  openModal(announcementModalEl, { lockScroll: true });
  animateModalOpen(announcementModalEl);
}

export function closeAnnouncementModal() {
  if (!announcementModalEl || announcementModalEl.classList.contains('hidden')) return;
  const body = document.getElementById('announcement-modal-body');
  if (body) body.innerHTML = '';
  closeModal(announcementModalEl, { unlockScroll: true });
}

async function fetchAnnouncements() {
  try {
    const { data, error } = await AnnouncementsAPI.getAll(true);
    if (error) {
      console.warn('[announcements] Falling back to empty list:', error.message);
      activeAnnouncements = [];
      renderAnnouncementBellUI();
      return;
    }

    activeAnnouncements = Array.isArray(data)
      ? data.map(normalizeAnnouncementRow).filter((item) => item.isActive)
      : [];
  } catch (err) {
    console.warn('[announcements] Network error, showing empty list:', err);
    activeAnnouncements = [];
  }
  renderAnnouncementBellUI();
}

export function initAnnouncements() {
  announcementModalEl = document.getElementById('announcement-modal');

  document.addEventListener('click', (event) => {
    const toggleBtn = event.target.closest('[data-announcement-toggle]');
    if (toggleBtn) {
      toggleAnnouncementBell();
      return;
    }

    const closeDropdownBtn = event.target.closest('[data-announcement-close-dropdown]');
    if (closeDropdownBtn) {
      closeAnnouncementDropdown();
      return;
    }

    const itemBtn = event.target.closest('button[data-announcement-id]');
    if (itemBtn) {
      openAnnouncementModal(itemBtn.dataset.announcementId);
      return;
    }

    const closeBtn = event.target.closest('[data-action="close-announcement-modal"]');
    if (closeBtn) {
      closeAnnouncementModal();
      return;
    }

    if (announcementModalEl && event.target === announcementModalEl) {
      closeAnnouncementModal();
      return;
    }

    const wrap = document.getElementById('announcement-bell-wrap');
    if (wrap && !wrap.contains(event.target)) {
      closeAnnouncementDropdown();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeAnnouncementDropdown();
    }
  });

  renderAnnouncementBellUI();
  fetchAnnouncements();
}
