// Sources: docs/architecture/home-modules.md#1-danh-sách-module-dự-kiến-srcpublic; docs/02_REQUIREMENTS.md#FR-002
import { programData } from '../shared/data/programs.data.js';
import { escapeAttr, escapeHtml } from '../shared/utils/dom.js';
import { isSafeUrl } from '../shared/utils/media-url.js';
import { animateActivePill, animateTabSwap } from './animations.js';
import { openChatForProgram } from './chatbox.js';

const ACTIVE_TAB_CLASS =
  'tab-btn px-4 py-3 rounded-full font-medium text-xs sm:text-[13px] transition-colors bg-[#1F1610] text-white shadow-sm flex items-center justify-center gap-2 text-center cursor-pointer';
const INACTIVE_TAB_CLASS =
  'tab-btn px-4 py-3 rounded-full font-medium text-xs sm:text-[13px] transition-colors bg-white text-[#5C5147] hover:text-[#1F1610] border border-[#E7DFD3] flex items-center justify-center gap-2 text-center cursor-pointer';

function formatMultilineSafe(text) {
  return String(text || '')
    .split(/<br\s*\/?>/i)
    .map((line) => escapeHtml(line))
    .join('<br>');
}

function renderProgramCardHTML(data, subTabsHtml = '') {
  const safeFallback = isSafeUrl(data.fallbackImg) ? data.fallbackImg : '';
  const safeImage = isSafeUrl(data.image) ? data.image : safeFallback;
  const fallbackAttr = safeFallback ? ` data-fallback-src="${escapeAttr(safeFallback)}"` : '';
  const scheduleHtml = data.schedule
    ? `<span class="text-xs text-slate-600">${escapeHtml(data.schedule)}</span>`
    : '';
  const outcomesHtml = (data.outcomes || [])
    .map((item) => `
      <li class="flex items-start gap-3 text-sm text-[#5C5147] leading-relaxed">
        <span class="w-1.5 h-1.5 rounded-full bg-[#C2410C] mt-2 shrink-0"></span>
        <span>${escapeHtml(item)}</span>
      </li>
    `)
    .join('');

  return `
    <div class="grid grid-cols-1 lg:grid-cols-12">
      <div class="lg:col-span-7 p-7 sm:p-10 lg:p-11 space-y-6">
        ${subTabsHtml}
        <div>
          <p class="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C2410C] mb-2.5">
            ${escapeHtml(data.badge || 'Chương trình Trung Tâm ABC')}
          </p>
          <h3 class="font-serif font-semibold text-2xl sm:text-[32px] text-[#1F1610] leading-tight tracking-[-0.015em]">${escapeHtml(data.title)}</h3>
          <p class="text-[#5C5147] text-[15px] mt-3 leading-[1.7]">${escapeHtml(data.description)}</p>
        </div>

        <div class="space-y-3 pt-1">
          <h4 class="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8C7F72]">Mục tiêu đầu ra</h4>
          <ul class="space-y-2.5">${outcomesHtml}</ul>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#E7DFD3]">
          <div class="bg-[#FAF8F4] p-4 rounded-xl border border-[#E7DFD3]">
            <p class="text-[10.5px] font-semibold text-[#8C7F72] uppercase tracking-[0.14em]"><i class="fa-regular fa-clock text-[#C2410C] mr-1.5"></i>Lịch học</p>
            <p class="text-[13.5px] font-medium text-[#1F1610] mt-1.5 leading-relaxed">${formatMultilineSafe(data.duration)}</p>
          </div>
          <div class="bg-[#FAF8F4] p-4 rounded-xl border border-[#E7DFD3]">
            <p class="text-[10.5px] font-semibold text-[#8C7F72] uppercase tracking-[0.14em]"><i class="fa-solid fa-book-open text-[#C2410C] mr-1.5"></i>Giáo trình &amp; Học liệu</p>
            <p class="text-[13.5px] font-medium text-[#1F1610] mt-1.5 leading-relaxed">${escapeHtml(data.curriculum)}</p>
          </div>
        </div>

        <div class="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#E7DFD3]">
          <div class="text-xs text-[#8C7F72]">${scheduleHtml}</div>
          <button type="button" data-consult-program="${escapeAttr(data.chatTag)}" class="shrink-0 bg-[#C2410C] hover:bg-[#EA580C] text-white font-semibold text-sm px-6 py-3 rounded-full transition-colors flex items-center justify-center gap-2 cursor-pointer">
            <span>Đăng ký lộ trình này</span>
            <i class="fa-solid fa-arrow-right text-xs"></i>
          </button>
        </div>
      </div>

      <div class="lg:col-span-5 bg-[#F3EDE2] relative min-h-[300px]">
        <img src="${escapeAttr(safeImage)}"${fallbackAttr} alt="${escapeAttr(data.title)}" class="w-full h-full object-cover" />
        <div class="absolute inset-0 bg-gradient-to-t from-[#16100C]/60 via-transparent to-transparent pointer-events-none"></div>
        <div class="absolute bottom-5 left-5 right-5 bg-white/95 backdrop-blur-md p-4 rounded-xl border border-[#E7DFD3]">
          <div class="flex items-center gap-3">
            <div class="w-9 h-9 rounded-lg bg-[#FAF8F4] border border-[#E7DFD3] text-[#C2410C] flex items-center justify-center shrink-0">
              <i class="fa-solid fa-mobile-screen-button text-sm"></i>
            </div>
            <div>
              <p class="font-semibold text-xs text-[#1F1610]">Đồng bộ qua App ABC Learning Hub</p>
              <p class="text-[11px] text-[#8C7F72] mt-0.5">Điểm danh, bài viết mẫu &amp; nhận xét mỗi buổi</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function switchTalentSubTab(subKey) {
  const parentData = programData['nang-khieu-ic3'];
  const container = document.getElementById('program-content-card');
  if (!parentData?.subPrograms?.[subKey] || !container) return;

  const subData = {
    ...parentData.subPrograms[subKey],
    badge: parentData.badge,
    badgeClass: parentData.badgeClass
  };

  const subTabsHtml = `
    <div class="pb-4 border-b border-[#E7DFD3]">
      <p class="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#8C7F72] mb-2.5">Chọn bộ môn năng khiếu:</p>
        <div class="flex flex-wrap gap-2">
          ${Object.entries(parentData.subPrograms)
          .map(([key, item]) => `
            <button
              type="button"
              data-talent-subtab="${escapeAttr(key)}"
              class="px-3.5 py-2 rounded-full text-xs sm:text-[13px] font-medium transition-colors cursor-pointer ${
                key === subKey
                  ? 'bg-[#C2410C] text-white'
                  : 'bg-[#FAF8F4] text-[#5C5147] border border-[#E7DFD3] hover:text-[#1F1610]'
              }"
            >
              ${escapeHtml(item.tabLabel)}
            </button>
          `)
          .join('')}
      </div>
    </div>
  `;

  container.innerHTML = renderProgramCardHTML(subData, subTabsHtml);
  animateTabSwap(container);
  const activeSubBtn = container.querySelector(`[data-talent-subtab="${subKey}"]`);
  if (activeSubBtn) animateActivePill(activeSubBtn);
}

export function switchProgramTab(tabKey) {
  const data = programData[tabKey];
  const container = document.getElementById('program-content-card');
  if (!data || !container) return;

  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.className = INACTIVE_TAB_CLASS;
    btn.setAttribute('aria-selected', 'false');
  });

  const activeBtn = document.getElementById(`tab-btn-${tabKey}`);
  if (activeBtn) {
    activeBtn.className = ACTIVE_TAB_CLASS;
    activeBtn.setAttribute('aria-selected', 'true');
    animateActivePill(activeBtn);
  }

  if (data.subPrograms) {
    switchTalentSubTab(data.defaultSubKey || 'co-vua');
    return;
  }

  container.innerHTML = renderProgramCardHTML(data);
  animateTabSwap(container);
}

export function initPrograms() {
  switchProgramTab('luyen-chu');

  document.addEventListener('click', (event) => {
    const tabTrigger = event.target.closest('[data-program-tab]');
    if (tabTrigger) {
      switchProgramTab(tabTrigger.dataset.programTab);
      return;
    }

    const subTabTrigger = event.target.closest('[data-talent-subtab]');
    if (subTabTrigger) {
      switchTalentSubTab(subTabTrigger.dataset.talentSubtab);
      return;
    }

    const consultTrigger = event.target.closest('[data-consult-program]');
    if (consultTrigger) {
      openChatForProgram(consultTrigger.dataset.consultProgram);
    }
  });
}
