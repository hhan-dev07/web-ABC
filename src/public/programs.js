// Sources: docs/architecture/home-modules.md#1-danh-sách-module-dự-kiến-srcpublic; docs/02_REQUIREMENTS.md#FR-002
import { programData } from '../shared/data/programs.data.js';
import { escapeAttr, escapeHtml } from '../shared/utils/dom.js';
import { isSafeUrl } from '../shared/utils/media-url.js';
import { animateActivePill, animateTabSwap } from './animations.js';
import { openChatForProgram } from './chatbox.js';

const ACTIVE_TAB_CLASS =
  'tab-btn px-4 py-3.5 rounded-2xl font-display font-bold text-xs sm:text-sm transition-all bg-[#78350F] text-white shadow-lg shadow-amber-900/20 flex items-center justify-center gap-2 text-center cursor-pointer';
const INACTIVE_TAB_CLASS =
  'tab-btn px-4 py-3.5 rounded-2xl font-display font-bold text-xs sm:text-sm transition-all bg-white text-slate-700 hover:bg-amber-50 border border-amber-200 flex items-center justify-center gap-2 text-center cursor-pointer';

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
      <li class="flex items-start gap-2.5 text-sm text-slate-700">
        <i class="fa-solid fa-circle-check text-[#43A047] mt-1 shrink-0"></i>
        <span>${escapeHtml(item)}</span>
      </li>
    `)
    .join('');

  return `
    <div class="grid grid-cols-1 lg:grid-cols-12">
      <div class="lg:col-span-7 p-6 sm:p-10 space-y-5">
        ${subTabsHtml}
        <div>
          <span class="inline-block px-3 py-1 rounded-full border text-xs font-bold mb-2 ${escapeAttr(data.badgeClass || 'bg-emerald-50 text-[#43A047] border-emerald-200')}">
            ${escapeHtml(data.badge || 'Chương trình Năng khiếu Trung Tâm ABC')}
          </span>
          <h3 class="font-display font-extrabold text-2xl sm:text-3xl text-[#78350F]">${escapeHtml(data.title)}</h3>
          <p class="text-slate-600 text-sm sm:text-base mt-2.5 leading-relaxed">${escapeHtml(data.description)}</p>
        </div>

        <div class="space-y-2.5">
          <h4 class="font-display font-bold text-sm uppercase tracking-wider text-[#78350F]">Mục tiêu đầu ra cam kết:</h4>
          <ul class="space-y-2">${outcomesHtml}</ul>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div class="bg-[#FFFBEB] p-4 rounded-2xl border border-amber-200/70">
            <p class="text-xs font-bold text-[#78350F] uppercase"><i class="fa-regular fa-clock text-[#F97316] mr-1"></i>Lịch học</p>
            <p class="text-sm font-semibold text-slate-800 mt-1">${formatMultilineSafe(data.duration)}</p>
          </div>
          <div class="bg-[#FFFBEB] p-4 rounded-2xl border border-amber-200/70">
            <p class="text-xs font-bold text-[#78350F] uppercase"><i class="fa-solid fa-book text-[#1A73E8] mr-1"></i> Giáo trình &amp; Học liệu</p>
            <p class="text-sm font-semibold text-slate-800 mt-1">${escapeHtml(data.curriculum)}</p>
          </div>
        </div>

        <div class="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-slate-100">
          <div class="text-xs text-slate-500">${scheduleHtml}</div>
          <button type="button" data-consult-program="${escapeAttr(data.chatTag)}" class="shrink-0 bg-[#F97316] hover:bg-[#EA580C] text-white font-bold text-sm px-6 py-3.5 rounded-xl shadow-md shadow-orange-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer">
            <i class="fa-solid fa-comments"></i>
            <span>Đăng ký học lộ trình này</span>
          </button>
        </div>
      </div>

      <div class="lg:col-span-5 bg-amber-50 relative min-h-[280px]">
        <img src="${escapeAttr(safeImage)}"${fallbackAttr} alt="${escapeAttr(data.title)}" class="w-full h-full object-cover" />
        <div class="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-md p-4 rounded-2xl shadow-lg border border-amber-100">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-orange-100 text-[#F97316] flex items-center justify-center shrink-0">
              <i class="fa-solid fa-mobile-screen-button text-lg"></i>
            </div>
            <div>
              <p class="font-bold text-xs text-[#78350F]">Đồng bộ tiến độ trên App ABC Learning Hub</p>
              <p class="text-[11px] text-slate-500">Cập nhật điểm danh, bài viết mẫu &amp; nhận xét của giáo viên sau mỗi tháng</p>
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
    <div class="pb-3 border-b border-amber-100">
      <p class="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">Chọn bộ môn năng khiếu:</p>
      <div class="flex flex-wrap gap-2">
        ${Object.entries(parentData.subPrograms)
          .map(([key, item]) => `
            <button
              type="button"
              data-talent-subtab="${escapeAttr(key)}"
              class="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                key === subKey
                  ? 'bg-[#F97316] text-white shadow-sm'
                  : 'bg-[#FFFBEB] text-[#78350F] border border-amber-200 hover:bg-amber-100'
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
